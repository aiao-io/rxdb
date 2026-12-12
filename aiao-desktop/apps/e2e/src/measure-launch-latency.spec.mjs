import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { launchBudget } from './measure-launch-latency.mjs';

const command = fileURLToPath(new URL('./measure-launch-latency.mjs', import.meta.url));

test('冷启动发布门禁拒绝非 Brotli 或只有诊断轨迹的运行，不先访问产物', () => {
  for (const args of [['--enforce-budget'], ['--brotli', '--trace-startup', '--enforce-budget']]) {
    const result = spawnSync(process.execPath, [command, ...args], {
      encoding: 'utf8',
      env: { ...process.env, AIAO_DESKTOP_DIST: command },
      timeout: 5000
    });
    assert.ifError(result.error);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /requires a full Brotli sampling run/u);
    assert.equal(result.stdout, '');
  }
});

test('按完整的 30 个样本验收冷启动，3000 ms 通过、3001 ms 失败', () => {
  const warm = Array(30).fill(50);
  const cold = [3050, 3000, ...Array(28).fill(2900)];
  assert.deepEqual(launchBudget(cold, warm), {
    p95Ms: { cold: 3000, warm: 50 },
    coldBudgetMs: 3000,
    coldBudgetPassed: true
  });
  assert.equal(launchBudget([3050, 3001, ...cold.slice(2)], warm).coldBudgetPassed, false);
  assert.equal(cold[0], 3050);
  assert.throws(() => launchBudget(cold.slice(1), warm), /30 startup samples/u);
  assert.throws(() => launchBudget(cold, [NaN, ...warm.slice(1)]), /Invalid startup sample/u);
});
