import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const instrument = fileURLToPath(new URL('./browser/lan-instrument.mjs', import.meta.url));

function run(extra = {}) {
  return spawnSync(process.execPath, [instrument], {
    env: { PATH: process.env.PATH, ANTHROPIC_API_KEY: 'fixture-not-a-credential', ...extra },
    encoding: 'utf8',
    timeout: 20_000
  });
}

test('lan-instrument 与操作者同口径拒绝不安全的模型地址，不把凭据地址交给 SDK 子进程', () => {
  for (const baseUrl of [
    'inference.example.com',
    'http://inference.example.com',
    'https://user:secret@inference.example.com'
  ]) {
    const result = run({ ANTHROPIC_BASE_URL: baseUrl });
    assert.equal(result.status, 1);
    assert.match(result.stdout + result.stderr, /ANTHROPIC_BASE_URL/u);
    assert.doesNotMatch(result.stdout + result.stderr, /interactive terminal/u);
  }
});

test('没有坏配置时，非交互终端仍然先要求交互终端', () => {
  const result = run();
  assert.equal(result.status, 1);
  assert.match(result.stdout + result.stderr, /interactive terminal/u);
});
