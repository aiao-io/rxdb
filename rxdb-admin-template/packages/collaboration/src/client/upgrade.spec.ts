import { getEntityMetadata, type RxDB } from '@aiao/rxdb';
import { serializeCommitExchangeRecord } from '@aiao/rxdb-plugin-working-tree/exchange';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { parseCommits, uuidv7 } from '../commit.js';
import { taskCommit } from '../commit.testing.js';
import type { Identity, Task } from '../model.js';
import { rolePresets } from '../roles.js';
import { assetSchema, diffAssets } from '../schema.testing.js';
import { MemoryWorkspace } from '../server/memory.testing.js';
import { CollaborationController } from './controller.js';
import { TaskLedger, uploadCommand, type Context } from './task-ledger.js';
import {
  legacyLedgerKey,
  legacyTaskEntry,
  writeLegacyLedger,
  type LegacyTaskEntry,
  type LegacyUpload
} from './task-ledger.v1.testing.js';
import { openTeamDatabase, type TeamDatabase, type TeamScope } from './team-database.js';
import { assetEntities } from './team-entities.testing.js';
import { grantsSession, pgliteTeamFactory, teamIdentity } from './team-fixture.testing.js';
import { memoryCommand, memoryDownload } from './team-server.testing.js';
import { TeamTasks, type ExchangeDownload } from './team-tasks.js';
import { allRecords, legacyTaskBranch, memoryStorage, MemoryTeamDatabase } from './team.testing.js';
import { teamPageOf, teamSummary } from './view.testing.js';

vi.mock('@supabase/supabase-js', () => ({ createClient: vi.fn() }));

/**
 * 升级后存量分支与变更请求照常可用（ADMIN-US-251）：升级前的数据由测试助手现造，不在某个旧版本上录制——云端经旧的 `task`、
 * `upload`、`pr`、`pr_state` 命令造出任务、版本与变更请求；本机团队库用 {@link legacyTaskBranch} 照旧版本打开任务的做法造出
 * `task/<云端标识>/<随机后缀>` 形状的平台分支并写入工作树条目；旧格式账本由 `task-ledger.v1.testing.ts` 写入，新格式的本机记录
 * 一条都没有（也没有首次载入完成的标记，那是 ADMIN-US-237 才有的）。
 *
 * 内核部分在真实平台 working-tree 上跑（Node + PGlite，同一个目录模拟浏览器里升级前后是同一个库）；控制器部分用内存团队库，
 * 核对芯片下拉的分支清单与状态。服务端是内存实现（与 PostgreSQL 实现同一个引擎）。三端浏览器用例见 `e2e/shell/upgrade-existing.spec.ts`。
 */
const admin: Identity = { id: crypto.randomUUID(), email: 'admin@example.test', verified: true };
const scope: TeamScope = { userId: admin.id, teamId: 'team', appId: 'assets' };
const contextOf = (taskId: string, userId = admin.id): Context => ({ ...scope, userId, taskId });
const directories: string[] = [];
const devices: TeamTasks[] = [];
afterEach(async () => {
  for (const tasks of devices.splice(0)) await tasks.logout();
  for (const directory of directories.splice(0)) await rm(directory, { recursive: true, force: true });
});

// 每个用例都要起 PGlite（WASM），还要关库再重开：全量并行跑时会超过默认时限
vi.setConfig({ testTimeout: 120_000 });

/** 内存服务端：免审批策略（合并只要生成合并预览），执行命令的身份默认是 `admin`。 */
async function workspace(user = admin, stages: 'none' | 'default' = 'none') {
  const space = MemoryWorkspace.create(
    { teamId: 'team', appId: 'assets', name: 'Team', bootstrapKey: 'seed', admin: user, schema: assetSchema },
    { now: Date.now(), id: () => crypto.randomUUID() }
  );
  const act = memoryCommand(space);
  if (stages === 'none') await act(user, { type: 'policy', stages: [], expectedVersion: 1 });
  return { space, act, download: memoryDownload(space) };
}
type Act = ReturnType<typeof memoryCommand>;

/**
 * 云端一条升级前的任务：旧的 `task` 命令从此刻的主干头登记，再用 `upload` 推一个版本（新增一条名为 `category` 的分类）。
 * @returns 任务行（此刻的拷贝）
 */
async function legacyTask(space: MemoryWorkspace, act: Act, id: string, name: string, user = admin): Promise<Task> {
  const head = space.state.head;
  await act(user, { type: 'task', id, name, expectedHead: head });
  const commit = taskCommit({
    id: uuidv7(),
    parent: head,
    authorId: user.id,
    message: name,
    changes: diffAssets({}, { [uuidv7()]: { entity: 'AssetCategory', fields: { name: `${name}的分类` } } })
  });
  await act(user, { type: 'upload', register: null, taskId: id, expectedHead: head, commits: [commit] });
  // 拷贝一份：服务端之后推进的是状态里的那一行，这里留下升级前的样子
  return structuredClone(space.state.tasks[id]);
}

/** 旧的 `pr` 命令建草稿变更请求；`review` 时再用旧的 `pr_state` 送审。 */
async function legacyPr(act: Act, taskId: string, status: 'draft' | 'review', user = admin): Promise<string> {
  const prId = `${taskId}-pr`;
  await act(user, { type: 'pr', id: prId, taskId, title: taskId, description: '', target: 'shared' });
  if (status === 'review') await act(user, { type: 'pr_state', prId, status: 'review', expectedRevision: 0 });
  return prId;
}

/** 以某个身份旧流程合并一个任务（免审批策略）：送审、生成合并预览、合并。 */
async function legacyMerged(space: MemoryWorkspace, act: Act, taskId: string, user = admin): Promise<void> {
  const prId = await legacyPr(act, taskId, 'review', user);
  const candidate = await act(user, { type: 'candidate', prId, expectedRevision: 1, resolutions: [] });
  await act(user, {
    type: 'merge',
    prId,
    candidateId: candidate['candidateId'],
    expectedSource: space.state.tasks[taskId].head,
    expectedTarget: space.state.head
  });
}

/** 云端每条分支的头与工作区修订号：升级本身不能改动它们。 */
const cloud = (space: MemoryWorkspace) => ({
  revision: space.state.revision,
  heads: Object.fromEntries(Object.values(space.state.tasks).map(task => [task.id, task.head])),
  prs: Object.fromEntries(Object.values(space.state.prs).map(pr => [pr.id, [pr.status, pr.revision, pr.candidateId]]))
});
/** 我在云端登记的分支（空间页投影里本人的那些）。 */
const mine = (space: MemoryWorkspace, userId = admin.id) =>
  Object.values(space.state.tasks).filter(task => task.ownerId === userId);

const typeOf = (rxdb: RxDB, entity: string) =>
  rxdb.config.entities.find(type => getEntityMetadata(type).name === entity)!;
/** 在当前分支上经 RxDB 新建一条分类（与实体列表的保存同一条写路径），进工作树。 */
async function saveCategory(rxdb: RxDB, name: string): Promise<void> {
  const instance = rxdb.entityManager.instantiate(typeOf(rxdb, 'AssetCategory'), { name } as never);
  await rxdb.entityManager.save(instance);
}
const categories = (database: TeamDatabase) => allRecords(database, 'AssetCategory', ['name']);
const credentials = async (database: TeamDatabase) => {
  const status = await database.tree.status();
  return {
    expectedBranch: { branchId: status.branchId, activationRevision: status.activationRevision },
    expectedHeadRevision: status.headRevision,
    expectedWorkingTreeRevision: status.workingTreeRevision
  };
};

/** 升级前的一台设备打开过的一个任务：停在它上面时保存哪些分类、存成一个未上传的版本（`commit`）之后再保存哪些。 */
interface Opened {
  readonly task: Task;
  readonly commit?: readonly string[];
  readonly saved?: readonly string[];
}
/**
 * 造一台升级前的设备（PGlite 落在临时目录，升级之后在同一个目录上重开）：逐个按旧版本的做法打开任务，最后停在 `stopAt` 上并保存
 * 给定的分类（`commit` 里的先存成一个版本）；关库之后写出旧格式账本。
 * @returns 打开升级后版本用的工厂、各任务的平台分支、存成的本机版本、停着的分支上的记录与本机版本的交换记录
 */
async function legacyDevice(download: ExchangeDownload, opened: readonly Opened[], stopAt: string) {
  const directory = await mkdtemp(join(tmpdir(), 'upgrade-'));
  directories.push(directory);
  const factory = pgliteTeamFactory(assetEntities, directory);
  const database = await openTeamDatabase(factory, scope, teamIdentity(scope), grantsSession(scope).session);
  const branches: Record<string, string> = {};
  const local: Record<string, string> = {};
  for (const { task } of opened) branches[task.id] = await legacyTaskBranch(database, task, download);
  const stop = opened.find(item => item.task.id === stopAt)!;
  for (const item of opened) {
    await database.switchBranch(branches[item.task.id]);
    for (const name of item.commit ?? []) await saveCategory(database.rxdb, name);
    if (item.commit?.length) {
      const committed = await database.tree.commit(item.task.id, {
        ...(await credentials(database)),
        authorId: admin.id,
        operationId: crypto.randomUUID()
      });
      if (!committed.ok) throw new Error(`Cannot commit on ${item.task.id}`);
      local[item.task.id] = committed.commitId;
    }
    for (const name of item.saved ?? []) await saveCategory(database.rxdb, name);
  }
  await database.switchBranch(branches[stopAt]);
  const records = await categories(database);
  const exported = stop.commit?.length ? await database.tree.exportCommits({ afterCommitId: stop.task.head }) : null;
  await database.close();
  return { directory, factory, branches, local, records, exported };
}
/** 写出这台设备升级前的旧账本：每个打开过的任务一条，`uploads` 按任务给出未完成的上传。 */
function legacyLedger(
  storage: ReturnType<typeof memoryStorage>,
  opened: readonly Opened[],
  branches: Record<string, string>,
  uploads: Record<string, LegacyUpload[]> = {}
): string {
  const entries: LegacyTaskEntry[] = opened.map(({ task }) =>
    legacyTaskEntry(contextOf(task.id), task, branches[task.id], uploads[task.id])
  );
  return writeLegacyLedger(storage, admin.id, entries);
}
/** 升级之后的这台设备：同一个本机库目录，账本存储里只有升级前留下的键。 */
async function upgraded(factory: ReturnType<typeof pgliteTeamFactory>, storage: ReturnType<typeof memoryStorage>) {
  const tasks = new TeamTasks(new TaskLedger(storage), target =>
    openTeamDatabase(factory, target, teamIdentity(target), grantsSession(target).session)
  );
  devices.push(tasks);
  await tasks.login(admin.id);
  return tasks;
}

describe('升级后进入空间：上次停着的分支与回到「主干」（内核，真实 working-tree）', () => {
  it('升级后在甲继续修改，乙保留未上传版本，丙保持干净（ADMIN-US-274 AC#1）', async () => {
    const { space, act, download } = await workspace();
    const jia = await legacyTask(space, act, 'jia', '甲');
    const yi = await legacyTask(space, act, 'yi', '乙');
    await legacyPr(act, 'yi', 'review');
    const bing = await legacyTask(space, act, 'bing', '丙');
    const opened = [
      { task: jia, saved: ['甲的修改一', '甲的修改二'] },
      { task: yi, commit: ['乙一', '乙二', '乙三'] },
      { task: bing }
    ];
    const device = await legacyDevice(download, opened, 'jia');
    const storage = memoryStorage();
    const oldUpload = { operationId: 'old-yi', expectedHead: yi.head, head: device.local['yi'], createdAt: Date.now() };
    legacyLedger(storage, opened, device.branches, { yi: [oldUpload] });
    const before = cloud(space);

    const tasks = await upgraded(device.factory, storage);
    expect(await tasks.enterSpace(scope, download)).toEqual({ firstLoad: true });
    const view = await tasks.locate(scope, { remote: mine(space) });
    expect(view).toMatchObject({
      context: contextOf('jia'),
      name: '甲',
      nameSource: 'user',
      registered: true,
      branchId: device.branches['jia'],
      base: jia.base,
      remoteHead: jia.head,
      localHead: jia.head,
      saved: 2,
      unpushed: 0,
      uploads: []
    });
    expect(view.commits).toEqual([
      { id: jia.head, parentId: jia.base, authorId: admin.id, message: '甲', synced: true }
    ]);
    expect(await categories(tasks.database!)).toEqual(device.records);
    expect(tasks.ledger.list(admin.id).map(entry => [entry.context.taskId, entry.unpushed])).toEqual([
      ['bing', 0], ['jia', 2], ['yi', 3]
    ]);
    expect(await tasks.database!.branchIds()).toEqual(expect.arrayContaining(Object.values(device.branches)));
    expect(storage.getItem(legacyLedgerKey(admin.id))).toBeNull();
    await tasks.prepare(contextOf('yi'), yi, download);
    expect(Object.values(await categories(tasks.database!)).map(row => row.fields['name'])).toEqual(
      expect.arrayContaining(['乙一', '乙二', '乙三'])
    );
    expect((await tasks.nextUpload(contextOf('yi')))?.upload).toEqual({ ...oldUpload, register: null });
    expect(cloud(space)).toEqual(before);
  });

  it('升级后的首次载入在下载途中被关掉页面（库停在主干镜像上）：再进入续完载入，仍留在甲上、2 条修改都在，载入前分支的标记已清除（AC#1）', async () => {
    const { space, act, download } = await workspace();
    const jia = await legacyTask(space, act, 'jia', '甲');
    const opened = [{ task: jia, saved: ['甲的修改一', '甲的修改二'] }];
    const device = await legacyDevice(download, opened, 'jia');
    // 这台设备升级前最后一次跟上主干之后，主干又合并了戊：升级后的首次载入要下载它
    await legacyTask(space, act, 'wu', '戊');
    await legacyMerged(space, act, 'wu');
    const storage = memoryStorage();
    legacyLedger(storage, opened, device.branches);

    // 第一次进入：导入第一页时停住、不再返回，随后关库——像页面在下载途中被关掉，载入结束时切回甲的收尾不会执行
    const { promise: reached, resolve: reach } = Promise.withResolvers<TeamDatabase>();
    const closing = new TeamTasks(new TaskLedger(storage), async target => {
      const database = await openTeamDatabase(
        device.factory,
        target,
        teamIdentity(target),
        grantsSession(target).session
      );
      vi.spyOn(database.tree, 'importCommits').mockImplementation(() => {
        reach(database);
        return new Promise(() => undefined);
      });
      return database;
    });
    await closing.login(admin.id);
    void closing.enterSpace(scope, download);
    const interrupted = await reached;
    expect(await interrupted.currentBranch()).toBe('main');
    expect(closing.ledger.loadOrigin(scope)).toBe(device.branches['jia']);
    closing.dispose();
    await interrupted.close();

    const tasks = await upgraded(device.factory, storage);
    expect(await tasks.enterSpace(scope, download)).toEqual({ firstLoad: true });
    expect(tasks.ledger.loadOrigin(scope)).toBeNull();
    expect(tasks.ledger.mainHead(scope)).toBe(space.state.head);
    const view = await tasks.locate(scope, { remote: mine(space) });
    expect(view).toMatchObject({
      context: contextOf('jia'),
      name: '甲',
      registered: true,
      branchId: device.branches['jia'],
      saved: 2,
      unpushed: 0
    });
    expect(await categories(tasks.database!)).toEqual(device.records);
    expect(tasks.ledger.list(admin.id).map(entry => entry.context.taskId)).toEqual(['jia']);
  });

  it('切到丙取回它的云端版本（标识、作者与云端一致，未推送 0）；切回甲推送：2 条修改存成一个新版本上传成功，云端甲只多这一个版本、不分叉（AC#2）', async () => {
    const { space, act, download } = await workspace();
    const jia = await legacyTask(space, act, 'jia', '甲');
    const bing = await legacyTask(space, act, 'bing', '丙');
    const opened = [{ task: jia, saved: ['甲的修改一', '甲的修改二'] }, { task: bing }];
    const device = await legacyDevice(download, opened, 'jia');
    const storage = memoryStorage();
    legacyLedger(storage, opened, device.branches);
    const tasks = await upgraded(device.factory, storage);
    await tasks.enterSpace(scope, download);
    await tasks.locate(scope, { remote: mine(space) });

    const fetched = await tasks.prepare(contextOf('bing'), space.state.tasks['bing'], download);
    expect(fetched).toMatchObject({
      localHead: bing.head,
      remoteHead: bing.head,
      registered: true,
      saved: 0,
      unpushed: 0
    });
    expect(fetched.commits).toEqual([
      {
        id: bing.head,
        parentId: bing.base,
        authorId: space.store.record(bing.head)!.authorId,
        message: '丙',
        synced: true
      }
    ]);
    expect(fetched.branchId).toBe(device.branches['bing']);
    expect(await tasks.database!.branchIds()).toContain(device.branches['bing']);

    const back = await tasks.prepare(contextOf('jia'), space.state.tasks['jia'], download);
    expect(back).toMatchObject({ branchId: device.branches['jia'], saved: 2 });
    const version = await tasks.commit(contextOf('jia'), '甲');
    const next = await tasks.nextUpload(contextOf('jia'));
    expect(next?.upload).toMatchObject({ expectedHead: jia.head, head: version, register: null });
    const accepted = await act(admin, { ...uploadCommand('jia', next!.upload, next!.commits) });
    const synced = await tasks.acknowledge(
      contextOf('jia'),
      next!.upload.operationId,
      String(accepted['head']),
      tasks.epoch
    );
    expect(synced).toMatchObject({ remoteHead: version, unpushed: 0, saved: 0 });
    expect(space.state.tasks['jia'].head).toBe(version);
    expect(space.store.record(version!)!.parentIds).toEqual([jia.head]);
    expect(space.store.record(jia.head)!.parentIds).toEqual([jia.base]);
  });

  it('升级后空的已合并分支回主干，未合并分支保持原位置（ADMIN-US-274）', async () => {
    const { space, act, download } = await workspace();
    const ding = await legacyTask(space, act, 'ding', '丁');
    const bing = await legacyTask(space, act, 'bing', '丙');
    await legacyMerged(space, act, 'ding');
    const shared = Object.values((await space.records(admin)).records).map(row => row.fields['name']);
    expect(shared).toEqual(['丁的分类']);
    for (const stopAt of ['ding', 'bing']) {
      const opened = [{ task: ding }, { task: bing }];
      const device = await legacyDevice(download, opened, stopAt);
      const storage = memoryStorage();
      legacyLedger(storage, opened, device.branches);
      const tasks = await upgraded(device.factory, storage);
      await tasks.enterSpace(scope, download);
      tasks.ledger.rememberRemoteBranches(scope, [
        { id: 'ding', name: '丁', state: 'merged' },
        { id: 'bing', name: '丙', state: 'pushed' }
      ]);
      const view = await tasks.locate(scope, { remote: mine(space) });
      if (stopAt === 'ding') {
        expect(view).toMatchObject({ nameSource: 'unnamed', registered: false, base: space.state.head, saved: 0 });
        expect(Object.values(await categories(tasks.database!)).map(row => row.fields['name'])).toEqual(shared);
      } else {
        expect(view).toMatchObject({ branchId: device.branches['bing'], name: '丙', registered: true, saved: 0 });
        expect(tasks.ledger.read(contextOf('ding'))?.legacyCountPending).toBe(true);
      }
      await tasks.logout();
    }
  });
});

describe('找回的分支上已存成、未上传的版本（旧账本 uploads 里的那批）', () => {
  it('旧版尚未发出的上传保留原幂等键与版本（ADMIN-US-274 AC#2）', async () => {
    const { space, act, download } = await workspace();
    const jia = await legacyTask(space, act, 'jia', '甲');
    const opened = [{ task: jia, commit: ['存成的版本'], saved: ['之后的修改'] }];
    const device = await legacyDevice(download, opened, 'jia');
    const storage = memoryStorage();
    const old: LegacyUpload = {
      operationId: 'old-op',
      expectedHead: jia.head,
      head: device.local['jia'],
      createdAt: 1
    };
    legacyLedger(storage, opened, device.branches, { jia: [old] });
    const tasks = await upgraded(device.factory, storage);
    await tasks.enterSpace(scope, download);
    const view = await tasks.locate(scope, { remote: mine(space) });
    expect(view).toMatchObject({ registered: true, remoteHead: jia.head, saved: 1, unpushed: 1, uploads: [{ ...old, register: null }] });
    expect(view.commits.map(commit => [commit.id, commit.synced])).toEqual([
      [device.local['jia'], false],
      [jia.head, true]
    ]);
    const next = await tasks.nextUpload(contextOf('jia'));
    expect(next?.upload).toMatchObject({ expectedHead: jia.head, head: device.local['jia'], register: null });
    expect(next?.upload.operationId).toBe('old-op');
    await act(admin, { ...uploadCommand('jia', next!.upload, next!.commits) });
    expect(space.state.tasks['jia'].head).toBe(device.local['jia']);
    expect(storage.getItem(legacyLedgerKey(admin.id))).toBeNull();
  });

  it('旧版本发出过、服务端已接受、回执没确认：云端头就是本机的那个版本，未推送 0，不再上传、不多出版本', async () => {
    const { space, act, download } = await workspace();
    const jia = await legacyTask(space, act, 'jia', '甲');
    const opened = [{ task: jia, commit: ['已被接受的版本'], saved: ['之后的修改'] }];
    const device = await legacyDevice(download, opened, 'jia');
    const commits = parseCommits(device.exported!.commits.map(serializeCommitExchangeRecord));
    await act(admin, { type: 'upload', register: null, taskId: 'jia', expectedHead: jia.head, commits });
    const storage = memoryStorage();
    const old: LegacyUpload = {
      operationId: 'old-op',
      expectedHead: jia.head,
      head: device.local['jia'],
      createdAt: 1
    };
    legacyLedger(storage, opened, device.branches, { jia: [old] });
    const tasks = await upgraded(device.factory, storage);
    await tasks.enterSpace(scope, download);
    const view = await tasks.locate(scope, { remote: mine(space) });
    expect(view).toMatchObject({ registered: true, remoteHead: device.local['jia'], saved: 1, unpushed: 0 });
    await tasks.commit(contextOf('jia'), '甲');
    const next = await tasks.nextUpload(contextOf('jia'));
    expect(next?.upload.expectedHead).toBe(device.local['jia']);
    expect(next?.commits).toHaveLength(1);
  });

  it('云端头不在本机分支上时保留旧账本已确认的头，推送仍做分叉校验', async () => {
    const { space, act, download } = await workspace();
    const jia = await legacyTask(space, act, 'jia', '甲');
    const opened = [{ task: jia, saved: ['本机的修改'] }];
    const device = await legacyDevice(download, opened, 'jia');
    const elsewhere = taskCommit({
      id: uuidv7(),
      parent: jia.head,
      authorId: admin.id,
      message: '另一台设备',
      changes: []
    });
    await act(admin, { type: 'upload', register: null, taskId: 'jia', expectedHead: jia.head, commits: [elsewhere] });
    const storage = memoryStorage();
    legacyLedger(storage, opened, device.branches);
    const tasks = await upgraded(device.factory, storage);
    await tasks.enterSpace(scope, download);
    const view = await tasks.locate(scope, { remote: mine(space) });
    expect(view).toMatchObject({ name: '甲', registered: true, base: jia.base, remoteHead: jia.head, saved: 1 });
  });
});

/** 控制器用例里每个作用域一个内存团队库：同一作用域重开拿到同一个（像浏览器里同名的库）。 */
function memoryDatabases() {
  const opened = new Map<string, MemoryTeamDatabase>();
  return async (target: TeamScope) => {
    const key = JSON.stringify([target.userId, target.teamId, target.appId]);
    const database = opened.get(key) ?? new MemoryTeamDatabase(target);
    database.closed = false;
    opened.set(key, database);
    return database;
  };
}
const alice: Identity = { id: 'alice', email: 'alice@example.test', verified: true };
const bob: Identity = { id: 'bob', email: 'bob@example.test', verified: true };
const carol: Identity = { id: 'carol', email: 'carol@example.test', verified: true };
const space0 = { teamId: 'team', appId: 'assets', name: 'Team' };
const controllers: CollaborationController[] = [];
/**
 * 升级后的控制器（alice 登录、还没进入空间）：命令与团队页都走内存服务端，下发经 {@link memoryDownload}；账本存储里只有
 * 升级前留下的键。
 */
async function controllerOn(space: MemoryWorkspace) {
  vi.stubGlobal('navigator', { onLine: true });
  vi.stubGlobal('localStorage', memoryStorage());
  vi.stubGlobal('sessionStorage', memoryStorage());
  const storage = memoryStorage();
  const open = memoryDatabases();
  const controller = new CollaborationController('/test', open, new TaskLedger(storage), undefined, () => undefined);
  controllers.push(controller);
  controller.user = alice;
  await controller.tasks.login(alice.id);
  const send = vi
    .spyOn(controller.api, 'command')
    .mockImplementation(async (_workspace, command) =>
      space.run(alice, command, { now: Date.now(), id: () => crypto.randomUUID() })
    );
  vi.spyOn(controller.reader, 'team').mockImplementation(async () => teamPageOf(teamSummary(space.state, alice)));
  vi.spyOn(controller.reader, 'receipt').mockResolvedValue({ status: 'unknown' });
  vi.spyOn(controller.reader, 'schema').mockResolvedValue(assetSchema);
  const download = memoryDownload(space);
  vi.spyOn(controller.reader, 'exchange').mockImplementation(async (_workspace, branch, known) =>
    download(branch, known)
  );
  const database = (await open({ userId: alice.id, teamId: 'team', appId: 'assets' })) as MemoryTeamDatabase;
  return { controller, storage, send, download, database };
}
afterEach(() => {
  controllers.splice(0).forEach(controller => controller.dispose());
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});
/**
 * 在内存团队库的当前分支上保存一条分类：桩的 `edit()` 记的是测试实体，服务端不收；这里记一条资产实体的新增单元，推送时服务端照常校验。
 */
function saveInMemory(database: MemoryTeamDatabase, name: string): void {
  const [change] = diffAssets({}, { [uuidv7()]: { entity: 'AssetCategory', fields: { name } } });
  const branch = database.branch();
  branch.entries.push({ ...change, unitId: uuidv7(), transactionId: null, origin: 'local' });
  branch.workingTreeRevision++;
}
/** 内存团队库上造升级前的本机：逐个按旧版本的做法打开任务，停在 `stopAt` 上并保存 `edits` 条修改，写出旧账本。 */
async function legacyMemory(
  device: Awaited<ReturnType<typeof controllerOn>>,
  tasks: readonly Task[],
  stopAt: string,
  edits = 0
) {
  const branches: Record<string, string> = {};
  for (const task of tasks) branches[task.id] = await legacyTaskBranch(device.database, task, device.download);
  await device.database.switchBranch(branches[stopAt]);
  for (let index = 0; index < edits; index++) device.database.edit();
  const ledger = writeLegacyLedger(
    device.storage,
    alice.id,
    tasks.map(task => legacyTaskEntry(contextOf(task.id, alice.id), task, branches[task.id]))
  );
  return { branches, ledger };
}

describe('升级后的芯片下拉：存量分支的名称与状态取自云端（控制器）', () => {
  it('停在甲：甲已推送、已取回；乙审核中、丙已推送，都标未取回；我名下的分支数与云端一致，没有重复的「找回的修改」；不发命令（AC#1）', async () => {
    const { space, act } = await workspace(alice);
    const jia = await legacyTask(space, act, 'jia', '甲', alice);
    await legacyTask(space, act, 'yi', '乙', alice);
    await legacyPr(act, 'yi', 'review', alice);
    const bing = await legacyTask(space, act, 'bing', '丙', alice);
    const device = await controllerOn(space);
    const { branches, ledger } = await legacyMemory(device, [jia, bing], 'jia', 2);
    const before = cloud(space);
    await device.controller.selectWorkspace(space0);
    expect(device.controller.task).toMatchObject({
      context: { taskId: 'jia' },
      name: '甲',
      registered: true,
      branchId: branches['jia'],
      saved: 2,
      unpushed: 0
    });
    const menu = device.controller.branchMenu();
    expect(menu).toEqual([
      { id: 'bing', name: '丙', state: 'pushed', unpushed: 0, fetched: false },
      { id: 'yi', name: '乙', state: 'in-review', unpushed: 0, fetched: false },
      { id: 'jia', name: '甲', state: 'pushed', unpushed: 0, fetched: true }
    ]);
    expect(menu).toHaveLength(mine(space, alice.id).length);
    expect(device.send).not.toHaveBeenCalled();
    expect(cloud(space)).toEqual(before);
    expect(device.storage.getItem(legacyLedgerKey(alice.id))).toBe(ledger);
  });

  it('损坏的旧账本只挂回唯一匹配的分支，导出两份歧义副本而不重新取回（ADMIN-US-274 AC#7）', async () => {
    const { space, act } = await workspace(alice);
    const jia = await legacyTask(space, act, 'jia', '甲', alice);
    const yi = await legacyTask(space, act, 'yi', '乙', alice);
    const bing = await legacyTask(space, act, 'bing', '丙', alice);
    await legacyTask(space, act, 'ding', '丁', alice);
    const device = await controllerOn(space);
    const first = await legacyTaskBranch(device.database, jia, device.download);
    await device.database.switchBranch(first);
    saveInMemory(device.database, '甲保留');
    await legacyTaskBranch(device.database, yi, device.download);
    for (const name of ['丙一', '丙二']) {
      const branch = await legacyTaskBranch(device.database, bing, device.download);
      await device.database.switchBranch(branch);
      saveInMemory(device.database, name);
    }
    const broken = '[{"context":';
    const key = legacyLedgerKey(alice.id);
    device.storage.setItem(key, broken);
    await device.controller.tasks.login(alice.id);
    await device.controller.selectWorkspace(space0);
    expect(device.controller.branchMenu()).toEqual(expect.arrayContaining([
      expect.objectContaining({ id: 'jia', fetched: true, unpushed: 1 }),
      expect.objectContaining({ id: 'yi', fetched: true, unpushed: 0 }),
      expect.objectContaining({ id: 'bing', fetched: true, unclaimedCopies: 2 }),
      expect.objectContaining({ id: 'ding', fetched: false })
    ]));
    const active = await device.database.currentBranch();
    const exportRows = await device.controller.exportLegacyChanges();
    expect(exportRows.map(branch => branch.rows[0]?.after?.['name']).sort()).toEqual(['丙一', '丙二']);
    await expect(device.controller.openTask('bing')).rejects.toMatchObject({ code: 'conflict' });
    expect(await device.database.currentBranch()).toBe(active);
    expect(device.storage.getItem(key)).toBe(broken);
    expect([...device.storage.keys()].some(name => name.startsWith(`${key}:damaged:`))).toBe(true);
  });

  it('已有 15 条已合并分支时只核对另外 5 条分支（ADMIN-US-274 AC#11）', async () => {
    const { space, act } = await workspace(alice);
    const tasks = [];
    for (let index = 0; index < 20; index++) {
      const task = await legacyTask(space, act, `legacy-${index}`, `旧分支 ${index}`, alice);
      tasks.push(task);
      if (index < 15) await legacyMerged(space, act, task.id, alice);
    }
    const device = await controllerOn(space);
    const { branches } = await legacyMemory(device, tasks, tasks[19].id);
    await device.controller.tasks.login(alice.id);
    const switched = vi.spyOn(device.database, 'switchBranch');
    await device.controller.selectWorkspace(space0);
    const checked = device.controller.tasks.ledger.list(alice.id).filter(entry => !entry.legacyCountPending);
    expect(checked.map(entry => entry.context.taskId).sort()).toEqual(tasks.slice(15).map(task => task.id));
    for (const task of tasks.slice(0, 15)) expect(switched).not.toHaveBeenCalledWith(branches[task.id]);
    expect(device.controller.branchMenu().filter(branch => branch.countPending)).toHaveLength(15);
  });

  it('停在已合并的丁：位置是「主干」，丁在下拉里是已合并（只读、进「已合并」分组），丙标未取回（AC#3）', async () => {
    const { space, act } = await workspace(alice);
    const ding = await legacyTask(space, act, 'ding', '丁', alice);
    const bing = await legacyTask(space, act, 'bing', '丙', alice);
    await legacyMerged(space, act, 'ding', alice);
    const device = await controllerOn(space);
    await legacyMemory(device, [ding, bing], 'ding');
    await device.controller.selectWorkspace(space0);
    expect(device.controller.task).toMatchObject({ nameSource: 'unnamed', saved: 0, base: space.state.head });
    expect(device.controller.branchMenu()).toEqual([
      { id: 'bing', name: '丙', state: 'pushed', unpushed: 0, fetched: false },
      { id: 'ding', name: '丁', state: 'merged', unpushed: 0, fetched: false }
    ]);
  });

  it('两条变更请求：草稿的来源分支为已推送，待审核的为审核中；讨论、批准与退回修改原样；在待审核那条的分支上取回再推送，变更请求指向新版本（AC#4）', async () => {
    const { space, act } = await workspace(alice, 'default');
    for (const reviewer of [bob, carol])
      space.state.members[reviewer.id] = {
        ...reviewer,
        permissions: [...rolePresets.reviewer],
        generation: 1,
        active: true
      };
    await legacyTask(space, act, 'wu', '戊', alice);
    const draft = await legacyPr(act, 'wu', 'draft', alice);
    const ji = await legacyTask(space, act, 'ji', '己', alice);
    const review = await legacyPr(act, 'ji', 'review', alice);
    await act(bob, {
      type: 'thread',
      id: 'ji-thread',
      prId: review,
      candidateId: null,
      recordId: null,
      field: null,
      body: '数量再核对一下',
      required: false,
      mentions: []
    });
    for (const [reviewer, decision] of [
      [bob, 'approve'],
      [carol, 'request_changes']
    ] as const)
      await act(reviewer, {
        type: 'review',
        prId: review,
        candidateId: space.state.prs[review].candidateId,
        expectedSource: ji.head,
        decision,
        reason: decision === 'approve' ? '' : '价格要再核对',
        expectedRevision: 0
      });
    const reviews = structuredClone(space.state.reviews);
    const threads = structuredClone(space.state.threads);
    const device = await controllerOn(space);
    await legacyMemory(device, [ji], 'ji');
    const before = cloud(space);
    await device.controller.selectWorkspace(space0);
    expect(space.state.prs[draft].status).toBe('draft');
    expect(device.controller.branchMenu()).toEqual([
      { id: 'ji', name: '己', state: 'in-review', unpushed: 0, fetched: false },
      { id: 'wu', name: '戊', state: 'pushed', unpushed: 0, fetched: false }
    ]);
    expect(cloud(space)).toEqual(before);
    expect(space.state.reviews).toEqual(reviews);
    expect(space.state.threads).toEqual(threads);

    await device.controller.switchBranch('ji');
    expect(device.controller.task).toMatchObject({ context: { taskId: 'ji' }, localHead: ji.head, unpushed: 0 });
    saveInMemory(device.database, '再推送的分类');
    await device.controller.refreshTask();
    expect(device.controller.task?.saved).toBe(1);
    expect(await device.controller.commitConfirmed('己', await device.database.tree.status())).toBe('committed');
    await device.controller.uploadVersions();
    const head = space.state.tasks['ji'].head;
    expect(head).not.toBe(ji.head);
    expect(space.state.prs[review].status).toBe('review');
    expect(space.state.candidates[space.state.prs[review].candidateId!].source).toBe(head);
    expect(space.state.threads['ji-thread']).toEqual(threads['ji-thread']);
    expect(space.state.reviews.slice(0, reviews.length)).toEqual(reviews);
  });
});
