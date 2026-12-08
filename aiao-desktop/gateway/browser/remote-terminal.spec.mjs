import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { PassThrough } from 'node:stream';
import { test } from 'node:test';
import { promisify } from 'node:util';
import { chromium, expect } from 'playwright/test';
import { startDesktopServer } from '../../apps/e2e/src/desktop-server.mjs';
import { createHelpers } from '../../apps/e2e/src/harness/helpers.mjs';
import { connectDockerShell } from '../docker-shell-runtime.mjs';
import { startLoopback } from '../loopback.mjs';
import { forkGateway } from '../test-support/fork-gateway.mjs';
import { loopbackCertificate } from '../test-support/loopback-certificate.mjs';
import { measurePty } from '../test-support/shell-latency.mjs';

async function localGateway(t, origin, shellRuntime) {
  const gateway = await startLoopback(origin, { cwd: '.', env: {}, shellRuntime });
  t.after(() => gateway.close());
  return gateway;
}

async function desktopFixture(t, gatewayAt, certificate) {
  const desktop = await startDesktopServer({ tls: certificate?.server });
  t.after(() => desktop.close());
  const gateway = await gatewayAt(desktop.origin);
  const args = ['--disable-gpu'];
  if (certificate) args.push(`--ignore-certificate-errors-spki-list=${certificate.publicKeyHash}`);
  const browser = await chromium.launch({ args });
  t.after(() => browser.close());
  const page = await browser.newPage({
    locale: 'en-US',
    serviceWorkers: 'block',
    viewport: { width: 1320, height: 900 }
  });
  await page.route('**/*', route =>
    [desktop.origin, gateway.url].includes(new URL(route.request().url()).origin) ? route.continue() : route.abort()
  );
  const { win, launch } = createHelpers(page);
  await page.goto(`${desktop.origin}/?boot=0`);
  await win('finder').waitFor();
  await launch('Settings');
  const settings = win('settings');
  await settings.locator('[data-sec="remote-targets"]').click();
  const pane = settings.getByRole('region', { name: 'Remote targets' });
  const register = async (name, address, capability) => {
    await pane.getByRole('button', { name: 'Add target', exact: true }).click();
    await pane.getByLabel('Target name').fill(name);
    await pane.getByLabel('Operating system').fill('Linux');
    await pane.getByLabel('Gateway address').fill(address);
    await pane.getByRole('checkbox', { name: capability, exact: true }).check();
    await pane.getByLabel('I authorize this target and the selected capabilities').check();
    await pane.getByRole('button', { name: 'Register target' }).click();
    await expect(pane.locator('[data-target-id]').filter({ hasText: name })).toBeVisible();
  };
  await register('Coding only', 'https://coding.example.invalid', 'Coding');
  await register('Build node', gateway.url, 'Terminal');
  await settings.locator('.tl .c').click();
  await launch('Terminal');
  const window = win('terminal');
  await window.getByRole('button', { name: 'Remote Shell…', exact: true }).click();
  const panel = window.locator('.terminal-remote-panel');
  const remote = panel.getByRole('combobox', { name: 'Target', exact: true });
  await expect(remote.locator('option')).toHaveText(['Choose a remote target', `Build node · ${gateway.url}`]);
  await remote.selectOption({ label: `Build node · ${gateway.url}` });
  const input = panel.locator('.xterm-helper-textarea');
  return {
    page,
    gateway,
    window,
    panel,
    browser: browser.version(),
    remote,
    input,
    status: panel.getByRole('status'),
    rows: panel.locator('.xterm-rows'),
    async pair(code = gateway.issue()) {
      await panel.getByLabel('Pairing code').fill(code);
      await panel.getByRole('button', { name: 'Connect', exact: true }).click();
    },
    async run(command) {
      await input.focus();
      await page.keyboard.type(command);
      await page.keyboard.press('Enter');
    }
  };
}

test('远程标签选择已有的终端目标，配对失败后重试，渲染原始字节并独立关闭', async t => {
  const output = new PassThrough();
  const captured = [];
  const lifecycle = Promise.withResolvers();
  const runtime = {
    async open(size) {
      captured.push(size);
      return {
        output,
        finished: lifecycle.promise,
        write: data => {
          captured.push(data);
          return true;
        },
        resize: async next => {
          captured.push(next);
        },
        close: async () => {
          captured.push('closed');
          lifecycle.resolve({ exitCode: null });
        }
      };
    }
  };
  const { window, panel, gateway, pair, status, rows, input } = await desktopFixture(t, origin =>
    localGateway(t, origin, runtime)
  );
  await pair('expired');
  await expect(status).toHaveText('The gateway rejected the pairing code.');
  await pair();
  await expect(status).toHaveText('Isolated remote shell connected.');
  await expect(panel.locator('[data-remote-terminal-target]')).toHaveText(`Build node · Linux · ${gateway.url}`);
  await expect(window.getByRole('button', { name: /^Local shell/u })).toBeVisible();
  const text = Buffer.from('序列甲乙');
  output.write(text.subarray(0, 2));
  output.write(text.subarray(2));
  await expect(rows).toContainText('序列甲乙');
  output.write('\x1b[1;5H\x1b[6n');
  await expect.poll(() => captured.includes('\x1b[01;5R')).toBe(true);
  assert(!captured.includes('\x1b[1;5R'));
  await expect(input).toBeFocused();
  await input.press('Control+c');
  await expect.poll(() => captured.includes('\x03')).toBe(true);
  await window.getByRole('button', { name: /^Local shell/u }).click();
  await expect(panel).toBeHidden();
  await window.locator('.tm-tab[data-ti="1"] .x').click({ force: true });
  await expect(panel).toHaveCount(0);
  await lifecycle.promise;
  assert.equal(captured.at(-1), 'closed');
  await expect(window.locator('.xterm-panel:not([hidden])')).toHaveCount(1);
});

const dockerSocket = process.env.AIAO_SHELL_DOCKER_SOCKET;
const imageId = process.env.AIAO_SHELL_IMAGE_ID;
const runFile = promisify(execFile);

test(
  '浏览器键盘与实际 Docker 隔离 PTY 往返，窗口缩放和 Ctrl+C 作用于远端',
  {
    skip: !dockerSocket || !imageId
  },
  async t => {
    const runtime = await connectDockerShell({ socketPath: dockerSocket, imageId });
    const latency = measurePty(runtime);
    const { page, window, panel, gateway, pair, status, rows, input, browser, run } = await desktopFixture(t, origin =>
      localGateway(t, origin, latency.runtime)
    );
    await pair();
    await expect(status).toHaveText('Isolated remote shell connected.');
    await run('stty -echo; printf "\\nBEFORE:\\n"; stty size; id -u; touch /terminal-should-deny');
    await expect(rows).toContainText('Read-only file system');
    await expect(rows).toContainText('65534');
    const visibleRows = rows.locator(':scope > div');
    const firstSize = () =>
      visibleRows.allTextContents().then(values => values.find(line => /^\d+ \d+$/u.test(line.trim()))?.trim());
    await expect.poll(firstSize).toMatch(/^\d+ \d+$/u);
    const initial = await firstSize();
    await window.locator('[data-w=zoom]').click({ modifiers: ['Alt'] });
    await run('printf "\\nAFTER:\\n"; stty size');
    await expect(rows).toContainText('AFTER:');
    const latestSize = () =>
      visibleRows.allTextContents().then(values => values.findLast(line => /^\d+ \d+$/u.test(line.trim()))?.trim());
    await expect.poll(latestSize).not.toBe(initial);
    const resized = await latestSize();
    assert.match(resized, /^\d+ \d+$/u);
    await run('printf "\\nINTERRUPT_READY\\n"; sleep 20');
    await expect(rows).toContainText('INTERRUPT_READY');
    await input.press('Control+c');
    await run('printf "\\nINTERRUPT_STATUS=%s\\n" "$?"');
    await expect(rows).toContainText('INTERRUPT_STATUS=130');
    const timing = await latency.sample({ page, panel, rows, run });
    gateway.revoke();
    await expect(status).toHaveText('This session is unavailable. Use a new pairing code to start a shell.');
    await expect(panel.getByLabel('Pairing code')).toBeVisible();
    console.log(
      JSON.stringify({
        measurement: 'chromium-isolated-docker-shell',
        date: new Date().toISOString(),
        browser,
        imageId,
        timing,
        tty: { initial, resized },
        uid: 65534,
        ctrlCStatus: 130,
        rootWriteDenied: true,
        newPairingAfterRevocation: true
      })
    );
  }
);

test(
  '实际网关意外退出后回收旧 PTY，在同一个已登记地址重新配对',
  {
    skip: !dockerSocket || !imageId
  },
  async t => {
    const docker = (...args) => runFile('docker', ['--host', `unix://${dockerSocket}`, ...args], { timeout: 3000 });
    const certificate = await loopbackCertificate(t);
    const shell = { socketPath: dockerSocket, imageId };
    let desktopOrigin;
    const { gateway, panel, pair, status, rows, run, browser } = await desktopFixture(
      t,
      origin => {
        desktopOrigin = origin;
        return forkGateway(t, origin, { tls: certificate.tls, shell });
      },
      certificate
    );
    await pair(gateway.code);
    await expect(status).toHaveText('Isolated remote shell connected.');
    await run('stty -echo; printf "\\nPTY=%s\\n" "$(cat /etc/hostname)"; sleep 60');
    const marker = /PTY=([0-9a-f]{12})/u;
    await expect(rows).toContainText(marker);
    const id = marker.exec(await rows.innerText())[1];
    const inspect = () => docker('container', 'inspect', '--format', '{{.Id}} {{.Name}} {{.State.Running}}', id);
    const { stdout } = await inspect();
    assert.match(stdout, /^[\da-f]{64} \/aiao-terminal-[\da-f-]{36} true\s*$/u);
    t.after(() => docker('container', 'rm', '--force', stdout.split(' ')[0]).catch(() => undefined));

    await gateway.kill();
    await expect(status).toHaveText('Connection lost. Reconnect to recover the shell.');
    const port = Number(new URL(gateway.url).port);
    const replacement = await forkGateway(t, desktopOrigin, { tls: { ...certificate.tls, port }, shell });
    assert.equal(replacement.url, gateway.url);
    assert.notEqual(replacement.pid, gateway.pid);
    await panel.getByRole('button', { name: 'Reconnect', exact: true }).click();
    await expect(status).toHaveText('This session is unavailable. Use a new pairing code to start a shell.');
    await expect(rows).toContainText(marker);
    await pair(replacement.code);
    await expect(status).toHaveText('Isolated remote shell connected.');
    await run('stty -echo; printf "\\nNEW_PTY=%s\\n" "$(cat /etc/hostname)"');
    const newMarker = /NEW_PTY=([0-9a-f]{12})/u;
    await expect(rows).toContainText(newMarker);
    assert.notEqual(newMarker.exec(await rows.innerText())[1], id);
    await expect
      .poll(
        () =>
          inspect().then(
            () => 'present',
            error => String(error.stderr)
          ),
        { timeout: 12_000 }
      )
      .toMatch(/No such container/u);
    console.log(
      JSON.stringify({
        measurement: 'chromium-isolated-docker-gateway-restart',
        date: new Date().toISOString(),
        browser,
        reusedRegisteredAddress: true,
        previousSessionUnavailable: true,
        previousOutputRetained: true,
        newPairingWorks: true,
        previousContainerRemoved: true
      })
    );
  }
);
