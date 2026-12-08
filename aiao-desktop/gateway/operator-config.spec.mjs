import assert from 'node:assert/strict';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { CODING_EFFORT_LEVELS, codingChoices, codingHistoryOptions } from './operator-config.mjs';

test('未配置环境变量时读取模型目录，保留五档强度', () => {
  assert.deepEqual(codingChoices({}), { models: undefined, efforts: CODING_EFFORT_LEVELS });
});

test('操作者可以用环境变量收紧模型与强度白名单', () => {
  assert.deepEqual(
    codingChoices({ AIAO_CODING_MODELS: 'claude-opus-5-5, claude-haiku-5-5', AIAO_CODING_EFFORTS: 'low,max' }),
    { models: ['claude-opus-5-5', 'claude-haiku-5-5'], efforts: ['low', 'max'] }
  );
});

test('重复项只保留一次，空列表关闭桌面端对应选择', () => {
  assert.deepEqual(
    codingChoices({ AIAO_CODING_MODELS: ' ,claude-opus-5-5, claude-opus-5-5 ', AIAO_CODING_EFFORTS: '' }),
    { models: ['claude-opus-5-5'], efforts: [] }
  );
});

for (const [name, value] of [
  ['AIAO_CODING_MODELS', '../secret'],
  ['AIAO_CODING_MODELS', 'claude opus'],
  ['AIAO_CODING_EFFORTS', 'extreme']
]) {
  test(`${name} 拒绝非法条目 ${JSON.stringify(value)}`, () => {
    assert.throws(() => codingChoices({ [name]: value }));
  });
}

test('模型白名单最多 20 个', () => {
  const models = Array.from({ length: 21 }, (_, index) => `model-${index}`).join(',');
  assert.throws(() => codingChoices({ AIAO_CODING_MODELS: models }));
});

test('默认将 Claude 转录与网关工作区分别保存在各自私有目录', () => {
  const state = join(homedir(), '.aiao-gateway');
  assert.deepEqual(codingHistoryOptions({}), {
    historyRoot: join(state, 'history'),
    transcriptRoot: join(homedir(), '.claude', 'projects')
  });
  assert.equal(
    codingHistoryOptions({ AIAO_GATEWAY_STATE_DIR: join(state, 'service') }).historyRoot,
    join(state, 'service', 'history')
  );
  const historyRoot = join(state, 'custom');
  assert.deepEqual(codingHistoryOptions({ AIAO_CODING_HISTORY_ROOT: historyRoot }), { historyRoot });
  assert.deepEqual(codingHistoryOptions({}, historyRoot, state), { historyRoot });
  assert.deepEqual(codingHistoryOptions({ AIAO_CODING_TEMPORARY_HISTORY: '1' }, historyRoot, state), {});
});
