import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { setDefaultResultOrder } from 'node:dns';
import { writeFileSync } from 'node:fs';
import { platform, release } from 'node:os';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

import { deployConfig } from './config.mjs';
import { chromiumNavigationHeaders } from './navigation-headers.mjs';

function inspectResponseSet({ targets, requiredHeaders, expectedIndexSha256, fetchImpl }, headers) {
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
        const sha256 = createHash('sha256').update(body).digest('hex');
        if (expectedIndexSha256 !== undefined && sha256 !== expectedIndexSha256) {
          problems.push(`入口 SHA-256 ${sha256} 与本次上传入口 SHA-256 ${expectedIndexSha256} 不一致`);
        }
        return {
          url,
          status: response.status,
          location: response.headers.get('location'),
          headers: responseHeaders,
          bytes: body.length,
          sha256,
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
export async function inspectEntrypoints({ targets, requiredHeaders, expectedIndexSha256, fetchImpl = fetch }) {
  if (
    expectedIndexSha256 !== undefined &&
    (typeof expectedIndexSha256 !== 'string' ||
      expectedIndexSha256.length !== 64 ||
      !/^[a-f0-9]{64}$/u.test(expectedIndexSha256))
  ) {
    throw new Error('expected-index-sha256 必须是 64 位小写十六进制的本次上传入口 SHA-256。');
  }
  const settings = { targets, requiredHeaders, expectedIndexSha256, fetchImpl };
  const [plain, browser] = (
    await Promise.all([inspectResponseSet(settings), inspectResponseSet(settings, chromiumNavigationHeaders)])
  ).map(summarize);
  const matchesPlain = browser.entries.every(
    (entry, index) => !!entry.sha256 && entry.sha256 === plain.entries[index].sha256
  );
  const passed =
    plain.sameEntrypoint &&
    browser.sameEntrypoint &&
    matchesPlain &&
    [...plain.entries, ...browser.entries].every(entry => entry.problems.length === 0);
  return { ...plain, chromiumHeaders: { ...browser, matchesPlain }, expectedIndexSha256, passed };
}

/** 要核对的线上入口：项目的 pages.dev 生产地址，加 `config.mjs` 登记的自定义域名。 */
export function inspectTargets({ projectName, customDomains }) {
  return [`https://${projectName}.pages.dev/`, ...customDomains.map(domain => `https://${domain}/`)];
}

async function main() {
  const { values } = parseArgs({
    options: { output: { type: 'string' }, 'expected-index-sha256': { type: 'string' } },
    strict: true
  });
  setDefaultResultOrder('ipv6first');
  const result = await inspectEntrypoints({
    targets: inspectTargets(deployConfig),
    requiredHeaders: deployConfig.requiredHeaders,
    expectedIndexSha256: values['expected-index-sha256']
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
    command: 'pnpm nx run aiao-desktop:inspect-live -- --expected-index-sha256=<摘要> --output=<文件>',
    ...result
  };
  const json = `${JSON.stringify(report, null, 2)}\n`;
  if (values.output) writeFileSync(resolve(values.output), json);
  console.log(json);
  if (!result.passed) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) await main();
