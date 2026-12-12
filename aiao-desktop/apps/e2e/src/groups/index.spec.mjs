import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';

import { flattenKeys } from '../harness/keys.mjs';
import { GROUPS } from './index.mjs';

const baseline = JSON.parse(
  readFileSync(new URL('../baseline/smoke-keys-85b86fb3.json', import.meta.url), 'utf8')
).keys;
const defaults = GROUPS.filter(group => group.default !== false);

test('检查组名唯一', () => {
  const names = GROUPS.map(group => group.name);
  assert.equal(new Set(names).size, names.length);
});

test('每个检查组都声明了检查项键，且同一个键只由一个检查组产出', () => {
  const seen = new Map();
  for (const group of GROUPS) {
    assert.ok(group.keys.length > 0, `${group.name} 没有声明检查项`);
    assert.equal(typeof group.run, 'function', `${group.name} 缺少 run`);
    for (const key of group.keys) {
      assert.equal(seen.get(key), undefined, `${key} 同时由 ${seen.get(key)} 与 ${group.name} 声明`);
      seen.set(key, group.name);
    }
  }
});

test('默认检查组产出拆分前单体冒烟的全部检查项（ADESK-US-008 AC#1）', () => {
  const declared = new Set(defaults.flatMap(group => group.keys));
  assert.deepEqual(
    baseline.filter(key => !declared.has(key)),
    []
  );
});

test('夹具自检不随全量冒烟运行，也不占用拆分前的检查项键', () => {
  const fixtures = GROUPS.find(group => group.name === 'fixtures');
  assert.equal(fixtures?.default, false);
  for (const key of fixtures.keys) assert.equal(baseline.includes(key), false, `${key} 不应出现在拆分前的基线里`);
});

test('历史冒烟基准与归档的六轮基线及拆组实测逐键一致', () => {
  const archive = new URL(
    '../../../../requirements/evidence/2026-11-14/smoke-benchmark-exclusive.json',
    import.meta.url
  );
  const report = JSON.parse(readFileSync(archive, 'utf8'));
  assert.equal(report.samples.length, 6);
  for (const sample of report.samples) assert.deepEqual([...baseline].sort(), flattenKeys(sample.result).sort());
});

test('当前默认组的检查项与现行清单一致', () => {
  const file = new URL('../baseline/smoke-keys-current.json', import.meta.url);
  const { keys } = JSON.parse(readFileSync(file, 'utf8'));
  assert.deepEqual(defaults.flatMap(group => group.keys).sort(), keys);
});

test('groups/ 目录下的每个检查组文件都登记在 index.mjs，不会漏登记而静默不跑', () => {
  const source = readFileSync(new URL('./index.mjs', import.meta.url), 'utf8');
  const files = readdirSync(new URL('.', import.meta.url)).filter(
    file => file.endsWith('.mjs') && file !== 'index.mjs' && !file.endsWith('.spec.mjs')
  );
  assert.ok(files.length > 0);
  const unregistered = files.filter(file => !source.includes(`from './${file}'`));
  assert.deepEqual(unregistered, []);
});

test('github-app 依赖 Chromium 的 CDP 拖放，声明仅 chromium 引擎', () => {
  assert.deepEqual(GROUPS.find(group => group.name === 'github-app')?.engines, ['chromium']);
});
