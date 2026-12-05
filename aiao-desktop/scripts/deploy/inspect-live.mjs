import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { setDefaultResultOrder } from 'node:dns';
import { writeFileSync } from 'node:fs';
import { platform, release } from 'node:os';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

import { deployConfig } from './config.mjs';

const chromiumHeaders = {
  'User-Agent':
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',
  Accept:
    'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7'
};

function inspectResponseSet({ targets, requiredHeaders, fetchImpl }, headers) {
  return Promise.all(
    targets.map(async url => {
      try {
        const response = await fetchImpl(url, {
          redirect: 'manual',
          cache: 'no-store',
          headers,
          signal: AbortSignal.timeout(30_000)
        });
        const body = Buffer.from(await response.arrayBuffer());
        const responseHeaders = Object.fromEntries(
          Object.keys(requiredHeaders).map(name => [name, response.headers.get(name)])
        );
        const problems = Object.entries(requiredHeaders)
          .filter(([name, expected]) => responseHeaders[name] !== expected)
          .map(([name, expected]) => `${name}: ${responseHeaders[name]}，期望 ${expected}`);
        if (response.status !== 200) problems.unshift(`HTTP ${response.status}，期望 200`);
        return {
          url,
          status: response.status,
          location: response.headers.get('location'),
          headers: responseHeaders,
          bytes: body.length,
          sha256: createHash('sha256').update(body).digest('hex'),
          problems
        };
      } catch (error) {
        return { url, problems: [String(error)] };
      }
    })
  );
}

function summarize(entries) {
  const firstDigest = entries[0]?.sha256;
  return {
    entries,
    sameEntrypoint: Boolean(firstDigest) && entries.every(entry => entry.sha256 === firstDigest)
  };
}

/** 只读比较普通请求和 Chromium 请求头版本的原始响应；不改写响应、也不等同真实浏览器验收。 */
export async function inspectEntrypoints({ targets, requiredHeaders, fetchImpl = fetch }) {
  const settings = { targets, requiredHeaders, fetchImpl };
  const [plain, browser] = (
    await Promise.all([inspectResponseSet(settings), inspectResponseSet(settings, chromiumHeaders)])
  ).map(summarize);
  const matchesPlain = browser.entries.every(
    (entry, index) => !!entry.sha256 && entry.sha256 === plain.entries[index].sha256
  );
  const passed =
    plain.sameEntrypoint &&
    browser.sameEntrypoint &&
    matchesPlain &&
    [...plain.entries, ...browser.entries].every(entry => entry.problems.length === 0);
  return { ...plain, chromiumHeaders: { ...browser, matchesPlain }, passed };
}

/** 要核对的线上入口：项目的 pages.dev 生产地址，加 `config.mjs` 登记的自定义域名。 */
export function inspectTargets({ projectName, customDomains }) {
  return [`https://${projectName}.pages.dev/`, ...customDomains.map(domain => `https://${domain}/`)];
}

async function main() {
  const { values } = parseArgs({ options: { output: { type: 'string' } }, strict: true });
  setDefaultResultOrder('ipv6first');
  const result = await inspectEntrypoints({
    targets: inspectTargets(deployConfig),
    requiredHeaders: deployConfig.requiredHeaders
  });
  const report = {
    format: 'aiao-desktop.inspect-live',
    version: 2,
    measuredAt: new Date().toISOString(),
    source: {
      sha: execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(),
      changes: execFileSync('git', ['status', '--short', '--', ':(top)aiao-desktop'], { encoding: 'utf8' }).trim()
    },
    environment: { os: platform(), release: release(), node: process.version },
    command: 'pnpm nx run aiao-desktop:inspect-live --args="--output=<文件>"',
    ...result
  };
  const json = `${JSON.stringify(report, null, 2)}\n`;
  if (values.output) writeFileSync(resolve(values.output), json);
  console.log(json);
  if (!result.passed) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) await main();
