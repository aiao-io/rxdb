import { createClient } from '@supabase/supabase-js';
import { createHash } from 'node:crypto';
import { once } from 'node:events';
import pg from 'pg';
import { PgmqGenerationConsumer, PgmqProviderFailure } from '../../src/pgmq-consumer.ts';

async function consume(input) {
  const { database, api, provider, key, visibility, maxReads, checkpoint } = input;
  if (database.host !== '127.0.0.1' || [api, provider].some(url => new URL(url).hostname !== '127.0.0.1'))
    throw new Error('队列演练需要本机回环服务');
  const db = new pg.Client(database);
  await db.connect();
  const storage = createClient(api, key, { auth: { persistSession: false } }).storage.from('queue-results');
  let delivery;
  let task;
  let heartbeat;
  let renewal = Promise.resolve();
  let leaseError;
  let renewals = 0;
  const query = (sql, args) => db.query(sql, args);
  const first = async (sql, args) => (await query(sql, args)).rows[0];
  const point = async name => {
    if (checkpoint === name) {
      process.send({ checkpoint: name });
      await once(process, 'disconnect');
      throw new Error('队列演练父进程已断开');
    }
  };
  const path = () => task.owner_id + '/' + task.id;
  const digest = bytes => createHash('sha256').update(bytes).digest('hex');
  const queue = {
    async read(name, seconds, quantity) {
      delivery = await first('SELECT * FROM pgmq.read($1,$2,$3)', [name, seconds, quantity]);
      return delivery ? [{ msgId: delivery.msg_id, readCount: delivery.read_ct, message: delivery.message }] : [];
    },
    async delete(name, id) {
      await point('before-ack');
      await query('SELECT pgmq.delete($1,$2::bigint)', [name, id]);
    },
    async archive(name, id) {
      await query('BEGIN');
      try {
        if (task) {
          const change = await query(
            "UPDATE queue_trial.tasks SET state='failed',finished_at=now() WHERE id=$1 AND state='queued' RETURNING id",
            [task.id]
          );
          if (change.rowCount) await query('SELECT public.media_settle_credits($1,false)', [task.id]);
        }
        await query('SELECT pgmq.archive($1,$2::bigint)', [name, id]);
        await query('COMMIT');
      } catch (error) {
        await query('ROLLBACK');
        throw error;
      }
    }
  };
  const store = {
    async acquireTaskLease(message, leaseKey) {
      if (!(await first('SELECT pg_try_advisory_lock(hashtextextended($1,110)) AS acquired', [leaseKey])).acquired)
        return 'busy';
      task = await first("SELECT * FROM queue_trial.tasks WHERE id=$1 AND revision=$2 AND state='queued'", [
        message.taskId,
        message.taskRevision
      ]);
      if (!task) return false;
      heartbeat = setInterval(
        () => {
          renewal = renewal
            .then(async () => {
              const renewed = await first('SELECT * FROM pgmq.set_vt($1,$2::bigint,$3::integer)', [
                'media_generation_poc',
                delivery.msg_id,
                visibility
              ]);
              if (!renewed) throw new Error('队列租约已失效');
              renewals++;
            })
            .catch(error => {
              leaseError = error;
            });
        },
        Math.max(250, visibility * 400)
      );
      await point('after-read');
      return true;
    },
    async releaseTaskLease() {
      // 每次消费持有独立数据库连接，连接关闭时 PostgreSQL 自动释放锁。
      clearInterval(heartbeat);
    },
    async findResult() {
      const found = await storage.exists(path());
      if (found.error && Number(found.error.statusCode ?? found.error.status) !== 404) throw found.error;
      if (!found.data) return null;
      const object = await storage.download(path());
      if (object.error) throw object.error;
      return new Uint8Array(await object.data.arrayBuffer());
    },
    async writeResult(_key, bytes) {
      if (leaseError) throw leaseError;
      const result = await storage.upload(path(), bytes, { contentType: 'image/jpeg', upsert: false });
      if (result.error) {
        const saved = await this.findResult();
        if (!saved || digest(saved) !== digest(bytes)) throw result.error;
      }
      task.result_sha = digest(bytes);
      return result.error ? 'existing' : 'created';
    },
    async advanceTask(message) {
      const result = await query(
        "UPDATE queue_trial.tasks SET state='received',error_code=NULL,result_sha=$3,finished_at=now() WHERE id=$1 AND revision=$2 AND state='queued'",
        [message.taskId, message.taskRevision, task.result_sha]
      );
      return result.rowCount === 1;
    },
    async recordFailure(message, errorCode) {
      await query("UPDATE queue_trial.tasks SET failures=failures+1,error_code=$2 WHERE id=$1 AND state='queued'", [
        message.taskId,
        errorCode
      ]);
    }
  };
  try {
    const consumer = new PgmqGenerationConsumer({
      queue,
      store,
      visibilityTimeoutSeconds: visibility,
      maxReadCount: maxReads,
      provider: {
        async generate(_message, idempotencyKey) {
          const response = await fetch(provider, {
            method: 'POST',
            headers: { 'idempotency-key': idempotencyKey },
            body: task.prompt,
            signal: AbortSignal.timeout(input.watchdog)
          });
          if (!response.ok)
            throw new PgmqProviderFailure(response.status >= 500 ? 'provider_retryable' : 'provider_rejected');
          const bytes = new Uint8Array(await response.arrayBuffer());
          await point('after-provider');
          return bytes;
        }
      }
    });
    const result = await consumer.runOnce();
    return { ...result, renewals };
  } finally {
    clearInterval(heartbeat);
    await renewal;
    await db.end();
  }
}

process.once('message', async input => {
  try {
    process.send({ result: await consume(input) });
  } catch (error) {
    process.send({ error: error.code ?? error.name });
    process.exitCode = 1;
  } finally {
    process.disconnect();
  }
});
