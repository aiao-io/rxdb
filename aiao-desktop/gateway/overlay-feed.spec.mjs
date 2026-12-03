import assert from 'node:assert/strict';
import { test } from 'node:test';
import { overlayFeed } from './overlay-feed.mjs';

test('回执只推进已送达的版本，掉线和未知游标返回完整快照，仓库不匹配时不发布行', async () => {
  const identity = { origin: 'https://github.com/fixture/demo', branch: 'main', baseCommit: 'a'.repeat(40) };
  let rows = [
    { path: 'a.txt', version: 'v1' },
    { path: 'b.txt', version: 'v2' }
  ];
  const read = () => ({ identity, rows });
  const feed = overlayFeed(read);
  const first = await feed.pull(identity);
  assert.equal(first.full, true);
  assert.deepEqual(first.rows, rows);
  assert.deepEqual(first.removed, []);
  assert.equal(feed.ack('unknown'), false);
  assert.equal(feed.ack(first.cursor), true);
  rows = [rows[1], { path: 'c.txt', version: 'v3' }];
  const delta = await feed.pull(identity, first.cursor);
  assert.equal(delta.full, false);
  assert.deepEqual(delta.rows, [rows[1]]);
  assert.deepEqual(delta.removed, ['a.txt']);
  assert.equal(feed.ack(delta.cursor), true);
  assert.equal(feed.ack(delta.cursor), true);
  const quiet = await feed.pull(identity, delta.cursor);
  assert.deepEqual(quiet.rows, []);
  assert.deepEqual(quiet.removed, []);
  assert.equal((await overlayFeed(read).pull(identity, delta.cursor)).full, true);
  assert.equal(await feed.pull({ ...identity, branch: 'other' }), null);
});
