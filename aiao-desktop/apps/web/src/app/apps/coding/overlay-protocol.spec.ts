import { describe, expect, it } from 'vitest';
import { overlayChanges } from './overlay-protocol';

const identity = { origin: 'https://github.com/example/fixture', branch: 'main', baseCommit: 'a'.repeat(40) };
const cursor = '44444444-4444-4444-8444-444444444444';
const row = {
  path: 'src/note.txt',
  change: 'added',
  oid: 'b'.repeat(40),
  version: cursor,
  capturedAt: 42,
  size: 9,
  baseCommit: identity.baseCommit
};
const frame = { identity, cursor, rows: [row], removed: [], full: true };

describe('工作树同步元数据边界', () => {
  it('复制固定字段，网关附带的载荷不会写入元数据', () => {
    expect(overlayChanges({ ...frame, rows: [{ ...row, data: 'private contents' }] }, identity).rows).toEqual([row]);
    const deletion = { ...row, change: 'deleted', size: 0, oid: null };
    expect(overlayChanges({ ...frame, rows: [deletion] }, identity).rows).toEqual([deletion]);
  });
  it.each([
    { identity: { ...identity, branch: 'another' } },
    { cursor: null },
    { removed: [row.path] },
    { rows: [{ ...row, path: '../x' }] },
    { rows: [{ ...row, size: -1 }] },
    { rows: [{ ...row, oid: null }] },
    { rows: [{ ...row, baseCommit: 'c'.repeat(40) }] },
    { rows: [{ ...row, change: 'deleted' }] },
    { rows: [row, row] },
    { rows: [false] }
  ])('拒绝破损快照 %j', patch => {
    expect(() => overlayChanges({ ...frame, ...patch }, identity)).toThrow();
  });
});
