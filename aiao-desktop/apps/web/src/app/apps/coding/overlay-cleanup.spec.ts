import { expect, it } from 'vitest';
import { committedOverlayVersions } from './overlay-cleanup';

it('依据本地提交树确认 blob，删除还须远程已消失且上游已同步', async () => {
  const row = {
    path: 'note.txt',
    change: 'added' as const,
    version: 'v1',
    oid: 'b6fc4c620b67d95f953a5c1c1230aaab5db5a1b0',
    remoteMissing: true
  };
  const deleted = { ...row, path: 'gone.txt', change: 'deleted' as const, oid: null, version: 'v2' };
  const files = [{ path: row.path, bytes: new TextEncoder().encode('hello') }];
  expect(await committedOverlayVersions([row, deleted], { files, upstream: null }, 'r1')).toEqual([row]);
  expect(await committedOverlayVersions([row, deleted], { files, upstream: 'r1' }, 'r1')).toEqual([row, deleted]);
  expect(
    await committedOverlayVersions(
      [
        { ...row, remoteMissing: false },
        { ...row, oid: 'a'.repeat(40) }
      ],
      { files, upstream: 'r1' },
      'r1'
    )
  ).toEqual([{ ...row, remoteMissing: false }]);
  expect(
    await committedOverlayVersions([{ ...deleted, remoteMissing: false }], { files, upstream: 'r1' }, 'r1')
  ).toEqual([]);
  const activeDeletion = { ...deleted, remoteMissing: false };
  expect(
    await committedOverlayVersions([activeDeletion], { files, upstream: null, deletedPaths: [deleted.path] }, 'r1')
  ).toEqual([activeDeletion]);
  expect(
    await committedOverlayVersions(
      [deleted],
      { files: [{ path: deleted.path, bytes: files[0].bytes }], upstream: 'r1' },
      'r1'
    )
  ).toEqual([]);
});
