export interface CodingToolCall {
  readonly input?: string;
  readonly summary?: string;
  readonly id: string;
  readonly name: string;
  readonly status: 'toolRunning' | 'toolDone' | 'toolFailed' | 'toolInterrupted';
}

export type ActivityMark =
  | { readonly kind: 'text' }
  | { readonly kind: 'thinking'; readonly index: number }
  | { readonly kind: 'tool'; readonly id: string };

type PositionedMark = ActivityMark & { readonly at: number };

export interface CodingTranscript {
  readonly text: string;
  readonly thinking?: readonly string[];
  readonly tools?: readonly CodingToolCall[];
  readonly order?: readonly PositionedMark[];
}

type TranscriptBlock =
  | { readonly kind: 'text'; readonly text: string }
  | { readonly kind: 'thinking'; readonly text: string }
  | { readonly kind: 'tool'; readonly tool: CodingToolCall };

export function markTranscript(row: CodingTranscript, mark: ActivityMark): readonly PositionedMark[] {
  return [...(row.order ?? []), { ...mark, at: row.text.length }];
}

function readMark(value: unknown, row: CodingTranscript, after: number): PositionedMark | undefined {
  if (!value || typeof value !== 'object' || !('at' in value) || !('kind' in value)) return;
  const { at, kind } = value;
  if (typeof at !== 'number' || !Number.isInteger(at) || at < after || at > row.text.length) return;
  if (kind === 'text') return { kind, at };
  if (kind === 'tool' && 'id' in value && typeof value.id === 'string' && row.tools?.some(tool => tool.id === value.id))
    return { kind, at, id: value.id };
  if (kind === 'thinking' && 'index' in value && typeof value.index === 'number' && row.thinking?.[value.index])
    return { kind, at, index: value.index };
  return undefined;
}

export function readTranscriptOrder(value: unknown, row: CodingTranscript): readonly PositionedMark[] | undefined {
  if (!Array.isArray(value) || !value.length) return;
  const marks: PositionedMark[] = [];
  for (const raw of value) {
    const mark = readMark(raw, row, marks.at(-1)?.at ?? 0);
    if (!mark) return;
    marks.push(mark);
  }
  return marks;
}

export function transcriptBlocks({ text, order, thinking = [], tools = [] }: CodingTranscript): TranscriptBlock[] {
  const blocks: TranscriptBlock[] = [];
  if (!order) {
    blocks.push(...thinking.map(summary => ({ kind: 'thinking' as const, text: summary })));
    blocks.push(...tools.map(tool => ({ kind: 'tool' as const, tool })));
  }
  let at = 0;
  for (const mark of order ?? []) {
    if (mark.at > at) blocks.push({ kind: 'text', text: text.slice(at, mark.at) });
    at = mark.at;
    if (mark.kind === 'thinking' && thinking[mark.index]) blocks.push({ kind: 'thinking', text: thinking[mark.index] });
    if (mark.kind === 'tool') {
      const tool = tools.find(call => call.id === mark.id);
      if (tool) blocks.push({ kind: 'tool', tool });
    }
  }
  if (at < text.length) blocks.push({ kind: 'text', text: text.slice(at) });
  return blocks;
}
