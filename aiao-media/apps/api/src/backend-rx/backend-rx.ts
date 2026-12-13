import {
  AiaoRx,
  SyncType,
  type EntitySyncOverride,
  type EntityType,
  type MigrationType,
  type SyncOptions
} from '@aiao/rx';
import { AiaoRxAdapterPGlite } from '@aiao/rx-adapter-pglite';
import { AiaoRxAdapterSupabase } from '@aiao/rx-adapter-supabase';
import { aiaoRxPluginHistory } from '@aiao/rx-plugin-history';
import { aiaoRxPluginQueryCache } from '@aiao/rx-plugin-querycache';
import { aiaoRxPluginSync } from '@aiao/rx-plugin-sync';
import { aiaoRxPluginWorkingTree } from '@aiao/rx-plugin-working-tree';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { createHash, randomUUID } from 'node:crypto';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import {
  assertBackendAiaoRxAuth,
  BackendAiaoRxAccessError,
  isBackendServiceKey,
  type BackendAiaoRxAuth
} from './backend-rx-auth.ts';

type AiaoRxSupabaseClient = NonNullable<ConstructorParameters<typeof AiaoRxAdapterSupabase>[1]['client']>;

export { assertBackendAiaoRxAuth, BackendAiaoRxAuthProvider } from './backend-rx-auth.ts';
export type { BackendAiaoRxAuth } from './backend-rx-auth.ts';

export interface BackendAiaoRxOptions {
  dbName: string;
  entities: EntityType[];
  supabaseUrl: string;
  supabaseAnonKey: string;
  auth: BackendAiaoRxAuth;
  /** 为业务实体启用固定工作区过滤，避免后台节点把其他工作区带入本地库。 */
  workspaceId?: string;
  /** 默认所有传入实体都按 workspaceId 过滤；传入该列表可显式收窄范围。 */
  workspaceScopedEntities?: readonly EntityType[];
  /** 后台需要使用 branch/commit 时启用工作树能力。 */
  enableWorkingTree?: boolean;
  store?: 'memory' | 'idb';
  /** Node 持久副本根目录，同一副本由一个服务进程独占。 */
  dataRoot?: string;
  rlsTables?: Array<{ schema?: string; table: string }>;
  /** 既有本地库使用的业务表迁移。 */
  migrations?: MigrationType[];
  /** 显式同步计划；给出时替代按 workspaceId 生成的默认计划，例如配置同步白名单。 */
  syncPlan?: { sync: SyncOptions; syncOverrides?: readonly EntitySyncOverride[] };
}

/** 配置同步节点需要 RLS 自检的远端表。 */
export const BACKEND_CONFIG_RLS_TABLES: ReadonlyArray<{ schema: string; table: string }> = Object.freeze([
  { schema: 'public', table: 'media_prompt_templates' },
  { schema: 'public', table: 'media_provider_policies' },
  { schema: 'public', table: 'media_platform_models' },
  { schema: 'public', table: 'media_config_projection_commits' },
  { schema: 'public', table: 'media_config_projection_changes' }
]);

export interface BackendAiaoRxSession {
  readonly db: AiaoRx;
  readonly supabase: SupabaseClient;
  assertSyncAccess(): Promise<void>;
  close(): Promise<void>;
}

export function createBackendSupabaseHeaders(anonKey: string, accessToken: string): Record<string, string> {
  if (!anonKey || anonKey.includes('service_role') || anonKey.includes('secret') || isBackendServiceKey(anonKey))
    throw new Error('publishable Supabase key is required');
  return { apikey: anonKey, authorization: `Bearer ${accessToken}` };
}

/** 校验工作区 ID，避免把任意用户输入拼进同步过滤条件。 */
export function assertBackendWorkspaceId(value: string): string {
  const normalized = value.trim();
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(normalized)) {
    throw new Error('workspaceId must be a UUID');
  }
  return normalized;
}

/** 为后台同步节点生成普通 JWT 可用的同步配置。 */
export function createBackendAiaoRxSyncConfig(
  options: Pick<BackendAiaoRxOptions, 'entities' | 'workspaceId' | 'workspaceScopedEntities'>
): { sync: SyncOptions; syncOverrides?: readonly { entity: EntityType; sync: SyncOptions }[] } {
  const sync: SyncOptions = {
    type: SyncType.Full,
    local: { adapter: 'pglite' },
    remote: { adapter: 'supabase' }
  };
  if (!options.workspaceId) return { sync };

  const workspaceId = assertBackendWorkspaceId(options.workspaceId);
  const entities = options.workspaceScopedEntities ?? options.entities;
  const syncOverrides = entities.map(entity => ({
    entity,
    sync: {
      type: SyncType.Filter,
      local: { adapter: 'pglite' },
      remote: {
        adapter: 'supabase',
        filter: () => ({
          combinator: 'and' as const,
          rules: [{ field: 'workspaceId', operator: '=' as const, value: workspaceId }]
        })
      }
    } satisfies SyncOptions
  }));
  return { sync, syncOverrides };
}

function supabaseUrl(value: string): string {
  const url = new URL(value);
  const loopback = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
  if (
    !(url.protocol === 'https:' || (url.protocol === 'http:' && loopback)) ||
    url.username ||
    url.password ||
    url.pathname !== '/' ||
    url.search ||
    url.hash
  )
    throw new Error('Supabase URL is invalid');
  return url.origin;
}

function usesQueryCache(plan: { sync: SyncOptions; syncOverrides?: readonly EntitySyncOverride[] }): boolean {
  return (
    plan.sync.type === SyncType.QueryCache ||
    (plan.syncOverrides ?? []).some(item => item.sync.type === SyncType.QueryCache)
  );
}

function acquireReplica(lease: DatabaseSync): string {
  lease.exec(
    'PRAGMA locking_mode=EXCLUSIVE; BEGIN EXCLUSIVE; CREATE TABLE IF NOT EXISTS replica (singleton INTEGER PRIMARY KEY CHECK(singleton=1), client_id TEXT NOT NULL)'
  );
  lease.prepare('INSERT OR IGNORE INTO replica VALUES (1, ?)').run(randomUUID());
  const clientId = lease.prepare('SELECT client_id FROM replica WHERE singleton=1').get()?.['client_id'];
  if (typeof clientId !== 'string' || !clientId) throw new Error('backend AiaoRx replica identity is missing');
  lease.exec('COMMIT');
  return clientId;
}

export async function openBackendAiaoRx(options: BackendAiaoRxOptions): Promise<BackendAiaoRxSession> {
  const auth = { ...options.auth };
  assertBackendAiaoRxAuth(auth);
  if (options.dataRoot !== undefined && (!options.dataRoot.trim() || options.store))
    throw new Error('dataRoot requires a directory and cannot be combined with store');
  const syncConfig = options.syncPlan ?? createBackendAiaoRxSyncConfig(options);
  const url = supabaseUrl(options.supabaseUrl);
  const headers = createBackendSupabaseHeaders(options.supabaseAnonKey, auth.accessToken);
  const supabase = createClient(url, options.supabaseAnonKey, {
    accessToken: async () => {
      assertBackendAiaoRxAuth(auth);
      return auth.accessToken;
    },
    global: { headers }
  });
  const workspaceId = options.workspaceId === undefined ? undefined : assertBackendWorkspaceId(options.workspaceId);
  const assertSyncAccess = async () => {
    assertBackendAiaoRxAuth(auth);
    if (!workspaceId) return;
    const { data, error, status } = await supabase
      .from('media_workspaces')
      .select('id')
      .eq('id', workspaceId)
      .maybeSingle();
    if (status === 401 || status === 403 || (!error && !data))
      throw new BackendAiaoRxAccessError('backend AiaoRx workspace access denied');
    if (error) throw error;
  };

  const replicaId = JSON.stringify([url, auth.userId, workspaceId, options.dbName]);
  const root = options.dataRoot && resolve(options.dataRoot, createHash('sha256').update(replicaId).digest('hex'));
  if (root) await mkdir(root, { recursive: true, mode: 0o700 });
  const localAdapter = (database: AiaoRx) => {
    if (!root) return new AiaoRxAdapterPGlite(database, { store: options.store ?? 'memory' });
    const dataDir = resolve(root, createHash('sha256').update(database.config.dbName).digest('hex'));
    return new AiaoRxAdapterPGlite(database, { dataDir });
  };
  const db = new AiaoRx({
    dbName: options.dbName,
    ...(root ? { multiInstance: false, identity: { scope: url, subject: auth.userId } } : {}),
    context: { userId: auth.userId },
    entities: options.entities,
    migrations: options.migrations,
    sync: syncConfig.sync,
    syncOverrides: syncConfig.syncOverrides
  });
  db.use(aiaoRxPluginHistory);
  db.use(aiaoRxPluginSync);
  if (usesQueryCache(syncConfig)) db.use(aiaoRxPluginQueryCache);
  db.use(aiaoRxPluginWorkingTree, { worktrees: { adapter: localAdapter } });
  db.adapter('pglite', localAdapter);
  db.adapter(
    'supabase',
    database =>
      new AiaoRxAdapterSupabase(database, {
        client: supabase as unknown as AiaoRxSupabaseClient,
        rlsCheck: {
          failureMode: 'throw',
          tables: options.rlsTables ?? [{ schema: 'public', table: 'media_sync_records' }]
        }
      })
  );

  const lease = root ? new DatabaseSync(resolve(root, 'writer.sqlite')) : undefined;
  const close = async () => {
    try {
      await db.destroy();
      await supabase.removeAllChannels();
    } finally {
      if (lease?.isOpen) lease.close();
    }
  };
  try {
    if (lease) db.context = { userId: auth.userId, clientId: acquireReplica(lease) };
    await db.connect('pglite');
    await db.connect('supabase');
    if (options.enableWorkingTree !== false) await db.workingTree.enable();
  } catch (error) {
    await close();
    throw error;
  }
  return {
    db,
    supabase,
    assertSyncAccess,
    close
  };
}

/** {@link openBackendConfigAiaoRx} 的输入：配置同步固定实体与适配器，只需身份与工作区。 */
export type BackendConfigAiaoRxOptions = Omit<
  BackendAiaoRxOptions,
  'entities' | 'workspaceScopedEntities' | 'syncPlan' | 'rlsTables' | 'migrations'
> & {
  workspaceId: string;
};

/**
 * 打开配置同步节点：配置实体按工作区双向同步，提交投影按查询缓存读写。
 *
 * @remarks
 * 实体集合固定为领域白名单，AiaoRx 内部系统实体（含工作树提交图）由领域层拒绝进入同步。
 * 领域包使用装饰器，Node 原生类型剥离无法直接加载，因此在调用时动态导入。
 */
export async function openBackendConfigAiaoRx(options: BackendConfigAiaoRxOptions): Promise<BackendAiaoRxSession> {
  const { templateAttributionMigration, MEDIA_CONFIG_SYNC_ENTITIES, createMediaConfigSyncOptions } =
    await import('@aiao-media/domain');
  const workspaceId = assertBackendWorkspaceId(options.workspaceId);
  const plan = createMediaConfigSyncOptions({ workspaceId, adapters: { local: 'pglite', remote: 'supabase' } });
  return openBackendAiaoRx({
    ...options,
    workspaceId,
    entities: [...MEDIA_CONFIG_SYNC_ENTITIES],
    migrations: [templateAttributionMigration('postgres')],
    syncPlan: plan,
    rlsTables: BACKEND_CONFIG_RLS_TABLES.map(table => ({ ...table }))
  });
}
