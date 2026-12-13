import assert from 'node:assert/strict';
import { once } from 'node:events';
import { firstValueFrom } from 'rxjs';
import {
  BackendAiaoRxLifecycle,
  MediaSyncRecord,
  openBackendAiaoRx,
  openBackendConfigAiaoRx
} from '../../api/dist-node/backend-rx.mjs';

const [input] = await once(process, 'message');
assert.equal(input.options.supabaseUrl, 'http://127.0.0.1:55321');
const request = globalThis.fetch;
let beforeMutation;
globalThis.fetch = async (resource, init) => {
  const url = new URL(resource instanceof Request ? resource.url : resource);
  if (beforeMutation && url.pathname === '/rest/v1/rpc/rxdb_mutations') {
    if (input.committed) {
      const response = await request(resource, init);
      assert.ok(response.ok, '服务端必须已提交');
      await response.arrayBuffer();
    }
    process.send({ stage: 'pending', cursor: beforeMutation });
    await once(process, 'disconnect');
    throw new Error('验收进程在中断前断开');
  }
  return request(resource, init);
};

async function checkpoint(stage) {
  const resume = once(process, 'message');
  process.send({ stage });
  await resume;
}

const options = { ...input.options, entities: [MediaSyncRecord] };
const session = await openBackendAiaoRx(options);
const lifecycle = new BackendAiaoRxLifecycle(session);
try {
  const repo = session.db.entityManager.getRepository(MediaSyncRecord);
  const read = async () =>
    (
      await firstValueFrom(
        repo.findAll({
          where: { combinator: 'and', rules: [{ field: 'id', operator: '=', value: input.record.id }] }
        })
      )
    )[0];
  const status = () => session.db.syncManager.getRepositorySyncStatus('public', 'MediaSyncRecord');
  if (input.phase === 'interrupt') {
    await assert.rejects(openBackendAiaoRx(options), /database is locked/);
    await lifecycle.start();
    const row = await read();
    for (const [key, value] of Object.entries(input.record)) assert.deepEqual(row[key], value, key);
    const payload = JSON.parse(row.payload);
    payload.state.document.content = [{ type: 'paragraph', content: [{ type: 'text', text: input.text }] }];
    await repo.update(row, {
      payload: JSON.stringify(payload),
      baseRevision: row.revision,
      revision: row.revision + 1
    });
    const state = await status();
    assert.ok(state.lastPullRemoteChangeId > 0);
    assert.equal(state.pushableCount, 1);
    beforeMutation = state.lastPullRemoteChangeId;
    await lifecycle.syncNow();
    throw new Error('未命中待推 RPC');
  }
  const directoryRequest = () =>
    session.supabase.functions.invoke('admin-api', {
      body: { method: 'GET', path: 'users?search=' + encodeURIComponent(input.email) }
    });
  const unprivileged = await directoryRequest();
  assert.equal(unprivileged.error?.context.status, 403);
  const restored = await status();
  assert.equal(restored.lastPullRemoteChangeId, input.cursor);
  assert.equal(restored.pushableCount, 1);
  assert.equal(JSON.parse((await read()).payload).state.document.content[0].content[0].text, input.text);
  await checkpoint('restored');
  await assert.rejects(lifecycle.start(), /workspace access denied/);
  assert.equal(lifecycle.state, 'paused');
  assert.equal((await read()).revision, input.record.revision + 1);
  await assert.rejects(lifecycle.syncNow(), /paused/);
  await checkpoint('paused');
  const resumed = await lifecycle.resume();
  if (!input.committed) assert.equal(resumed.sync.pushResult.pushed, 1);
  const repeat = await lifecycle.syncNow();
  assert.equal(repeat.sync.pushResult.pushed, 0);
  assert.equal((await status()).pushableCount, 0);
  const directory = await directoryRequest();
  assert.ifError(directory.error);
  assert.deepEqual(
    directory.data.users.map(user => user.id),
    [input.options.auth.userId]
  );
  const config = await openBackendConfigAiaoRx({ ...input.options, dbName: 'media-backend-config' });
  const configNode = new BackendAiaoRxLifecycle(config);
  try {
    await configNode.start();
    assert.equal(configNode.state, 'online');
  } finally {
    await configNode.close();
  }
} finally {
  await lifecycle.close();
  process.disconnect();
}
