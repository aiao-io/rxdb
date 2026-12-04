import { existsSync, statSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { createInterface } from 'node:readline';
import { chromium, expect } from 'playwright/test';
import { contentTypes, outputRoot } from '../../apps/e2e/src/desktop-server.mjs';
import { desktopHeaders } from '../../apps/e2e/src/fixtures/artifact-server.mjs';
import { createHelpers } from '../../apps/e2e/src/harness/helpers.mjs';
import { clockOffsetBounds, conservativeLatency, sampleGatewayClock } from '../test-support/clock-calibration.mjs';
import { lanModelServer, p95, pinHash, subscribeEvents } from './lan-support.mjs';

/**
 * A 机局域网验收采样（US-213 AC#13/14、US-215 AC#6、US-214 AC#11）。
 * 环境变量：
 *   LAN_GATEWAY_URL  B 机网关 https 地址（必填）
 *   LAN_TS_URL       B 机时间戳端点（必填，lan-instrument.mjs 的 /events）
 *   LAN_PAIR_CODE    B 机配对码（可留空，脚本会逐次在 stdin 索取新码）
 *   LAN_CERT         B 机证书路径（必填，按 SPKI 钉扎，不做全局信任）
 *   LAN_MODEL_PORT   A 机模型替身端口（默认 4599；B 机以 ANTHROPIC_BASE_URL 指向它）
 * 桌面在本机以生产来源 https://desktop.aiao.io 顶替（路由拦截 + 生产响应头）：
 * 工作台握手只信任该来源的宿主，且 TLS 网关要求 https 桌面来源。
 * 用法：
 *   LAN_GATEWAY_URL=... LAN_TS_URL=... LAN_CERT=... node gateway/browser/lan-latency.mjs [--skip text,permission,terminal,overlay]
 */

const env = name => {
  const value = process.env[name];
  if (!value) throw new Error(`Missing ${name}`);
  return value;
};

const DESKTOP = 'https://desktop.aiao.io';
const modelPort = Number(process.env.LAN_MODEL_PORT ?? 4599);
const skipArg = process.argv.findIndex(arg => arg.startsWith('--skip'));
const skip = new Set(
  (skipArg < 0 ? '' : (process.argv[skipArg].split('=')[1] ?? process.argv[skipArg + 1] ?? ''))
    .split(',')
    .filter(Boolean)
);
const alphabet = 'abcdefghijklmnopqrstuvwxyz0123';

/** 桌面正式构建顶替 desktop.aiao.io；响应头与 artifact server / 生产 _headers 一致。 */
function serveDesktopDist(route) {
  const request = route.request();
  const pathname = decodeURIComponent(new URL(request.url()).pathname);
  const candidate = normalize(join(outputRoot, pathname.endsWith('/') ? `${pathname}index.html` : pathname));
  const found = candidate.startsWith(`${outputRoot}/`) && existsSync(candidate) && statSync(candidate).isFile();
  if (!found && request.resourceType() !== 'document') return route.fulfill({ status: 404 });
  const file = found ? candidate : join(outputRoot, 'index.html');
  return route.fulfill({
    path: file,
    headers: {
      'Content-Type': contentTypes[extname(file)] ?? 'application/octet-stream',
      'Cache-Control': 'no-store',
      ...desktopHeaders
    }
  });
}

function main() {
  let browser;
  let terminal;
  let events;
  const netFails = [];
  const consoleErrors = [];
  return Promise.resolve()
    .then(async () => {
      const gatewayUrl = env('LAN_GATEWAY_URL');
      const tsUrl = env('LAN_TS_URL');
      const certPath = env('LAN_CERT');
      const kinds = ['text-delta', 'file-permission', 'pty-input', 'pty-output', 'overlay-captured'];
      events = subscribeEvents(tsUrl, kinds);
      /* 桌面以生产来源顶替（见文件头注释）。 */
      const gatewayHash = pinHash(certPath);
      browser = await chromium.launch({
        args: [
          '--disable-gpu',
          `--ignore-certificate-errors-spki-list=${gatewayHash}`,
          /* 公共 https 桌面页访问局域网/回环网关受本地网络访问（LNA）检查约束：真实用户会看到一次性授权提示，
             无头环境没有提示，等价地用特性开关放行（授权行为已在 LAN 验收套件文档记录）。 */
          '--disable-features=LocalNetworkAccessChecks'
        ]
      });
      const page = await browser.newPage({ locale: 'en-US', serviceWorkers: 'block' });
      page.on('requestfailed', request => {
        if (netFails.length < 50) netFails.push(`${request.url()} :: ${request.failure()?.errorText ?? 'unknown'}`);
      });
      page.on('console', message => {
        if (message.type() === 'error' && consoleErrors.length < 50) consoleErrors.push(message.text());
      });
      /* Playwright 路由按注册逆序匹配：过滤器先注册，desktop 的顶替路由后注册才能拿到请求。 */
      await page.route('**/*', route =>
        [DESKTOP, gatewayUrl].includes(new URL(route.request().url()).origin) ? route.continue() : route.abort()
      );
      await page.route(`${DESKTOP}/**`, serveDesktopDist);
      const { win, launch } = createHelpers(page);
      await page.goto(`${DESKTOP}/?boot=0`);
      await win('finder').waitFor();

      /* 配对码只在 B 机终端显示：默认逐次从 stdin 索取，也可一次给全 LAN_PAIR_CODE。 */
      let codes = process.env.LAN_PAIR_CODE ?? '';
      terminal = createInterface({ input: process.stdin, output: process.stdout, terminal: false });
      const nextCode = async purpose => {
        const match = /\S+/u.exec(codes);
        if (match) {
          codes = codes.slice(match.index + match[0].length);
          return match[0];
        }
        process.stdout.write(`B 机回车生成配对码并粘贴（${purpose}）: `);
        for await (const line of terminal) {
          const code = line.trim();
          if (code) return code;
        }
        throw new Error('No pairing code provided');
      };

      await launch('Settings');
      const settings = win('settings');
      await settings.locator('[data-sec="network"]').click();
      const pane = settings.getByRole('region', { name: 'Remote targets' });
      await pane.getByLabel('Target name').fill('LAN node');
      await pane.getByLabel('Operating system').fill('Linux');
      await pane.getByLabel('Gateway address').fill(gatewayUrl);
      if (!skip.has('text') || !skip.has('permission') || !skip.has('overlay'))
        await pane.getByRole('checkbox', { name: 'Coding', exact: true }).check();
      if (!skip.has('overlay')) await pane.locator('input[value="overlay"]').check();
      if (!skip.has('terminal')) await pane.getByRole('checkbox', { name: 'Terminal', exact: true }).check();
      await pane.getByLabel('I authorize this target and the selected capabilities').check();
      await pane.getByRole('button', { name: 'Register target' }).click();
      const row = pane.locator('[data-target-id]');
      await expect(row).toContainText('Disconnected');
      await row.getByLabel('Pairing code').fill(await nextCode('目标登记配对'));
      const exchange = page.waitForResponse(
        response => response.url() === `${gatewayUrl}/pair` && response.request().method() === 'POST'
      );
      await row.getByRole('button', { name: 'Connect', exact: true }).click();
      await expect(row).toContainText('Connected');
      const paired = await exchange;
      const { token } = await paired.json();
      const bounds = clockOffsetBounds(await sampleGatewayClock(page, gatewayUrl, token));

      /* 模型替身必须在 B 机网关发出模型请求前就绪；端口固定，B 机的 ANTHROPIC_BASE_URL 指向它。 */
      if (!skip.has('text') || !skip.has('permission')) {
        const model = lanModelServer(modelPort);
        process.on('exit', () => model.close());
      }

      const results = {};

      if (!skip.has('text')) {
        await launch('Remote Coding');
        const app = win('coding');
        await expect(app.locator('[data-connected-target]')).toContainText(gatewayUrl);
        await expect(app.getByRole('status')).toHaveText('Connected');
        await app.evaluate(element => {
          window.__lanDeltas = [];
          const observer = new MutationObserver(() => {
            const text = element.querySelector('[data-reply]')?.textContent ?? '';
            const now = performance.timeOrigin + performance.now();
            while (window.__lanDeltas.length < text.length) window.__lanDeltas.push(now);
          });
          observer.observe(element, { subtree: true, childList: true, characterData: true });
        });
        await app.getByLabel('Message').fill('Stream the sample.');
        await app.getByRole('button', { name: 'Send', exact: true }).click();
        await expect(app.locator('[data-reply]')).toHaveText(alphabet, { timeout: 60_000 });
        const rendered = await page.evaluate(() => window.__lanDeltas);
        await expect.poll(() => events['text-delta'].length, { timeout: 60_000 }).toBeGreaterThanOrEqual(30);
        const started = events['text-delta'].slice(-30);
        const samplesMs = rendered
          .slice(-30)
          .map((end, i) => Math.round(conservativeLatency(started[i].at, end, bounds) * 100) / 100);
        results.text = { samplesMs, p95Ms: Math.round(p95(samplesMs) * 100) / 100, thresholdMs: 300 };
        console.log(JSON.stringify({ measurement: 'lan-sdk-text-to-dom', ...results.text }));
      }

      if (!skip.has('permission')) {
        const app = win('coding');
        await expect(app.getByRole('status')).toHaveText('Connected');
        await app.evaluate(element => {
          window.__lanCards = [];
          const seen = new WeakSet();
          const visible = new IntersectionObserver(
            entries => {
              for (const entry of entries) {
                if (entry.intersectionRatio < 1) continue;
                window.__lanCards.push(performance.timeOrigin + entry.time);
                visible.unobserve(entry.target);
              }
            },
            { threshold: 1 }
          );
          new MutationObserver(() => {
            const option = element.querySelector('fieldset input');
            if (!option || seen.has(option)) return;
            seen.add(option);
            visible.observe(option);
          }).observe(element, { subtree: true, childList: true });
        });
        for (let index = 0; index < 30; index++) {
          const name = `sample-${index}.txt`;
          await app.getByLabel('Message').fill(`Create ${name}`);
          await app.getByRole('button', { name: 'Send', exact: true }).click();
          await expect.poll(() => page.evaluate(() => window.__lanCards.length), { timeout: 60_000 }).toBe(index + 1);
          await app.getByLabel('File name', { exact: true }).fill(name);
          await app.getByRole('button', { name: 'Allow creation', exact: true }).click();
          await expect(app.locator('article').last()).toContainText(`Created workspace/${name}`, { timeout: 60_000 });
        }
        const rendered = await page.evaluate(() => window.__lanCards);
        await expect.poll(() => events['file-permission'].length, { timeout: 60_000 }).toBeGreaterThanOrEqual(30);
        const started = events['file-permission'].slice(-30);
        const samplesMs = rendered
          .slice(-30)
          .map((end, i) => Math.round(conservativeLatency(started[i].at, end, bounds) * 100) / 100);
        results.permission = { samplesMs, p95Ms: Math.round(p95(samplesMs) * 100) / 100, thresholdMs: 300 };
        console.log(
          JSON.stringify({ measurement: 'lan-sdk-file-permission-to-visible-control', ...results.permission })
        );
      }

      if (!skip.has('terminal')) {
        await launch('Terminal');
        const window = win('terminal');
        await window.getByRole('button', { name: 'Remote Shell…', exact: true }).click();
        const panel = window.locator('.terminal-remote-panel');
        const remote = panel.getByRole('combobox', { name: 'Target', exact: true });
        await remote.selectOption({ label: `LAN node · ${gatewayUrl}` });
        await panel.getByLabel('Pairing code').fill(await nextCode('终端配对'));
        await panel.getByRole('button', { name: 'Connect', exact: true }).click();
        await expect(panel.getByRole('status')).toHaveText('Isolated remote shell connected.');
        const input = panel.locator('.xterm-helper-textarea');
        const rows = panel.locator('.xterm-rows');
        const run = async command => {
          await input.focus();
          await page.keyboard.type(command);
          await page.keyboard.press('Enter');
        };
        await rows.evaluate((element, letters) => {
          const keyAt = new Map();
          const commandAt = new Map();
          const observer = new MutationObserver(() => {
            const text = element.textContent ?? '';
            const matched = /LATENCY-KEY:([\da-z]*)/u.exec(text)?.[1] ?? '';
            const prefix = letters.slice(0, matched.length);
            const outputs = Array.from(text.matchAll(/LATENCY-OUT-(\d{2})/gu), match => match[1]);
            requestAnimationFrame(() => {
              const at = performance.timeOrigin + performance.now();
              if (matched === prefix) for (const key of matched) if (!keyAt.has(key)) keyAt.set(key, at);
              for (const index of outputs) if (!commandAt.has(index)) commandAt.set(index, at);
            });
          });
          observer.observe(element, { subtree: true, childList: true, characterData: true });
          window.lanShell = () => ({ keys: [...keyAt], output: [...commandAt] });
        }, alphabet);
        await run('stty -icanon echo; printf "\\nLATENCY-KEY:"; cat > /dev/null');
        await expect(rows).toContainText('LATENCY-KEY:');
        for (let index = 0; index < 30; index++) {
          await page.keyboard.press(alphabet[index]);
          await expect(rows).toContainText(`LATENCY-KEY:${alphabet.slice(0, index + 1)}`);
        }
        await input.press('Control+c');
        await run('stty icanon -echo');
        await run('i=0; while [ "$i" -lt 30 ]; do printf "LATENCY-OUT-%02d\\n" "$i"; i=$((i+1)); sleep 0.04; done');
        await expect(rows).toContainText('LATENCY-OUT-29', { timeout: 30_000 });
        await expect
          .poll(async () => {
            const rendered = await page.evaluate(() => window.lanShell());
            return [rendered.keys.length, rendered.output.length];
          })
          .toEqual([30, 30]);
        const rendered = await page.evaluate(() => window.lanShell());
        await expect.poll(() => events['pty-input'].length, { timeout: 30_000 }).toBeGreaterThanOrEqual(30);
        await expect.poll(() => events['pty-output'].length, { timeout: 30_000 }).toBeGreaterThanOrEqual(30);
        const keyMs = rendered.keys.map(([key, at], i) => {
          const started = events['pty-input'].findLast(event => event.key === key);
          return Math.round(conservativeLatency(started.at, at, bounds) * 100) / 100;
        });
        const outputMs = rendered.output.map(([index, at]) => {
          const started = events['pty-output'].findLast(event => event.id === index);
          return Math.round(conservativeLatency(started.at, at, bounds) * 100) / 100;
        });
        results.terminal = {
          keyMs,
          outputMs,
          p95Ms: { key: Math.round(p95(keyMs) * 100) / 100, output: Math.round(p95(outputMs) * 100) / 100 },
          thresholdMs: 300
        };
        console.log(JSON.stringify({ measurement: 'lan-terminal-echo', ...results.terminal }));
      }

      if (!skip.has('overlay')) {
        /* Live updates 需要已登记的本地配对仓库：补建与远程同一 origin 的仓库，再把
           编码窗口带到前面（check 有命中测试，被别的窗口遮住会超时）。 */
        await launch('GitHub Desktop');
        const app = win('github');
        await app.locator('[data-github-repository-menu]').click();
        const menu = app.locator('[data-github-repository-menu-popup]');
        await menu.getByRole('button', { name: 'Add', exact: true }).click();
        await menu.getByRole('menuitem', { name: 'Create New Repository…' }).click();
        await app.locator('[data-github-new-repository]').fill('Overlay LAN');
        await app.locator('[data-github-create]').click();
        await expect(app.locator('[data-github-repository-name]')).toHaveText('Overlay LAN');
        await expect(app.locator('[data-github-sync-action]')).toBeEnabled();
        await page.getByRole('menuitem', { name: 'Repository', exact: true }).click();
        await page.getByRole('menuitem', { name: 'Repository Settings…', exact: true }).click();
        const origin = app.getByRole('textbox', { name: 'Primary Remote Repository (origin) URL' });
        await origin.fill('https://github.com/example/notebook.git');
        await origin.press('Enter');
        await expect(origin).toHaveCount(0);
        /* 先制造一次改动让行出现（文本与采样循环首个样本区分开，保证 30 个独立版本事件）。 */
        await fetch(`${tsUrl.replace(/\/events$/u, '')}/edit`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: 'lan prime' })
        });
        await launch('Remote Coding');
        const coding = win('coding');
        /* 先让会话加载远程仓库身份，本地配对仓库匹配上后 Live updates 复选框才渲染。 */
        await coding.getByRole('button', { name: 'Check repository pairing' }).click();
        await expect(coding.getByRole('listitem')).toContainText('Overlay LAN');
        await coding.getByRole('checkbox', { name: 'Live updates' }).check();
        const row = coding.locator('[data-overlay-path="edit.txt"]');
        await expect(row).toContainText('Modified', { timeout: 60_000 });
        await coding.evaluate(element => {
          window.__lanRows = [];
          new MutationObserver(() => {
            window.__lanRows.push(performance.timeOrigin + performance.now());
          }).observe(element.querySelector('[data-overlay-path="edit.txt"]'), {
            subtree: true,
            childList: true,
            characterData: true
          });
        });
        const before = events['overlay-captured'].length;
        for (let index = 0; index < 30; index++) {
          await fetch(`${tsUrl.replace(/\/events$/u, '')}/edit`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: `lan sample ${index}` })
          });
          await new Promise(resolve => setTimeout(resolve, 1000));
        }
        await expect
          .poll(() => events['overlay-captured'].length - before, { timeout: 60_000 })
          .toBeGreaterThanOrEqual(30);
        await expect
          .poll(() => page.evaluate(() => window.__lanRows.length), { timeout: 60_000 })
          .toBeGreaterThanOrEqual(30);
        const started = events['overlay-captured'].slice(before, before + 30);
        const rendered = (await page.evaluate(() => window.__lanRows)).slice(-30);
        const samplesMs = rendered.map(
          (end, i) => Math.round(conservativeLatency(started[i].at, end, bounds) * 100) / 100
        );
        results.overlay = { samplesMs, p95Ms: Math.round(p95(samplesMs) * 100) / 100, thresholdMs: 1000 };
        console.log(JSON.stringify({ measurement: 'lan-overlay-capture-to-row', ...results.overlay }));
      }

      const summary = Object.fromEntries(Object.entries(results).map(([segment, result]) => [segment, result.p95Ms]));
      console.log(JSON.stringify({ measurement: 'lan-acceptance-summary', segments: summary }));
      const failures = Object.entries(results).filter(([, result]) => result.p95Ms > result.thresholdMs);
      if (failures.length) {
        console.error('超过阈值的段: ' + failures.map(([segment]) => segment).join(', '));
        process.exitCode = 1;
      }
    })
    .catch(error => {
      console.error(error instanceof Error ? error.message : error);
      if (netFails.length) console.error('网络失败:\n' + netFails.join('\n'));
      if (consoleErrors.length) console.error('页面错误:\n' + consoleErrors.join('\n'));
      process.exitCode = 1;
    })
    .finally(async () => {
      await browser?.close().catch(() => undefined);
      terminal?.close();
      events?.close();
    });
}

main();
