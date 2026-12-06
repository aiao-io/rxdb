import assert from 'node:assert/strict';
import test from 'node:test';
import { PgmqGenerationConsumer, type PgmqGenerationQueue, type PgmqGenerationQueueMessage } from './pgmq-consumer.ts';
import { generationLeaseKey, type PgmqGenerationIdempotencyStore } from './pgmq-idempotency.ts';
import type { PgmqGenerationMessage } from './pgmq-message.ts';

const message: PgmqGenerationMessage = {
  taskId: '10000000-0000-4000-8000-000000000001',
  taskRevision: 3,
  kind: 'image-generation'
};

function fixture() {
  const rows: PgmqGenerationQueueMessage[] = [{ msgId: '1', readCount: 1, message }];
  const deleted: string[] = [];
  const archived: string[] = [];
  const failures: string[] = [];
  const reads: Array<{ queue: string; visibilityTimeoutSeconds: number; limit: number }> = [];
  const advanced: string[] = [];
  const released: string[] = [];
  const leaseEvents: string[] = [];
  const results = new Map<string, string>();
  const leases = new Set<string>();
  const completed = new Set<string>();
  let failDelete = false;
  const queue: PgmqGenerationQueue = {
    read: async (queueName, visibilityTimeoutSeconds, limit) => {
      reads.push({ queue: queueName, visibilityTimeoutSeconds, limit });
      return rows.splice(0, limit);
    },
    delete: async (_queue, id) => {
      if (failDelete) throw new Error('ack interrupted');
      deleted.push(id);
    },
    archive: async (_queue, id) => {
      archived.push(id);
    }
  };
  const store: PgmqGenerationIdempotencyStore<string> = {
    acquireTaskLease: async (_message, key) => {
      const occupied = leases.has(key);
      leaseEvents.push(`acquire:${key}:${occupied}`);
      if (completed.has(key)) return false;
      if (occupied) return 'busy';
      leases.add(key);
      return true;
    },
    releaseTaskLease: async (_message, key) => {
      leases.delete(key);
      released.push(key);
      leaseEvents.push(`release:${key}`);
    },
    findResult: async key => results.get(key) ?? null,
    writeResult: async (key, result) => {
      const state = results.has(key) ? 'existing' : 'created';
      results.set(key, result);
      return state;
    },
    advanceTask: async (message, resultKey) => {
      completed.add(generationLeaseKey(message));
      advanced.push(resultKey);
      return true;
    },
    recordFailure: async (_message, code) => {
      failures.push(code);
    }
  };
  return {
    queue,
    store,
    rows,
    deleted,
    archived,
    failures,
    reads,
    advanced,
    released,
    leaseEvents,
    results,
    setFailDelete: (value: boolean) => {
      failDelete = value;
    }
  };
}

test('consumer reads minimal message, writes an idempotent result and acknowledges it', async () => {
  const state = fixture();
  const consumer = new PgmqGenerationConsumer({
    queue: state.queue,
    store: state.store,
    provider: { generate: async () => 'result-1' }
  });
  assert.deepEqual(await consumer.runOnce(), {
    state: 'processed',
    messageId: '1',
    resultKey: 'media-generation:10000000-0000-4000-8000-000000000001:3'
  });
  assert.deepEqual(state.deleted, ['1']);
  assert.deepEqual(state.archived, []);
  assert.equal(state.results.size, 1);
});

test('a message read again during an active lease remains eligible for crash recovery', async () => {
  const state = fixture();
  const worker = new PgmqGenerationConsumer({
    queue: state.queue,
    store: { ...state.store, acquireTaskLease: async () => 'busy' as const },
    provider: { generate: async () => assert.fail('occupied lease') }
  });
  assert.equal((await worker.runOnce()).state, 'busy');
  assert.deepEqual(state.deleted, []);
  assert.deepEqual(state.archived, []);
});

test('losing the revision CAS retains the delivery and never acknowledges or charges it', async () => {
  const state = fixture();
  const worker = new PgmqGenerationConsumer({
    queue: state.queue,
    store: { ...state.store, advanceTask: async () => false },
    provider: { generate: async () => 'same-idempotent-result' }
  });
  assert.equal((await worker.runOnce()).state, 'retried');
  assert.deepEqual(state.deleted, []);
});

test('provider success before ack can be replayed from the unique result', async () => {
  const state = fixture();
  let providerCalls = 0;
  const consumer = new PgmqGenerationConsumer({
    queue: state.queue,
    store: state.store,
    provider: { generate: async () => `result-${++providerCalls}` }
  });
  await consumer.runOnce();
  state.rows.push({ msgId: '2', readCount: 2, message });
  assert.deepEqual(await consumer.runOnce(), {
    state: 'duplicate',
    messageId: '2'
  });
  assert.equal(providerCalls, 1);
});

test('consumer passes the visibility timeout and task revision through the CAS boundary', async () => {
  const state = fixture();
  const consumer = new PgmqGenerationConsumer({
    queue: state.queue,
    store: state.store,
    provider: { generate: async () => 'result-1' },
    queueName: 'media_generation_poc',
    visibilityTimeoutSeconds: 17,
    maxReadCount: 3
  });
  await consumer.runOnce();
  assert.deepEqual(state.reads, [{ queue: 'media_generation_poc', visibilityTimeoutSeconds: 17, limit: 1 }]);
  assert.deepEqual(state.advanced, ['media-generation:10000000-0000-4000-8000-000000000001:3']);
});

test('provider success followed by an ack interruption is recovered without a second provider call or credit settlement', async () => {
  const state = fixture();
  state.setFailDelete(true);
  let providerCalls = 0;
  const consumer = new PgmqGenerationConsumer({
    queue: state.queue,
    store: state.store,
    provider: { generate: async () => `result-${++providerCalls}` }
  });
  assert.deepEqual(await consumer.runOnce(), { state: 'retried', messageId: '1', errorCode: 'ack_interrupted' });
  state.setFailDelete(false);
  state.rows.push({ msgId: '2', readCount: 2, message });
  assert.deepEqual(await consumer.runOnce(), { state: 'duplicate', messageId: '2' });
  assert.equal(providerCalls, 1);
  assert.deepEqual(state.deleted, ['2']);
});

test('transient provider failures release the lease and retry the same task', async () => {
  const state = fixture();
  let providerCalls = 0;
  const consumer = new PgmqGenerationConsumer({
    queue: state.queue,
    store: state.store,
    provider: {
      generate: async () => {
        providerCalls += 1;
        if (providerCalls === 1) throw new Error('temporary provider failure');
        return 'result-after-retry';
      }
    },
    maxReadCount: 2
  });

  assert.deepEqual(await consumer.runOnce(), {
    state: 'retried',
    messageId: '1',
    errorCode: 'consumer_failure'
  });
  assert.deepEqual(state.released, ['10000000-0000-4000-8000-000000000001:3']);
  assert.deepEqual(state.leaseEvents, [
    'acquire:10000000-0000-4000-8000-000000000001:3:false',
    'release:10000000-0000-4000-8000-000000000001:3'
  ]);
  state.rows.push({ msgId: '2', readCount: 2, message });
  assert.deepEqual(await consumer.runOnce(), {
    state: 'processed',
    messageId: '2',
    resultKey: 'media-generation:10000000-0000-4000-8000-000000000001:3'
  });
  assert.equal(providerCalls, 2);
  assert.equal(state.results.get('media-generation:10000000-0000-4000-8000-000000000001:3'), 'result-after-retry');
});

test('failed messages retry until the configured read count and then enter the archive path', async () => {
  const state = fixture();
  const consumer = new PgmqGenerationConsumer({
    queue: state.queue,
    store: {
      ...state.store,
      writeResult: async () => {
        throw new Error('provider unavailable');
      }
    },
    provider: { generate: async () => 'never-used' },
    maxReadCount: 2
  });
  assert.deepEqual(await consumer.runOnce(), { state: 'retried', messageId: '1', errorCode: 'consumer_failure' });
  state.rows.push({ msgId: '2', readCount: 2, message });
  const restarted = new PgmqGenerationConsumer({
    queue: state.queue,
    store: {
      ...state.store,
      acquireTaskLease: async () => true,
      writeResult: async () => {
        throw new Error('provider unavailable');
      }
    },
    provider: { generate: async () => 'never-used' },
    maxReadCount: 2
  });
  assert.deepEqual(await restarted.runOnce(), { state: 'archived', messageId: '2', errorCode: 'consumer_failure' });
  assert.deepEqual(state.archived, ['2']);
});

test('invalid messages are archived and never reach the provider', async () => {
  const state = fixture();
  state.rows[0].message = { ...message, prompt: 'must not be queued' };
  let providerCalls = 0;
  const consumer = new PgmqGenerationConsumer({
    queue: state.queue,
    store: state.store,
    provider: { generate: async () => `result-${++providerCalls}` }
  });
  assert.deepEqual(await consumer.runOnce(), { state: 'archived', messageId: '1', errorCode: 'invalid_message' });
  assert.deepEqual(state.archived, ['1']);
  assert.equal(providerCalls, 0);
});
