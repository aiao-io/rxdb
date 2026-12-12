import { describe, expect, it, vi } from 'vitest';
import { readOverlayContent } from './overlay-content';

const version = 'fcfc6b02-7bee-4875-a6b3-304e6fc05b98';
const row = { path: 'note.txt', version, size: 5, oid: 'b6fc4c620b67d95f953a5c1c1230aaab5db5a1b0' };
const response = { kind: 'overlay_content', path: row.path, version, offset: 0, data: 'aGVsbG8=' };
describe('桌面读取指定版本的工作树字节', () => {
  it('从分段载荷取得远程字节，按 Git blob 规则复算哈希', async () => {
    const load = vi.fn().mockResolvedValueOnce({ ...response, data: 'aGk=' });
    await expect(readOverlayContent(row, load)).rejects.toThrow();
    await expect(readOverlayContent(row, async () => response)).resolves.toEqual(new TextEncoder().encode('hello'));
  });
  it.each([{ version: 'stale' }, { offset: 2 }, { path: 'other' }, { data: 'd29ybGQ=' }, { data: '?' }])(
    '拒绝版本、位置或哈希不匹配 %j',
    async change => {
      await expect(readOverlayContent(row, async () => ({ ...response, ...change }))).rejects.toThrow();
    }
  );
});
