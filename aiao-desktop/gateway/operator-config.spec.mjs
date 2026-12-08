import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CODING_EFFORT_LEVELS, DEFAULT_CODING_MODELS, codingChoices } from './operator-config.mjs';

test('未配置环境变量时使用默认模型家族与五档强度', () => {
  assert.deepEqual(codingChoices({}), { models: DEFAULT_CODING_MODELS, efforts: CODING_EFFORT_LEVELS });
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
