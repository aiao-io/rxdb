import { writeFileSync } from 'node:fs';
import { arch, cpus, platform, release } from 'node:os';
import { resolve } from 'node:path';
import { parseArgs } from 'node:util';

import { outputRoot } from './desktop-server.mjs';
import { bootFootprint, initialFootprint } from './harness/chunks.mjs';
import { compareStartup } from './harness/startup-timing.mjs';

const { values } = parseArgs({
  options: {
    'baseline-dist': { type: 'string' },
    'measure-startup': { type: 'boolean' },
    'baseline-sha': { type: 'string' },
    'current-sha': { type: 'string' },
    dist: { type: 'string' },
    output: { type: 'string' }
  },
  strict: true
});
for (const name of ['baseline-dist', 'baseline-sha', 'current-sha']) {
  if (!values[name]) throw new Error(`缺少 --${name}`);
}
const baselineRoot = resolve(values['baseline-dist']);
const currentRoot = values.dist ? resolve(values.dist) : outputRoot;
const baseline = initialFootprint(baselineRoot);
const current = initialFootprint(currentRoot);
const baselineBoot = bootFootprint(baselineRoot);
const currentBoot = bootFootprint(currentRoot);
const report = {
  format: 'aiao-desktop.compare-initial',
  version: 3,
  measuredAt: new Date().toISOString(),
  environment: { os: platform(), release: release(), arch: arch(), cpu: cpus()[0].model, node: process.version },
  buildCommand: 'pnpm nx run aiao-desktop-web:build --configuration=production',
  scope:
    'index.html 的脚本静态依赖闭包与样式，以及 boot 连库链（sqlite 主线程适配器闭包、专用 SQLite worker 闭包、两条存储路径的 sqlite wasm、中文文案目录 chunk）；逐文件 gzip level 9；不含 HTML、字体、图片、动态模块与 HTTP 头',
  baseline: { sha: values['baseline-sha'], ...baseline, boot: baselineBoot },
  current: { sha: values['current-sha'], ...current, boot: currentBoot },
  checks: {
    rawDoesNotGrow: current.rawBytes <= baseline.rawBytes,
    gzipDoesNotGrow: current.gzipBytes <= baseline.gzipBytes,
    bootRawDoesNotGrow: currentBoot.rawBytes <= baselineBoot.rawBytes,
    bootGzipDoesNotGrow: currentBoot.gzipBytes <= baselineBoot.gzipBytes
  },
  change: {
    rawBytes: current.rawBytes - baseline.rawBytes,
    gzipBytes: current.gzipBytes - baseline.gzipBytes,
    boot: {
      rawBytes: currentBoot.rawBytes - baselineBoot.rawBytes,
      gzipBytes: currentBoot.gzipBytes - baselineBoot.gzipBytes
    }
  }
};
if (values['measure-startup']) report.startup = await compareStartup(baselineRoot, currentRoot);
const json = `${JSON.stringify(report, null, 2)}\n`;
if (values.output) writeFileSync(resolve(values.output), json);
console.log(json);
if (Object.values(report.checks).some(value => !value)) process.exitCode = 1;
