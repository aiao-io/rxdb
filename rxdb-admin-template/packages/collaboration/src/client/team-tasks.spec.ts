import { getEntityMetadata, type EntityType, type RxDB } from '@aiao/rxdb';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { firstValueFrom } from 'rxjs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { commitBatchLimit, uuidv7 } from '../commit.js';
import { taskCommit } from '../commit.testing.js';
import { CollaborationError, type Identity, type Records, type SchemaManifest } from '../model.js';
import { assetSchema } from '../schema.testing.js';
import { MemoryWorkspace } from '../server/memory.testing.js';
import { importOrder } from './import-anonymous.js';
import { TaskLedger, uploadCommand, type Context } from './task-ledger.js';
import { openTeamDatabase, type TeamWorkingTree } from './team-database.js';
import { assetEntities, manifestOf, planningEntities } from './team-entities.testing.js';
import { grantsSession, pgliteTeamFactory, teamIdentity } from './team-fixture.testing.js';
import { memoryCommand, memoryDownload } from './team-server.testing.js';
import { TeamTasks, type ExchangeDownload, type RemoteTask } from './team-tasks.js';
import { exchangeRecordOf, memoryStorage, MemoryTeamDatabase } from './team.testing.js';

/**
 * 团队任务在真实平台 working-tree 上的本机动作（Node + PGlite 内存库 + history + working-tree），服务端是内存实现
 * （与 PostgreSQL 实现同一个引擎与校验：父链、作者、指纹与前像）。PGlite 与浏览器里 sqlite-wasm 的落库形态不同，
 * 这里的结论只证明协议与提交身份；取值形态以 e2e（真实浏览器 + sqlite-wasm）为准。
 */
const admin: Identity = { id: crypto.randomUUID(), email: 'admin@example.test', verified: true };
const opened: TeamTasks[] = [];
afterEach(async () => {
  for (const tasks of opened.splice(0)) await tasks.logout();
});

async function workspace(schema: SchemaManifest = assetSchema, appId = 'assets') {
  const space = MemoryWorkspace.create(
    { teamId: 'team', appId, name: 'Team', bootstrapKey: 'seed', admin, schema },
    { now: Date.now(), id: () => crypto.randomUUID() }
  );
  const act = memoryCommand(space);
  await act(admin, { type: 'policy', stages: [], expectedVersion: 1 });
  return { space, act, download: memoryDownload(space) };
}
/** 一台设备：自己的账本与团队库（PGlite 内存库），以 admin 登录。 */
async function device(entities: readonly EntityType[] = assetEntities, storage = memoryStorage(), directory?: string) {
  const factory = pgliteTeamFactory(entities, directory);
  const tasks = new TeamTasks(new TaskLedger(storage), scope =>
    openTeamDatabase(factory, scope, teamIdentity(scope), grantsSession(scope).session)
  );
  opened.push(tasks);
  await tasks.login(admin.id);
  return tasks;
}
const contextOf = (taskId: string, appId = 'assets'): Context => ({ userId: admin.id, teamId: 'team', appId, taskId });
const rxdbOf = (tasks: TeamTasks): RxDB => tasks.database!.rxdb;
const typeOf = (rxdb: RxDB, entity: string) =>
  rxdb.config.entities.find(type => getEntityMetadata(type).name === entity)!;
/** 在当前分支上经 RxDB 新建一条记录（与实体列表的保存同一条写路径）。 */
async function create(tasks: TeamTasks, entity: string, fields: Record<string, unknown>) {
  const rxdb = rxdbOf(tasks);
  const instance = rxdb.entityManager.instantiate(typeOf(rxdb, entity), fields as never);
  await rxdb.entityManager.save(instance);
  return String((instance as unknown as { id: string }).id);
}
/** 当前分支上一个实体的全部记录，只取给定字段。 */
async function rows(tasks: TeamTasks, entity: string, fields: readonly string[]) {
  const rxdb = rxdbOf(tasks);
  const found = await firstValueFrom(
    rxdb.entityManager.getRepository(typeOf(rxdb, entity)).findAll({ where: { combinator: 'and', rules: [] } })
  );
  return found
    .map(row => row as unknown as Record<string, unknown>)
    .map(row => Object.fromEntries(['id', ...fields].map(field => [field, row[field]])))
    .sort((a, b) => String(a['id']).localeCompare(String(b['id'])));
}
/** 改一条记录的字段并保存。 */
async function update(tasks: TeamTasks, entity: string, id: string, fields: Record<string, unknown>) {
  const rxdb = rxdbOf(tasks);
  const found = await firstValueFrom(rxdb.entityManager.getRepository(typeOf(rxdb, entity)).get(id as never));
  Object.assign(found as object, fields);
  await rxdb.entityManager.save(found);
}
/** 把本机已提交的改动上传到内存服务端（与控制器的同步同一个顺序：取待上传、发上传、确认）。 */
async function upload(tasks: TeamTasks, context: Context, act: ReturnType<typeof memoryCommand>) {
  const next = await tasks.nextUpload(context);
  if (!next) return undefined;
  const result = await act(admin, {
    type: 'upload',
    register: null,
    taskId: context.taskId,
    operationId: next.upload.operationId,
    expectedHead: next.upload.expectedHead,
    commits: next.commits
  });
  await tasks.acknowledge(context, next.upload.operationId, String(result['head']), tasks.epoch);
  return { next, result };
}
async function sync(tasks: TeamTasks, context: Context, act: ReturnType<typeof memoryCommand>, message: string) {
  await tasks.commit(context, message);
  return upload(tasks, context, act);
}
/** 服务端合并一个任务（免审批策略：生成候选即可合并），返回合并提交。 */
async function merge(space: MemoryWorkspace, act: ReturnType<typeof memoryCommand>, taskId: string) {
  const prId = `${taskId}-pr`;
  await act(admin, { type: 'pr', id: prId, taskId, title: taskId, description: '', target: 'shared' });
  await act(admin, { type: 'pr_state', prId, status: 'review', expectedRevision: 0 });
  const candidate = await act(admin, { type: 'candidate', prId, expectedRevision: 1, resolutions: [] });
  const merged = await act(admin, {
    type: 'merge',
    prId,
    candidateId: candidate['candidateId'],
    expectedSource: space.state.tasks[taskId].head,
    expectedTarget: space.state.head
  });
  return String(merged['head']);
}
/** 服务端新建一个从当前共享头起步的任务，返回打开它要用的任务行。 */
async function task(space: MemoryWorkspace, act: ReturnType<typeof memoryCommand>, id: string) {
  await act(admin, { type: 'task', id, name: id, expectedHead: space.state.head });
  return space.state.tasks[id];
}

// 每个用例都要起 PGlite（WASM）：全量并行跑时冷启动会超过默认的 5 秒
vi.setConfig({ testTimeout: 30000 });
describe('打开分支：镜像共享分支、从共同起点建任务分支、导入任务的已有提交', () => {
  it('第二台设备打开同一任务：提交 ID、父链与作者与服务端一致，工作树干净，不记成拉取者的新提交（AC#1）', async () => {
    const { space, act, download } = await workspace();
    const remote = await task(space, act, 't');
    const first = await device();
    const context = contextOf('t');
    const opened = await first.prepare(context, remote, download);
    expect(opened).toMatchObject({ localHead: space.state.root, remoteHead: space.state.root, saved: 0, unpushed: 0 });
    const category = await create(first, 'AssetCategory', { name: '电脑' });
    expect((await first.view(context)).saved).toBe(1);
    const sent = await sync(first, context, act, '采购电脑');
    expect(sent?.result['head']).toBe(sent?.next.upload.head);
    const head = space.state.tasks['t'].head;
    expect(space.store.record(head)).toMatchObject({
      authorId: admin.id,
      parentIds: [space.state.root],
      kind: 'normal'
    });

    const second = await device();
    const pulled = await second.prepare(context, space.state.tasks['t'], download);
    expect(pulled).toMatchObject({ localHead: head, remoteHead: head, saved: 0, unpushed: 0 });
    expect(pulled.commits).toEqual([
      { id: head, parentId: space.state.root, authorId: admin.id, message: '采购电脑', synced: true }
    ]);
    expect(await rows(second, 'AssetCategory', ['name'])).toEqual([{ id: category, name: '电脑' }]);

    await update(second, 'AssetCategory', category, { name: '笔记本' });
    const continued = await sync(second, context, act, '采购电脑');
    expect(space.store.record(String(continued?.result['head']))).toMatchObject({
      parentIds: [head],
      authorId: admin.id
    });
  });

  it('下发的共享分支导入之后，任务分支起点的业务数据与服务端的共享记录一致', async () => {
    const { space, act, download } = await workspace();
    const first = await device();
    await first.prepare(contextOf('t'), await task(space, act, 't'), download);
    const category = await create(first, 'AssetCategory', { name: '电脑' });
    await create(first, 'Asset', { name: '工作站', categoryId: category, purchasePrice: 120 });
    await sync(first, contextOf('t'), act, '采购');
    await merge(space, act, 't');
    const shared = (await space.records(admin)).records;

    const other = await device();
    const view = await other.prepare(contextOf('u'), await task(space, act, 'u'), download);
    expect(view.localHead).toBe(space.state.head);
    const local = [
      ...(await rows(other, 'AssetCategory', ['name'])),
      ...(await rows(other, 'Asset', ['name', 'categoryId', 'purchasePrice']))
    ];
    const remote = Object.entries(shared).map(([id, row]) => ({
      id,
      ...Object.fromEntries(
        Object.entries(row.fields).filter(([field]) => ['name', 'categoryId', 'purchasePrice'].includes(field))
      )
    }));
    const byId = (a: Record<string, unknown>, b: Record<string, unknown>) =>
      String(a['id']).localeCompare(String(b['id']));
    expect(local.sort(byId)).toEqual(remote.sort(byId));
  });
});

describe('已保存、已提交、已同步三种状态与上传', () => {
  it('保存进工作树，同步形成作者为当前用户的提交，服务端确认后远端头前进；待确认的上传重试交出同一批提交与同一个幂等键', async () => {
    const { space, act, download } = await workspace();
    const tasks = await device();
    const context = contextOf('t');
    await tasks.prepare(context, await task(space, act, 't'), download);
    expect(await tasks.commit(context, '空')).toBeUndefined();
    await create(tasks, 'AssetCategory', { name: '电脑' });
    expect(await tasks.view(context)).toMatchObject({ saved: 1, unpushed: 0 });
    const commitId = await tasks.commit(context, '采购');
    expect(await tasks.view(context)).toMatchObject({ saved: 0, unpushed: 1, localHead: commitId });
    const first = await tasks.nextUpload(context);
    const again = await tasks.nextUpload(context);
    expect(again).toEqual(first);
    expect(first?.commits.map(commit => commit.commitId)).toEqual([commitId]);
    expect(first?.commits[0]).toMatchObject({ authorId: admin.id, parentIds: [space.state.root], kind: 'normal' });
    await expect(tasks.acknowledge(context, first!.upload.operationId, 'other', tasks.epoch)).rejects.toThrow(
      '服务端回执与版本不一致'
    );
    const accepted = await act(admin, {
      type: 'upload',
      register: null,
      taskId: 't',
      operationId: first!.upload.operationId,
      expectedHead: first!.upload.expectedHead,
      commits: first!.commits
    });
    const synced = await tasks.acknowledge(context, first!.upload.operationId, String(accepted['head']), tasks.epoch);
    expect(synced).toMatchObject({ saved: 0, unpushed: 0, remoteHead: commitId, uploads: [] });
    expect(await tasks.nextUpload(context)).toBeUndefined();
  });

  it('多个本机提交按序一次上传，第一个接上远端头', async () => {
    const { space, act, download } = await workspace();
    const tasks = await device();
    const context = contextOf('t');
    await tasks.prepare(context, await task(space, act, 't'), download);
    const category = await create(tasks, 'AssetCategory', { name: '电脑' });
    const first = await tasks.commit(context, '一');
    await update(tasks, 'AssetCategory', category, { name: '笔记本' });
    const second = await tasks.commit(context, '二');
    const next = await tasks.nextUpload(context);
    expect(next?.commits.map(commit => [commit.commitId, commit.parentIds[0]])).toEqual([
      [first, space.state.root],
      [second, first]
    ]);
    await act(admin, {
      type: 'upload',
      register: null,
      taskId: 't',
      operationId: next!.upload.operationId,
      expectedHead: next!.upload.expectedHead,
      commits: next!.commits
    });
    expect(space.state.tasks['t'].head).toBe(second);
  });
});

describe('放弃与恢复回写业务表', () => {
  it('放弃草稿：业务表回到任务头，工作树干净（AC#3）', async () => {
    const { space, act, download } = await workspace();
    const tasks = await device();
    const context = contextOf('t');
    await tasks.prepare(context, await task(space, act, 't'), download);
    const category = await create(tasks, 'AssetCategory', { name: '电脑' });
    await sync(tasks, context, act, '采购');
    await update(tasks, 'AssetCategory', category, { name: '草稿里的改名' });
    await create(tasks, 'AssetCategory', { name: '草稿里的新分类' });
    expect((await tasks.view(context)).saved).toBe(2);
    expect(await tasks.discard(context)).toBe(2);
    expect(await rows(tasks, 'AssetCategory', ['name'])).toEqual([{ id: category, name: '电脑' }]);
    expect(await tasks.view(context)).toMatchObject({ saved: 0, restoring: false, unpushed: 0 });
  });

  it('恢复历史版本：业务表变成那个版本的数据，差异成为未提交改动，任务头不动；侧枝上的提交被平台拒绝（AC#5）', async () => {
    const { space, act, download } = await workspace();
    const first = await device();
    await first.prepare(contextOf('t'), await task(space, act, 't'), download);
    await create(first, 'AssetCategory', { name: '电脑' });
    await sync(first, contextOf('t'), act, '采购');
    const taskCommit = space.state.tasks['t'].head;
    const before = space.state.head;
    await merge(space, act, 't');
    const restorer = await device();
    const context = contextOf('restore');
    const opened = await restorer.prepare(context, await task(space, act, 'restore'), download);
    expect(await rows(restorer, 'AssetCategory', ['name'])).toHaveLength(1);
    const restored = await restorer.restore(context, before);
    expect(restored).toMatchObject({ ok: true, restoredCount: 1 });
    expect(await rows(restorer, 'AssetCategory', ['name'])).toEqual([]);
    expect(await restorer.view(context)).toMatchObject({ saved: 1, restoring: true, localHead: opened.localHead });
    await restorer.discard(context);
    expect(await restorer.restore(context, taskCommit)).toEqual({ ok: false, reason: 'side_branch_target' });
  });
});

describe('另存为新任务与跟随远端（ADMIN-US-206 AC#8、AC#9）', () => {
  it('分叉另存保留本机提交与作者；原任务之后从远端头另起分支并快进到另一台设备的版本', async () => {
    const { space, act, download } = await workspace();
    const context = contextOf('t');
    const deviceA = await device();
    await deviceA.prepare(context, await task(space, act, 't'), download);
    const category = await create(deviceA, 'AssetCategory', { name: '共同起点' });
    await sync(deviceA, context, act, '起点');
    const start = space.state.tasks['t'].head;
    const deviceB = await device();
    await deviceB.prepare(context, space.state.tasks['t'], download);
    await update(deviceB, 'AssetCategory', category, { name: '设备乙版本' });
    await sync(deviceB, context, act, '乙');
    await update(deviceA, 'AssetCategory', category, { name: '设备甲版本' });
    await deviceA.commit(context, '甲');
    await expect(upload(deviceA, context, act)).rejects.toThrow('此分支已分叉，请另存为新分支');
    await expect(deviceA.fastForward(context, download)).rejects.toThrow('本机有修改，请先保留或另存为新分支');

    const plan = await deviceA.forkPlan(context);
    expect(plan.expectedHead).toBe(start);
    const forked = await act(admin, { type: 'fork', id: 'f', name: '保留设备甲', taskId: 't', ...plan });
    await deviceA.adoptFork(context, { id: 'f', name: '保留设备甲' }, String(forked['head']));
    await deviceA.adoptFork(context, { id: 'f', name: '保留设备甲' }, String(forked['head']));
    const fork = await deviceA.prepare(contextOf('f'), space.state.tasks['f'], download);
    expect(fork).toMatchObject({ localHead: forked['head'], remoteHead: forked['head'], unpushed: 0 });
    expect(space.store.record(String(forked['head']))).toMatchObject({ authorId: admin.id, parentIds: [start] });
    expect(await rows(deviceA, 'AssetCategory', ['name'])).toEqual([{ id: category, name: '设备甲版本' }]);

    await deviceA.prepare(context, space.state.tasks['t'], download);
    const followed = await deviceA.fastForward(context, download);
    expect(followed).toMatchObject({ localHead: space.state.tasks['t'].head, unpushed: 0, uploads: [] });
    expect(followed.forkArchive).toBeUndefined();
    expect(await rows(deviceA, 'AssetCategory', ['name'])).toEqual([{ id: category, name: '设备乙版本' }]);
  });
});

describe('匿名数据导入与会话锁定', () => {
  it('按引用顺序把记录写进任务分支：保留记录标识，进入工作树，同步后服务端检查通过（ADMIN-US-204 AC#2）', async () => {
    const { space, act, download } = await workspace();
    const tasks = await device();
    const context = contextOf('import');
    await tasks.prepare(context, await task(space, act, 'import'), download);
    const [asset, category] = [crypto.randomUUID(), crypto.randomUUID()];
    // 资产排在分类前面：写入顺序由 `order` 决定（被引用的实体在前），不取决于记录表的键顺序
    const records: Records = {
      [asset]: { entity: 'Asset', fields: { name: '本机电脑', categoryId: category, purchasePrice: 99 } },
      [category]: { entity: 'AssetCategory', fields: { name: '本机分类' } }
    };
    await tasks.write(context, records, ['AssetCategory', 'Asset', 'AssetEvent']);
    expect(await tasks.view(context)).toMatchObject({ saved: 2, unpushed: 0 });
    expect(await rows(tasks, 'Asset', ['name', 'categoryId'])).toEqual([
      { id: asset, name: '本机电脑', categoryId: category }
    ]);
    await sync(tasks, context, act, '导入');
    await merge(space, act, 'import');
    expect(Object.keys((await space.records(admin)).records).sort()).toEqual([asset, category].sort());
  });

  it('退出锁定账本里的全部任务并关库；冷启动只解锁验证过且未锁定的任务，授权过期即拒绝', async () => {
    const { space, act, download } = await workspace();
    const directory = await mkdtemp(join(tmpdir(), 'team-tasks-'));
    const tasks = await device(assetEntities, memoryStorage(), directory);
    const context = contextOf('t');
    await tasks.prepare(context, await task(space, act, 't'), download);
    await create(tasks, 'AssetCategory', { name: '保留的草稿' });
    await tasks.logout();
    expect(tasks.database).toBeUndefined();
    expect(() => tasks.assert(context)).toThrow('工作台里的修改已锁定');
    expect(tasks.ledger.list(admin.id).map(entry => entry.locked)).toEqual([true]);
    expect(await tasks.coldRestore(admin.id, Date.now() + 60000, Date.now())).toEqual([]);
    await expect(tasks.coldRestore(admin.id, 1, Date.now())).rejects.toThrow('会话已过期，请联网登录');
    await tasks.login(admin.id);
    const reopened = await tasks.prepare(context, space.state.tasks['t'], download);
    // 重开同一个团队库：退出之前保存的草稿还在任务分支的工作树里
    expect(reopened.saved).toBe(1);
    expect((await rows(tasks, 'AssetCategory', ['name'])).map(row => row['name'])).toEqual(['保留的草稿']);
    const restored = await tasks.coldRestore(admin.id, Date.now() + 60000, Date.now());
    expect(restored.map(entry => [entry.context.taskId, entry.locked])).toEqual([['t', false]]);
    await tasks.logout();
    await rm(directory, { recursive: true, force: true });
  });
});

describe('换一套业务实体：协作代码不改即可编辑、同步与合并（ADMIN-US-221 AC#4）', () => {
  it('项目与里程碑：布尔、整数与日期的取值经提交上传、服务端检查通过、合并后另一台设备导入得到同一份数据', async () => {
    const schema = manifestOf(planningEntities);
    expect(importOrder(schema)).toEqual(['Project', 'Milestone']);
    const { space, act, download } = await workspace(schema, 'planning');
    const context = contextOf('plan', 'planning');
    const tasks = await device(planningEntities);
    await tasks.prepare(context, await task(space, act, 'plan'), download);
    const project = await create(tasks, 'Project', { title: '发布 1.0', active: true });
    await create(tasks, 'Milestone', {
      label: '冻结',
      points: 3,
      due: new Date('2026-12-01T00:00:00.000Z'),
      projectId: project
    });
    await sync(tasks, context, act, '计划');
    await merge(space, act, 'plan');
    const shared = Object.values((await space.records(admin)).records).map(row => row.entity);
    expect(shared.sort()).toEqual(['Milestone', 'Project']);

    const other = await device(planningEntities);
    await other.prepare(contextOf('next', 'planning'), await task(space, act, 'next'), download);
    expect(await rows(other, 'Project', ['title', 'active'])).toEqual([
      { id: project, title: '发布 1.0', active: true }
    ]);
    expect(await rows(other, 'Milestone', ['label', 'points', 'projectId'])).toMatchObject([
      { label: '冻结', points: 3, projectId: project }
    ]);
  });
});

/**
 * 内存团队库上的一台设备（不起 PGlite）：提交重试、上传分批、下发协议违约与失败回滚这些路径要桩来驱动。
 * 任务 `t` 从本机基线起步，远端还没有提交；`download` 是一直交回空页的下发接口。
 */
async function memoryDevice() {
  const database = new MemoryTeamDatabase({ userId: admin.id, teamId: 'team', appId: 'assets' });
  const tasks = new TeamTasks(new TaskLedger(memoryStorage()), async () => database);
  opened.push(tasks);
  await tasks.login(admin.id);
  const base = database.branch().head;
  const remote: RemoteTask = { id: 't', name: 't', base, head: base };
  const download: ExchangeDownload = async () => ({ head: base, more: false, commits: [] });
  return { database, tasks, remote, download, context: contextOf('t') };
}
/** 下发接口读任务分支时失败（网络断开），共享分支照常。 */
const failingTask =
  (download: ExchangeDownload): ExchangeDownload =>
  async (branch, known) => {
    if ('taskId' in branch) throw new CollaborationError('unavailable', '读取工作台数据失败，请稍后重试');
    return download(branch, known);
  };
/** 捕获位对不上时 `commit()` 的结果。 */
const conflicted = {
  ok: false,
  conflict: { kind: 'working_tree_revision', expected: 1, actual: 2, branchId: 'stale' }
} as unknown as Awaited<ReturnType<TeamWorkingTree['commit']>>;
/** 在当前分支记下 `count` 条每条约 9 KB 的未提交插入，凑出体积大的提交（单个字段不超过 10000 个字符）。 */
function bulky(database: MemoryTeamDatabase, count: number) {
  for (let index = 0; index < count; index++) database.edit(`bulk-${uuidv7()}`);
  database.branch().entries = database.branch().entries.map(unit => ({ ...unit, patch: { name: 'x'.repeat(9000) } }));
}

describe('提交重试与上传分批（内存团队库）', () => {
  it('捕获位对不上时重读状态再试，同一次逻辑提交的重试带同一个 operationId；重读后工作树已干净就不提交', async () => {
    const { database, tasks, remote, download, context } = await memoryDevice();
    await tasks.prepare(context, remote, download);
    database.edit('a');
    const commit = vi.spyOn(database.tree, 'commit').mockResolvedValueOnce(conflicted);
    const id = await tasks.commit(context, '一');
    expect(id).toBe(database.branch().head);
    expect(commit).toHaveBeenCalledTimes(2);
    expect(commit.mock.calls[1][1].operationId).toBe(commit.mock.calls[0][1].operationId);
    database.edit('b');
    // 两次尝试之间另一个页面提交了全部改动：重读之后没有可提交的
    commit.mockImplementationOnce(async () => {
      database.branch().entries = [];
      return conflicted;
    });
    expect(await tasks.commit(context, '二')).toBeUndefined();
    expect(database.branch().head).toBe(id);
  });
  it('三次都对不上按草稿已被修改拒绝，工作树原样保留', async () => {
    const { database, tasks, remote, download, context } = await memoryDevice();
    await tasks.prepare(context, remote, download);
    database.edit('a');
    const commit = vi.spyOn(database.tree, 'commit').mockResolvedValue(conflicted);
    await expect(tasks.commit(context, '一')).rejects.toMatchObject({ code: 'stale' });
    expect(commit).toHaveBeenCalledTimes(3);
    expect(database.branch().entries).toHaveLength(1);
  });
  it('一次上传最多 100 个提交，从最早的开始，多出的留到下一批', async () => {
    const { database, tasks, remote, download, context } = await memoryDevice();
    await tasks.prepare(context, remote, download);
    for (let index = 0; index <= commitBatchLimit; index++) {
      database.edit(`r${index}`);
      await tasks.commit(context, `第 ${index} 个`);
    }
    const next = await tasks.nextUpload(context);
    expect(next?.commits).toHaveLength(commitBatchLimit);
    expect(next?.commits[0].parentIds).toEqual([remote.base]);
    expect(next?.upload).toMatchObject({ expectedHead: remote.base, head: next?.commits.at(-1)?.commitId });
  });
  it('一次上传的请求不超过 4 MiB：按字节截断到放得下的提交，单个提交就放不下时明确拒绝', async () => {
    const { database, tasks, remote, download, context } = await memoryDevice();
    await tasks.prepare(context, remote, download);
    bulky(database, 300);
    const first = await tasks.commit(context, '大一');
    bulky(database, 300);
    await tasks.commit(context, '大二');
    const next = await tasks.nextUpload(context);
    expect(next?.commits.map(commit => commit.commitId)).toEqual([first]);

    const other = await memoryDevice();
    await other.tasks.prepare(other.context, other.remote, other.download);
    bulky(other.database, 480);
    await other.tasks.commit(other.context, '太大');
    await expect(other.tasks.nextUpload(other.context)).rejects.toMatchObject({
      code: 'limit',
      message: '请求不能超过 4 MiB'
    });
  });
});

describe('下发违约与失败回滚：不留孤儿分支，账本与库保持一致（内存团队库）', () => {
  it('下发接口说还有更多却交回空页或同一页时按响应格式不正确拒绝，不抛裸异常也不无限重读', async () => {
    const { tasks, remote, context } = await memoryDevice();
    const empty: ExchangeDownload = async () => ({ head: remote.base, more: true, commits: [] });
    const protocol = { code: 'invalid', message: '协作服务尚未配置或响应格式不正确' };
    await expect(tasks.prepare(context, remote, empty)).rejects.toMatchObject(protocol);
    const record = exchangeRecordOf(
      taskCommit({ id: uuidv7(), parent: remote.base, authorId: admin.id, message: '远端', changes: [] })
    );
    let calls = 0;
    const repeating: ExchangeDownload = async () => {
      calls++;
      if (calls > 5) throw new Error('同一页被反复读取');
      return { head: record.commitId, more: true, commits: [record] };
    };
    await expect(tasks.prepare(context, remote, repeating)).rejects.toMatchObject(protocol);
    expect(calls).toBe(2);
  });
  it('首次打开时任务分支下发失败或被取消：切回共享分支、删掉刚建的分支，账本里没有它；之后照常打开', async () => {
    const { database, tasks, remote, download, context } = await memoryDevice();
    await expect(tasks.prepare(context, remote, failingTask(download))).rejects.toMatchObject({ code: 'unavailable' });
    expect([...database.branches.keys()]).toEqual(['main']);
    expect(database.active).toBe('main');
    expect(tasks.ledger.read(context)).toBeUndefined();
    const cancelling: ExchangeDownload = async (branch, known) => {
      if ('taskId' in branch) void tasks.logout();
      return download(branch, known);
    };
    await expect(tasks.prepare(context, remote, cancelling)).rejects.toMatchObject({ code: 'cancelled' });
    expect([...database.branches.keys()]).toEqual(['main']);
    expect(tasks.ledger.read(context)).toBeUndefined();
    await tasks.login(admin.id);
    const view = await tasks.prepare(context, remote, download);
    expect([...database.branches.keys()]).toEqual(['main', view.branchId]);
  });
  it('另存之后跟随远端时新分支下发失败：切回原分支、删掉新分支，之后照常读状态，联网后照常跟随', async () => {
    const { database, tasks, remote, download, context } = await memoryDevice();
    await tasks.prepare(context, remote, download);
    database.edit('kept');
    const head = await tasks.commit(context, '本机');
    await tasks.adoptFork(context, { id: 'f', name: '另存' }, head!);
    const original = tasks.ledger.read(context)!.branchId;
    const branches = [...database.branches.keys()];
    await expect(tasks.fastForward(context, failingTask(download))).rejects.toMatchObject({ code: 'unavailable' });
    expect([...database.branches.keys()]).toEqual(branches);
    expect(database.active).toBe(original);
    expect(await tasks.view(context)).toMatchObject({ branchId: original, localHead: head, forkArchive: { head } });
    const followed = await tasks.fastForward(context, download);
    expect(followed).toMatchObject({ localHead: remote.base, remoteHead: remote.base, unpushed: 0 });
    expect(followed.branchId).not.toBe(original);
    expect(followed.forkArchive).toBeUndefined();
  });
});

describe('进入空间即开库（ADMIN-US-237）', () => {
  it('此设备首次进入时把主干载入本机主干镜像并记下已载入；再进入不再下载；中途失败不记，下次进入按首次处理', async () => {
    const { download } = await workspace();
    const storage = memoryStorage();
    const scope = { userId: admin.id, teamId: 'team', appId: 'assets' };
    const failing = await device(assetEntities, storage);
    const broken: ExchangeDownload = vi.fn(async () => {
      throw new CollaborationError('unavailable', '服务暂时不可用，请稍后按原请求重试');
    });
    await expect(failing.enterSpace(scope, broken)).rejects.toMatchObject({ code: 'unavailable' });
    expect(failing.ledger.spaceLoaded(scope)).toBe(false);
    await failing.logout();

    const first = await device(assetEntities, storage);
    const counted = vi.fn(download);
    await expect(first.enterSpace(scope, counted)).resolves.toEqual({ firstLoad: true });
    expect(counted).toHaveBeenCalled();
    expect(first.ledger.spaceLoaded(scope)).toBe(true);
    expect(await first.database!.currentBranch()).toBe('main');
    counted.mockClear();
    await expect(first.enterSpace(scope, counted)).resolves.toEqual({ firstLoad: false });
    expect(counted).not.toHaveBeenCalled();
  });
});

describe('位置模型：进入空间即停在一条工作分支上（ADMIN-US-249 阶段 A）', () => {
  const scope = { userId: admin.id, teamId: 'team', appId: 'assets' };
  /** 进入空间并确定位置。 */
  async function entered() {
    const { download } = await workspace();
    const tasks = await device();
    await tasks.enterSpace(scope, download);
    return { tasks, download };
  }

  it('本机主干头上建一条未命名、未登记的工作分支并切过去；再进入回到同一条，不再新建', async () => {
    const { tasks } = await entered();
    const first = await tasks.locate(scope);
    expect(first).toMatchObject({ name: '', nameSource: 'unnamed', registered: false, saved: 0, unpushed: 0 });
    expect(first.remoteHead).toBe(first.base);
    expect(await tasks.database!.currentBranch()).toBe(first.branchId);
    const again = await tasks.locate(scope);
    expect(again.context.taskId).toBe(first.context.taskId);
    expect(tasks.ledger.list(admin.id)).toHaveLength(1);
  });

  it('保存即得名：未命名且有修改时写上「<显示名>的修改」（系统起名），与我已有的分支重名时加序号；没有修改时不改名', async () => {
    const { tasks } = await entered();
    const position = await tasks.locate(scope);
    expect((await tasks.nameOnSave(position.context, 'admin')).nameSource).toBe('unnamed');
    await create(tasks, 'AssetCategory', { name: '甲' });
    const named = await tasks.nameOnSave(position.context, 'admin');
    expect(named).toMatchObject({ name: 'admin的修改', nameSource: 'system', saved: 1 });
    // 再保存一次：名称不变
    await create(tasks, 'AssetCategory', { name: '乙' });
    expect((await tasks.nameOnSave(position.context, 'admin')).name).toBe('admin的修改');
    // 另一条本机分支也得名：与已有的重名，加序号
    const other = await tasks.createLocal(scope, '', 'unnamed');
    await create(tasks, 'AssetCategory', { name: '丙' });
    expect((await tasks.nameOnSave(other.context, 'admin')).name).toBe('admin的修改 2');
  });

  it('新建本机分支：在本机主干头建，起点与远端头都是本机主干头，不登记；原分支的修改留在原分支', async () => {
    const { tasks } = await entered();
    const position = await tasks.locate(scope);
    await create(tasks, 'AssetCategory', { name: '留在原分支' });
    const created = await tasks.createLocal(scope, '调价', 'user');
    expect(created).toMatchObject({ name: '调价', nameSource: 'user', registered: false, saved: 0 });
    expect(created.base).toBe(position.base);
    expect(await rows(tasks, 'AssetCategory', ['name'])).toEqual([]);
    await tasks.resume(position.context);
    expect((await rows(tasks, 'AssetCategory', ['name'])).map(row => row['name'])).toEqual(['留在原分支']);
  });

  it('记录缺失时的找回：激活的是记录不认识、有修改的平台分支时补一条「找回的修改」并留在上面；没有修改的不找回', async () => {
    const { tasks } = await entered();
    const position = await tasks.locate(scope);
    await create(tasks, 'AssetCategory', { name: '找回' });
    tasks.ledger.remove(position.context);
    const recovered = await tasks.locate(scope);
    expect(recovered).toMatchObject({
      name: '找回的修改',
      nameSource: 'system',
      registered: false,
      branchId: position.branchId,
      saved: 1
    });
    expect(recovered.context.taskId).toBe(position.context.taskId);
    // 没有修改的平台分支：不找回，按下一条新建工作分支
    const blank = await tasks.createLocal(scope, '', 'unnamed');
    tasks.ledger.remove(blank.context);
    const fresh = await tasks.locate(scope);
    expect(fresh.branchId).not.toBe(blank.branchId);
    expect(fresh.nameSource).toBe('unnamed');
  });

  it('未登记的本机分支第一次推送带上名称与起点，服务端登记之后远端头前进、记为已登记；之后的推送不再带登记信息（ADMIN-US-229 AC#4）', async () => {
    const { space, act, download } = await workspace();
    const tasks = await device();
    await tasks.enterSpace(scope, download);
    const position = await tasks.locate(scope);
    await create(tasks, 'AssetCategory', { name: '首次推送' });
    await tasks.nameOnSave(position.context, 'admin');
    const first = await tasks.commit(position.context, '首次推送');
    const next = await tasks.nextUpload(position.context);
    expect(next?.upload).toMatchObject({
      expectedHead: position.base,
      register: { name: 'admin的修改', base: position.base }
    });
    // 待确认的上传重试交出同一份登记信息
    expect((await tasks.nextUpload(position.context))?.upload).toEqual(next?.upload);
    const accepted = await act(admin, { ...uploadCommand(position.context.taskId, next!.upload, next!.commits) });
    const synced = await tasks.acknowledge(
      position.context,
      next!.upload.operationId,
      String(accepted['head']),
      tasks.epoch
    );
    expect(synced).toMatchObject({ registered: true, remoteHead: first, unpushed: 0 });
    expect(space.state.tasks[position.context.taskId]).toMatchObject({ name: 'admin的修改', base: position.base });
    await create(tasks, 'AssetCategory', { name: '第二次' });
    await tasks.commit(position.context, '第二次');
    expect((await tasks.nextUpload(position.context))?.upload.register).toBeNull();
  });

  it('修改清零：系统起名、没登记的分支没有修改也没有版本时回到未命名；用户起名的保留名称；还有修改时不动（AC#5、AC#6）', async () => {
    const { tasks } = await entered();
    const position = await tasks.locate(scope);
    await create(tasks, 'AssetCategory', { name: '要放弃' });
    await tasks.nameOnSave(position.context, 'admin');
    expect((await tasks.settleName(position.context)).nameSource).toBe('system');
    await tasks.discard(position.context);
    expect(await tasks.settleName(position.context)).toMatchObject({ name: '', nameSource: 'unnamed', saved: 0 });
    const named = await tasks.createLocal(scope, '调价', 'user');
    await create(tasks, 'AssetCategory', { name: '也放弃' });
    await tasks.discard(named.context);
    expect(await tasks.settleName(named.context)).toMatchObject({ name: '调价', nameSource: 'user' });
  });

  it('改名只对仅在此设备的分支：去掉首尾空白，空白与和我已有的分支重名都拦下并写明原因；第一次推送的结果未确认时停用（AC#4）', async () => {
    const { tasks } = await entered();
    await tasks.createLocal(scope, '盘点', 'user');
    const current = await tasks.createLocal(scope, '', 'unnamed');
    await create(tasks, 'AssetCategory', { name: '改名' });
    await tasks.nameOnSave(current.context, 'admin');
    expect(await tasks.rename(current.context, '  调价 ')).toMatchObject({
      name: '调价',
      nameSource: 'user',
      saved: 1
    });
    await expect(tasks.rename(current.context, '')).rejects.toMatchObject({ code: 'invalid', message: '名称不能为空' });
    await expect(tasks.rename(current.context, '   ')).rejects.toMatchObject({ code: 'invalid' });
    await expect(tasks.rename(current.context, '盘点')).rejects.toMatchObject({
      code: 'conflict',
      message: '与我已有的分支重名'
    });
    expect(tasks.ledger.read(current.context)?.name).toBe('调价');
    // 第一次推送已发出、回执未确认：登记信息里带着原名称，改名停用
    await tasks.commit(current.context, '调价');
    await tasks.nextUpload(current.context);
    await expect(tasks.rename(current.context, '新名')).rejects.toMatchObject({
      code: 'pending',
      message: '上次推送的结果尚未确认'
    });
  });

  it('回到「主干」位置：复用这个空间里未命名的工作分支并切过去，离开的分支记下未推送条数；没有就新建一条', async () => {
    const { tasks } = await entered();
    const trunk = await tasks.locate(scope);
    const branch = await tasks.createLocal(scope, '调价', 'user');
    await create(tasks, 'AssetCategory', { name: '留在调价' });
    const back = await tasks.trunk(scope, { context: branch.context, unpushed: 1 });
    expect(back.context.taskId).toBe(trunk.context.taskId);
    expect(await rows(tasks, 'AssetCategory', ['name'])).toEqual([]);
    expect(tasks.ledger.read(branch.context)?.unpushed).toBe(1);
    tasks.ledger.remove(trunk.context);
    await tasks.resume(branch.context);
    const fresh = await tasks.trunk(scope);
    expect(fresh.nameSource).toBe('unnamed');
    expect(fresh.context.taskId).not.toBe(trunk.context.taskId);
  });

  it('新建分支把修改带过去：系统起名的原分支改名、不再单独列出；用户起名的原分支名称留在一条新建的空分支上（AC#20、AC#21）', async () => {
    const { tasks } = await entered();
    const system = await tasks.locate(scope);
    await create(tasks, 'AssetCategory', { name: '带走' });
    await tasks.nameOnSave(system.context, 'admin');
    const carried = await tasks.carry(system.context, '调价');
    expect(carried).toMatchObject({ name: '调价', nameSource: 'user', saved: 1, branchId: system.branchId });
    expect(tasks.ledger.list(admin.id).map(entry => entry.name)).toEqual(['调价']);
    const carriedAgain = await tasks.carry(carried.context, '补货');
    expect(carriedAgain).toMatchObject({ name: '补货', saved: 1, branchId: system.branchId });
    const kept = tasks.ledger.list(admin.id).find(entry => entry.name === '调价')!;
    expect(kept.branchId).not.toBe(system.branchId);
    expect(kept).toMatchObject({ nameSource: 'user', registered: false, unpushed: 0 });
    await expect(tasks.carry(carriedAgain.context, '调价')).rejects.toMatchObject({ code: 'conflict' });
  });

  it('拉取主干：版本落到主干镜像；停在「主干」位置时在新的本机主干头重建它，看到合并进来的数据；停在分支上时修改原样保留、落后数增加（ADMIN-US-230）', async () => {
    const { space, act, download } = await workspace();
    const tasks = await device();
    await tasks.enterSpace(scope, download);
    const trunk = await tasks.locate(scope);
    // 另一台设备在云端合并了一个版本
    const other = await device();
    const remote = await task(space, act, 'r');
    await other.prepare(contextOf('r'), remote, download);
    await create(other, 'AssetCategory', { name: '合并进来的' });
    await sync(other, contextOf('r'), act, '合并进来的');
    const mergedHead = await merge(space, act, 'r');
    const first = (await tasks.pullMain(trunk.context, download)).summary;
    expect(first.versions).toHaveLength(1);
    expect(first.versions[0]).toMatchObject({ id: mergedHead, kind: 'merge' });
    expect(first.versions[0].message.startsWith('Merge ')).toBe(true);
    expect(first).toMatchObject({ added: 1, modified: 0, removed: 0 });
    expect([...first.updated.keys()]).toHaveLength(1);
    const rebuilt = await tasks.view(trunk.context);
    expect(rebuilt).toMatchObject({ base: mergedHead, remoteHead: mergedHead, nameSource: 'unnamed', saved: 0 });
    expect(rebuilt.branchId).not.toBe(trunk.branchId);
    expect(await tasks.database!.branchIds()).not.toContain(trunk.branchId);
    expect((await rows(tasks, 'AssetCategory', ['name'])).map(row => row['name'])).toEqual(['合并进来的']);
    // 停在分支上：修改原样保留，落后数增加
    const branch = await tasks.createLocal(scope, '调价', 'user');
    await create(tasks, 'AssetCategory', { name: '我的修改' });
    const second = await task(space, act, 'r2');
    await other.prepare(contextOf('r2'), second, download);
    await create(other, 'AssetCategory', { name: '又一个' });
    await sync(other, contextOf('r2'), act, '又一个');
    await merge(space, act, 'r2');
    const pulled = await tasks.pullMain(branch.context, download);
    expect(pulled.summary.versions).toHaveLength(1);
    expect(pulled.view).toMatchObject({ name: '调价', saved: 1, behind: 1, base: mergedHead });
    expect((await rows(tasks, 'AssetCategory', ['name'])).map(row => row['name']).sort()).toEqual([
      '合并进来的',
      '我的修改'
    ]);
    expect((await tasks.pullMain(branch.context, download)).summary.versions).toEqual([]);
    // 回到「主干」：未命名的工作分支还在旧头上，换一条建在新的本机主干头上，看到两次合并的数据
    const back = await tasks.trunk(scope);
    expect(back).toMatchObject({ nameSource: 'unnamed', base: tasks.ledger.mainHead(scope), saved: 0 });
    expect(back.branchId).not.toBe(rebuilt.branchId);
    expect(await tasks.database!.branchIds()).not.toContain(rebuilt.branchId);
    expect((await rows(tasks, 'AssetCategory', ['name'])).map(row => row['name']).sort()).toEqual([
      '又一个',
      '合并进来的'
    ]);
  });

  it('拉取到一半断网：已落地的版本不回退，本机主干头与落后数照记，停在原分支、修改都在；再拉只补剩下的（ADMIN-US-230 AC#7）', async () => {
    const { space, act, download } = await workspace();
    const tasks = await device();
    await tasks.enterSpace(scope, download);
    await tasks.locate(scope);
    const branch = await tasks.createLocal(scope, '调价', 'user');
    await create(tasks, 'AssetCategory', { name: '我的修改' });
    const other = await device();
    const heads: string[] = [];
    for (const id of ['p1', 'p2']) {
      const remote = await task(space, act, id);
      await other.prepare(contextOf(id), remote, download);
      await create(other, 'AssetCategory', { name: id });
      await sync(other, contextOf(id), act, id);
      heads.push(await merge(space, act, id));
    }
    // 第一页只到第一个合并版本（批次以新头结尾），第二页断网
    let calls = 0;
    const flaky: ExchangeDownload = async (target, known) => {
      calls++;
      if (calls > 1) throw new CollaborationError('unavailable', '读取工作台数据失败，请稍后重试');
      const page = await download(target, known);
      const cut = page.commits.findIndex(commit => commit.commitId === heads[0]);
      return { head: page.head, more: true, commits: page.commits.slice(0, cut + 1) };
    };
    await expect(tasks.pullMain(branch.context, flaky)).rejects.toMatchObject({ code: 'unavailable' });
    expect(tasks.ledger.mainHead(scope)).toBe(heads[0]);
    expect(await tasks.view(branch.context)).toMatchObject({ name: '调价', saved: 1, behind: 1 });
    expect(await tasks.database!.currentBranch()).toBe(branch.branchId);
    const resumed = await tasks.pullMain(branch.context, download);
    expect(resumed.summary.versions.map(version => version.id)).toEqual([heads[1]]);
    expect(resumed.view).toMatchObject({ behind: 2, saved: 1 });
    expect(tasks.ledger.mainHead(scope)).toBe(heads[1]);
  });

  it('进入时的位置自检：停在主干镜像上、镜像有本机修改时拒绝（mirror-dirty），不切走、不放弃（ADMIN-US-250 AC#7）', async () => {
    const { tasks } = await entered();
    await tasks.locate(scope);
    await tasks.database!.switchBranch('main');
    await create(tasks, 'AssetCategory', { name: '写到了镜像上' });
    await expect(tasks.locate(scope)).rejects.toMatchObject({ code: 'mirror-dirty' });
    expect(await tasks.database!.currentBranch()).toBe('main');
    expect((await tasks.database!.tree.status()).entryCount).toBe(1);
  });

  it('授权函数答不上来（授权来源没连上）时进入空间照样停到「主干」位置：建分支不等远端（ADMIN-US-238 AC#9）', async () => {
    const { download } = await workspace();
    const factory = pgliteTeamFactory(assetEntities);
    const tasks = new TeamTasks(new TaskLedger(memoryStorage()), target => {
      const grants = grantsSession(target);
      grants.grantsUnavailable();
      return openTeamDatabase(factory, target, teamIdentity(target), grants.session);
    });
    opened.push(tasks);
    await tasks.login(admin.id);
    await tasks.enterSpace(scope, download);
    expect(tasks.database!.grantsStatus()).toBe('unknown');
    expect((await tasks.locate(scope)).nameSource).toBe('unnamed');
  });

  it('未命名记录指向的平台分支不存在（建分支中途被打断）：删掉这条记录，另建工作分支', async () => {
    const { tasks } = await entered();
    const position = await tasks.locate(scope);
    const dangling = { ...position.context, taskId: crypto.randomUUID() };
    tasks.ledger.write(dangling, () => ({
      ...tasks.ledger.read(position.context)!,
      context: dangling,
      branchId: `task/${dangling.taskId}/dead`,
      createdAt: Date.now() + 1
    }));
    tasks.ledger.remove(position.context);
    await tasks.database!.switchBranch('main');
    const next = await tasks.locate(scope);
    expect(tasks.ledger.read(dangling)).toBeUndefined();
    expect(next.nameSource).toBe('unnamed');
    expect(await tasks.database!.currentBranch()).toBe(next.branchId);
  });
});
