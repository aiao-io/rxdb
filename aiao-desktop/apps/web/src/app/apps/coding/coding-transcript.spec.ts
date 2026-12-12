import { describe, expect, it } from 'vitest';
import { markTranscript, readTranscriptOrder, transcriptBlocks, type CodingToolCall } from './coding-transcript';

const tool: CodingToolCall = { id: 'query', name: 'AskUserQuestion', status: 'toolDone' };
const preamble = { text: 'I will ask.', tools: [tool], thinking: ['Checking the answer.'] };
const toolMark = markTranscript(preamble, { kind: 'tool', id: 'query' });
const thinkingMark = markTranscript({ ...preamble, order: toolMark }, { kind: 'thinking', index: 0 });

describe('按 Claude Code 事件顺序展示转录', () => {
  it('标记同一位置的工具与思考保持传输顺序，文本块不拼成一个段落', () => {
    const row = { ...preamble, text: 'I will ask.Answer.Conclusion.' };
    const order = readTranscriptOrder([...thinkingMark, { kind: 'text', at: 18 }], row);
    expect(order).toBeDefined();
    expect(transcriptBlocks({ ...row, order })).toEqual([
      { kind: 'text', text: 'I will ask.' },
      { kind: 'tool', tool },
      { kind: 'thinking', text: 'Checking the answer.' },
      { kind: 'text', text: 'Answer.' },
      { kind: 'text', text: 'Conclusion.' }
    ]);
  });

  it.each([
    [{ at: -1, kind: 'text' }],
    [{ at: 12, kind: 'text' }],
    [{ at: 0.25, kind: 'text' }],
    [{ at: 0, kind: 'thinking', index: 1 }],
    [{ at: 0, kind: 'tool', id: 'different' }],
    [
      { at: 5, kind: 'text' },
      { at: 4, kind: 'text' }
    ],
    [null],
    []
  ])('不存在有效顺序时按旧转录展示，保留全部内容', (...order) => {
    expect(readTranscriptOrder(order, preamble)).toBeUndefined();
    expect(transcriptBlocks(preamble)).toEqual([
      { kind: 'thinking', text: 'Checking the answer.' },
      { kind: 'tool', tool },
      { kind: 'text', text: 'I will ask.' }
    ]);
  });
});
