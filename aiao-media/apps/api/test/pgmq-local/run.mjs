import { createClient } from '@supabase/supabase-js';
import assert from 'node:assert/strict';
import { fork } from 'node:child_process';
import { createHash, randomUUID } from 'node:crypto';
import { readFile, rm } from 'node:fs/promises';
import { createServer } from 'node:http';
import { setTimeout as delay } from 'node:timers/promises';
import pg from 'pg';
import { storageAcceptanceEnvironment } from '../../../../scripts/supabase/storage-acceptance-environment.mjs';

const environment = await storageAcceptanceEnvironment('http://127.0.0.1:4399');
const database = {
  host: '127.0.0.1',
  port: Number(environment.env.DB_PORT),
  database: 'postgres',
  user: 'supabase_admin',
  password: environment.env.POSTGRES_PASSWORD
};
const db = new pg.Pool({ ...database, max: 3 });
const client = key => createClient(environment.url, key, { auth: { persistSession: false, autoRefreshToken: false } });
const admin = client(environment.env.SERVICE_ROLE_KEY);
const anon = () => client(environment.env.ANON_KEY);
const jpg = await readFile(new URL('../../../../apps/web/public/image-examples/ceramic.jpg', import.meta.url));
const digest = createHash('sha256').update(jpg).digest('hex');
const calls = new Map();
const outputs = new Map();
let parallelActive = 0,
  parallelPeak = 0;
const workers = new Set();
const provider = createServer(async (request, response) => {
  const body = [];
  for await (const chunk of request) body.push(chunk);
  const prompt = Buffer.concat(body).toString();
  const key = request.headers['idempotency-key'];
  calls.set(key, (calls.get(key) ?? 0) + 1);
  if (prompt === 'permanent') return response.writeHead(422).end();
  if ((prompt === 'retry' && calls.get(key) === 1) || prompt === 'exhaust') return response.writeHead(503).end();
  if (!outputs.has(key)) {
    const duration =
      prompt === 'long' ? 180000
      : prompt === 'timeout' ? 2500
      : prompt === 'parallel' ? 1000
      : 0;
    outputs.set(key, delay(duration, jpg));
  }
  if (prompt === 'parallel') parallelPeak = Math.max(parallelPeak, ++parallelActive);
  const bytes = await outputs.get(key);
  if (prompt === 'parallel') parallelActive--;
  response.writeHead(200, { 'content-type': 'image/jpeg' }).end(bytes);
});
const resultKey = id => 'media-generation:' + id + ':1';
async function account() {
  const email = randomUUID() + '@example.test',
    password = randomUUID();
  const created = await admin.auth.admin.createUser({ email, password, email_confirm: true });
  assert.ifError(created.error);
  const user = anon();
  const signed = await user.auth.signInWithPassword({ email, password });
  assert.ifError(signed.error);
  return { user, id: created.data.user.id, session: signed.data.session };
}
async function rpc(user, name, args) {
  const result = await user.rpc(name, args);
  assert.ifError(result.error);
  return result.data;
}
const one = async (sql, args) => (await db.query(sql, args)).rows[0];
function runWorker({ checkpoint, maxReads = 3, visibility = 1, watchdog = 200000 } = {}) {
  const worker = fork(new URL('worker.mjs', import.meta.url), [], {
    env: { PATH: process.env.PATH },
    execArgv: [],
    stdio: ['ignore', 'inherit', 'inherit', 'ipc']
  });
  workers.add(worker);
  let result;
  let error;
  let interrupted = false;
  const done = new Promise((resolve, reject) => {
    worker.once('error', reject);
    worker.on('message', message => {
      if (message.error) error = new Error('队列消费者失败 ' + message.error);
      if (message.checkpoint === checkpoint && checkpoint) {
        interrupted = true;
        worker.kill('SIGKILL');
      }
      if (message.result) result = message.result;
    });
    worker.once('exit', (code, signal) => {
      workers.delete(worker);
      if (error) reject(error);
      else if (interrupted && signal === 'SIGKILL') resolve({ state: 'interrupted' });
      else if (code === 0 && result) resolve(result);
      else reject(new Error('消费者异常退出 ' + (signal ?? code)));
    });
  });
  worker.send({
    database,
    api: environment.url,
    key: environment.env.SERVICE_ROLE_KEY,
    provider: 'http://127.0.0.1:' + provider.address().port,
    visibility,
    maxReads,
    watchdog,
    checkpoint
  });
  return done;
}
async function reap() {
  await db.query('SELECT queue_trial.expire_results()');
  const pending = await db.query("SELECT id,owner_id FROM queue_trial.tasks WHERE state='removing'");
  for (const row of pending.rows) {
    const removed = await admin.storage.from('queue-results').remove([row.owner_id + '/' + row.id]);
    assert.ifError(removed.error);
    await db.query("UPDATE queue_trial.tasks SET state='deleted' WHERE id=$1", [row.id]);
  }
}
try {
  await environment.start();
  await db.query(await readFile(new URL('schema.sql', import.meta.url), 'utf8'));
  assert.ifError((await admin.storage.createBucket('queue-results', { public: false })).error);
  await new Promise(done => provider.listen(0, '127.0.0.1', done));
  const owner = await account(),
    other = await account();
  await db.query(
    'INSERT INTO public.media_credit_accounts(user_id,balance) VALUES($1,50) ON CONFLICT(user_id) DO UPDATE SET balance=50',
    [owner.id]
  );
  const create = (prompt, id = randomUUID()) =>
    rpc(owner.user, 'create_generation_task', { p_task: id, p_prompt: prompt });
  const status = (user, id) => rpc(user, 'queue_trial_status', { p_task: id });
  const reservation = async id =>
    (await one('SELECT state FROM public.media_credit_reservations WHERE task_id=$1', [id])).state;
  const depth = async () => Number((await one('SELECT count(*) FROM pgmq.q_media_generation_poc')).count);
  const denied = randomUUID();
  assert.ok((await other.user.rpc('create_generation_task', { p_task: denied, p_prompt: 'no credits' })).error);
  assert.equal(await one('SELECT id FROM queue_trial.tasks WHERE id=$1', [denied]), undefined);
  assert.equal(await one('SELECT task_id FROM public.media_credit_reservations WHERE task_id=$1', [denied]), undefined);
  assert.equal(await depth(), 0);
  await db.query(
    "CREATE FUNCTION queue_trial.fail_send() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'injected send failure'; END $$; CREATE TRIGGER trial_send BEFORE INSERT ON pgmq.q_media_generation_poc FOR EACH ROW EXECUTE FUNCTION queue_trial.fail_send()"
  );
  assert.ok((await owner.user.rpc('create_generation_task', { p_task: denied, p_prompt: 'rollback' })).error);
  await db.query('DROP TRIGGER trial_send ON pgmq.q_media_generation_poc');
  assert.equal(await one('SELECT id FROM queue_trial.tasks WHERE id=$1', [denied]), undefined);
  assert.equal(await one('SELECT task_id FROM public.media_credit_reservations WHERE task_id=$1', [denied]), undefined);
  assert.equal(await depth(), 0);
  const id = await create('recover');
  assert.equal(await create('recover', id), id);
  assert.deepEqual((await one('SELECT message FROM pgmq.q_media_generation_poc')).message, {
    taskId: id,
    taskRevision: 1,
    kind: 'image-generation'
  });
  assert.equal(await depth(), 1);
  assert.equal(await reservation(id), 'reserved');
  for (const checkpoint of ['after-read', 'after-provider', 'before-ack']) {
    assert.equal((await runWorker({ checkpoint })).state, 'interrupted');
    await delay(1150);
  }
  assert.equal((await runWorker()).state, 'duplicate');
  assert.equal(await depth(), 0);
  assert.equal(calls.get(resultKey(id)), 2);
  assert.equal(outputs.size, 1);
  assert.equal(await reservation(id), 'reserved');
  const reopened = anon();
  assert.ifError((await reopened.auth.setSession(owner.session)).error);
  assert.equal((await status(reopened, id)).sha256, digest);
  assert.equal(await status(other.user, id), null);
  const path = owner.id + '/' + id;
  assert.ok((await other.user.storage.from('queue-results').download(path)).error);
  const bytes = await reopened.storage.from('queue-results').download(path);
  assert.ifError(bytes.error);
  assert.deepEqual(Buffer.from(await bytes.data.arrayBuffer()), jpg);
  await Promise.all([1, 2].map(() => rpc(reopened, 'queue_trial_confirm', { p_task: id })));
  assert.equal(await reservation(id), 'charged');
  assert.equal((await one('SELECT count(*) FROM public.media_credit_ledger WHERE request_id=$1', [id])).count, '1');
  await rpc(reopened, 'queue_trial_delete', { p_task: id });
  await reap();
  assert.ok((await admin.storage.from('queue-results').download(path)).error);
  console.log('PASS 事务失败回滚和重复创建，三个硬退出位置，私有结果重开下载、单次确认结算和删除');
  for (const [prompt, code] of [
    ['permanent', 'provider_rejected'],
    ['exhaust', 'provider_retryable'],
    ['timeout', 'consumer_failure'],
    ['retry', null]
  ]) {
    const job = await create(prompt);
    let step = await runWorker({ maxReads: 2, watchdog: prompt === 'timeout' ? 250 : 200000 });
    if (prompt !== 'permanent') {
      assert.equal(step.state, 'retried');
      await delay(1100);
      step = await runWorker({ maxReads: 2, watchdog: prompt === 'timeout' ? 250 : 200000 });
    }
    assert.equal(step.state, code ? 'archived' : 'processed');
    const view = await status(owner.user, job);
    if (code) {
      assert.equal(view.error, code);
      assert.equal(await reservation(job), 'released');
    } else {
      assert.equal(view.error, null);
      await db.query("UPDATE queue_trial.tasks SET expires_at=now()-interval '1 second' WHERE id=$1", [job]);
      assert.equal(await status(owner.user, job), null);
      assert.ok((await owner.user.rpc('queue_trial_confirm', { p_task: job })).error);
      await reap();
      assert.equal(await reservation(job), 'released');
      assert.ok((await admin.storage.from('queue-results').download(owner.id + '/' + job)).error);
    }
  }
  const jobs = await Promise.all([create('parallel'), create('parallel')]);
  assert.deepEqual(
    (await Promise.all([runWorker(), runWorker()])).map(s => s.state),
    ['processed', 'processed']
  );
  const finished = await db.query('SELECT finished_at FROM queue_trial.tasks WHERE id=ANY($1::uuid[])', [jobs]);
  assert.ok(finished.rows.every(row => row.finished_at));
  assert.equal(parallelPeak, 2);
  console.log('PASS 可重试错误、永久错误、超时死信、释放预留、过期回收及并发消费');
  const long = await create('long');
  const started = Date.now();
  const running = runWorker({ visibility: 4 });
  await delay(8000);
  assert.equal((await runWorker()).state, 'idle');
  await db.query("SELECT pgmq.send('media_generation_poc',$1::jsonb)", [
    { taskId: long, taskRevision: 1, kind: 'image-generation' }
  ]);
  assert.equal((await runWorker()).state, 'busy');
  const metrics = await one("SELECT * FROM pgmq.metrics('media_generation_poc')");
  assert.equal(Number(metrics.queue_length), 2);
  const completed = await running;
  assert.equal(completed.state, 'processed');
  assert.ok(completed.renewals > 30);
  assert.ok(Date.now() - started >= 180000);
  assert.equal(calls.get(resultKey(long)), 1);
  assert.equal((await runWorker()).state, 'duplicate');
  assert.equal(await depth(), 0);
  const counts = await one('SELECT count(*) AS dead_letters FROM pgmq.a_media_generation_poc');
  assert.equal(Number(counts.dead_letters), 3);
  console.log(
    JSON.stringify({
      nodeWallMs: Date.now() - started,
      renewals: completed.renewals,
      backlog: 0,
      deadLetters: Number(counts.dead_letters),
      concurrentJobs: jobs.length,
      crashBoundaries: 3
    })
  );
} finally {
  for (const child of workers) child.kill('SIGKILL');
  provider.closeAllConnections();
  if (provider.listening) await new Promise(done => provider.close(done));
  await db.end();
  await environment.close();
  await rm(environment.directory, { recursive: true, force: true });
}
