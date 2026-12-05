import assert from 'node:assert/strict';
import { test } from 'node:test';
import { summaryOf, toolDescription } from './tool-description.mjs';

test('工具卡只提取问题和文字，不暴露其余输入或附件', () => {
  assert.equal(toolDescription({ type: 'tool_use', name: 'Other', input: { path: '/private' } }), '');
  assert.equal(toolDescription({ type: 'tool_use', name: 'AskUserQuestion', input: {} }), '');
  assert.equal(
    toolDescription({
      type: 'tool_result',
      content: [
        { type: 'text', text: 'One' },
        { type: 'image', data: 'bytes' },
        { type: 'text', text: 'Two' }
      ]
    }),
    'One\nTwo'
  );
});

test('工具卡截断长内容时保留 Unicode 字符和截断提示', () => {
  const text = '📚'.repeat(512);
  assert.equal(summaryOf(text), text);
  assert.equal(summaryOf(text + 'x'), '📚'.repeat(511) + '…');
});
