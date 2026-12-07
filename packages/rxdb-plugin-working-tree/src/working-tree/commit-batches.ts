/**
 * @fileoverview 超限拆分（US-324）：工作树的净变更超过单个提交的上限时，按序拆成几个连续提交。
 *
 * @remarks
 * 调用方只给上限（条数，可选的估算字节数），**不挑子集**——epic-006 裁决过「无选择性提交」，平台按依赖把整棵工作树排好，
 * 再按上限切段，最后一个提交之后工作树为空。
 *
 * 外键决定引用何时可以建立或移除。唯一键转让时，先提交释放旧值的修改或删除，再提交接手该值的行。
 * 没有依赖的条目仍按新建、修改、删除分组。若没有可以先写的条目，拒绝拆分以免写出不成立的中间提交。
 *
 * **中断可续。** 每一段是独立的一个事务：拆到第 k 段中断，前 k-1 段已落库，剩余条目仍在工作树里，
 * 调用方重读状态拿到新凭据后再拆，接着拆完。每段的操作 id 由调用方的操作 id 加本段第一条条目的 id 派生，
 * 已提交的条目已离开工作树，重拆时不会撞上已有的段。
 */

import type { EntityMetadata } from '@aiao/rxdb';
import { deterministicStringify, RelationKind, RxDBError } from '@aiao/rxdb';
import type { CommitChangeUnitContent } from '../commit/change-unit.js';
import type { WorkingTreeEntry } from './working-tree-entry.entity.js';

/**
 * 单个提交的上限
 *
 * @public
 */
export interface WorkingTreeCommitLimit {
  /** 每个提交最多多少条变更单元；正整数 */
  readonly maxEntries: number;

  /**
   * 每个提交变更单元的估算字节数上限（UTF-8 编码的 JSON）；可选
   *
   * @remarks
   * 只是估算：真实的请求体还取决于使用方的交换编码。单条变更单元本身就超过它时整次拒绝。
   */
  readonly maxBytes?: number;
}

/**
 * 拆分出的一个提交
 *
 * @public
 */
export interface WorkingTreeCommitBatch {
  /** 这个提交的 id */
  readonly commitId: string;

  /** 这个提交里的变更单元数 */
  readonly changeSetCount: number;
}

/** 按命名空间与实体名取元数据；本库没注册时为 `undefined` */
export type WorkingTreeEntityMetadataSource = (namespace: string, entity: string) => EntityMetadata | undefined;

/** 一行在本次排序里的身份 */
const rowKey = (namespace: string, entity: string, entityId: unknown): string =>
  `${namespace}:${entity}:${String(entityId)}`;

/**
 * 校验上限
 *
 * @throws {@link RxDBError} 条数不是正整数，或字节数给了却不是正数
 */
export const assertCommitLimit = (limit: WorkingTreeCommitLimit): void => {
  if (!Number.isSafeInteger(limit.maxEntries) || limit.maxEntries < 1) {
    throw new RxDBError(`拆分提交的条数上限必须是正整数，收到 ${String(limit.maxEntries)}`);
  }
  if (limit.maxBytes !== undefined && !(limit.maxBytes > 0)) {
    throw new RxDBError(`拆分提交的字节上限必须是正数，收到 ${String(limit.maxBytes)}`);
  }
};

type RowValues = Readonly<Record<string, unknown>>;
type Operation = WorkingTreeEntry['operation'];

const operationOrder = ['insert', 'update', 'delete'] as const;

interface BatchRow {
  readonly entry: WorkingTreeEntry;
  readonly before: RowValues | null;
  readonly after: RowValues | null;
}

const referencesOf = (metadata: EntityMetadata, values: RowValues | null): string[] =>
  metadata.foreignKeyRelations.flatMap(relation => {
    const value = values?.[`${relation.name}Id`];
    return value == null ? [] : [rowKey(relation.mappedNamespace ?? metadata.namespace, relation.mappedEntity, value)];
  });

interface UniqueKey {
  readonly fields: readonly string[];
  readonly normalized: boolean;
}

const uniqueKeysOf = (metadata: EntityMetadata): UniqueKey[] => [
  ...[...metadata.propertyMap.values()]
    .filter(property => property.unique)
    .map(property => ({ fields: [property.name], normalized: false })),
  ...metadata.foreignKeyRelations
    .filter(relation => relation.kind === RelationKind.ONE_TO_ONE || ('unique' in relation && relation.unique))
    .map(relation => ({ fields: [`${relation.name}Id`], normalized: false })),
  ...[...metadata.indexMap.values()]
    .filter(index => index.unique && index.where === undefined)
    .map(index => ({
      fields: index.properties?.length ? index.properties : [index.name],
      normalized: index.normalized === true
    }))
];

const uniqueValueOf = (row: RowValues | null, key: UniqueKey): string | undefined => {
  if (!row || key.fields.some(field => !Object.hasOwn(row, field))) return undefined;
  const values = key.fields.map(field => row[field]);
  if (!key.normalized && values.some(value => value == null)) return undefined;
  return deterministicStringify(key.normalized ? values.map(value => String(value ?? '').toLowerCase()) : values);
};

const keyTransitions = (row: BatchRow, keys: readonly UniqueKey[]) =>
  keys.flatMap(key => {
    const before = uniqueValueOf(row.before, key);
    const after = uniqueValueOf(row.after, key);
    if (before === after) return [];
    const identity = [row.entry.namespace, row.entry.entity, key.fields, key.normalized];
    return [
      {
        released: before === undefined ? undefined : JSON.stringify([...identity, before]),
        claimed: after === undefined ? undefined : JSON.stringify([...identity, after])
      }
    ];
  });

interface DependencyNode {
  readonly entry: WorkingTreeEntry;
  readonly dependents: Set<DependencyNode>;
  readonly previousBatch: Set<WorkingTreeEntry>;
  remaining: number;
}

const addPrerequisite = (node: DependencyNode | undefined, prerequisite: DependencyNode | undefined): void => {
  if (!node || !prerequisite || node === prerequisite || prerequisite.dependents.has(node)) return;
  prerequisite.dependents.add(node);
  node.remaining++;
};

const orderNodes = (nodes: readonly DependencyNode[]): WorkingTreeEntry[] => {
  const ready: Record<Operation, DependencyNode[]> = { insert: [], update: [], delete: [] };
  const next: Record<Operation, number> = { insert: 0, update: 0, delete: 0 };
  for (const node of nodes) if (node.remaining === 0) ready[node.entry.operation].push(node);
  const ordered: WorkingTreeEntry[] = [];
  for (;;) {
    const operation = operationOrder.find(key => next[key] < ready[key].length);
    if (!operation) break;
    const node = ready[operation][next[operation]++];
    ordered.push(node.entry);
    for (const dependent of node.dependents) {
      if (--dependent.remaining === 0) ready[dependent.entry.operation].push(dependent);
    }
  }
  if (ordered.length !== nodes.length) {
    throw new RxDBError('工作树存在循环引用或唯一键循环转让，无法拆成依赖顺序有效的提交');
  }
  return ordered;
};

/**
 * 按外键和唯一键的行级依赖排列工作树条目。
 *
 * @param entries - 当前分支的工作树
 * @param metadataOf - 按命名空间与实体名取元数据
 * @param currentOf - 需要补齐复合键时已读出的当前行
 * @returns 依赖排在接手其数据的条目前的顺序
 * @throws {@link RxDBError} 条目的依赖成环
 */
export const planCommitBatches = (
  entries: readonly WorkingTreeEntry[],
  metadataOf: WorkingTreeEntityMetadataSource,
  currentOf: (entry: WorkingTreeEntry) => RowValues | undefined = () => undefined
) => {
  const nodes: DependencyNode[] = entries.map(entry => ({
    entry,
    dependents: new Set(),
    previousBatch: new Set(),
    remaining: 0
  }));
  const keyed = (operation: Operation) =>
    new Map(
      nodes
        .filter(node => node.entry.operation === operation)
        .map(node => {
          const { namespace, entity, entityId } = node.entry;
          return [rowKey(namespace, entity, entityId), node];
        })
    );
  const inserts = keyed('insert');
  const deletes = keyed('delete');
  const releases = new Map<string, DependencyNode>();
  const claims: [string, DependencyNode][] = [];
  const keysByMetadata = new Map<EntityMetadata, UniqueKey[]>();
  for (const node of nodes) {
    const { entry } = node;
    const metadata = metadataOf(entry.namespace, entry.entity);
    if (!metadata) continue;
    const current = currentOf(entry);
    const before = entry.inversePatch === null ? null : { ...current, ...entry.inversePatch };
    const after = entry.patch === null ? null : { ...current, ...entry.patch };
    for (const key of referencesOf(metadata, after)) addPrerequisite(node, inserts.get(key));
    for (const key of referencesOf(metadata, before)) addPrerequisite(deletes.get(key), node);
    const uniqueKeys = keysByMetadata.get(metadata) ?? uniqueKeysOf(metadata);
    keysByMetadata.set(metadata, uniqueKeys);
    for (const { released, claimed } of keyTransitions({ entry, before, after }, uniqueKeys)) {
      if (released !== undefined) releases.set(released, node);
      if (claimed !== undefined) claims.push([claimed, node]);
    }
  }
  for (const [key, node] of claims) {
    const release = releases.get(key);
    addPrerequisite(node, release);
    // 重放会先插入再更新。同段有两种操作时，把释放唯一键的更新留在前一段。
    if (release?.entry.operation === 'update' && node.entry.operation === 'insert') {
      node.previousBatch.add(release.entry);
    }
  }
  return {
    ordered: orderNodes(nodes),
    previousBatch: new Map(nodes.map(node => [node.entry, node.previousBatch]))
  };
};

/** 用于测试行级依赖的次序。 */
export const orderEntriesForCommitBatches = (
  entries: readonly WorkingTreeEntry[],
  metadataOf: WorkingTreeEntityMetadataSource
): WorkingTreeEntry[] => planCommitBatches(entries, metadataOf).ordered;

/** 变更单元的估算字节数：UTF-8 编码的 JSON */
export const estimateChangeUnitBytes = (unit: CommitChangeUnitContent): number =>
  new TextEncoder().encode(JSON.stringify(unit)).length;

/**
 * 从排好序的条目里切出第一段
 *
 * @param ordered - {@link orderEntriesForCommitBatches} 排好的条目
 * @param limit - 单个提交的上限
 * @param unitOf - 条目 → 变更单元（估算字节用）
 * @param previousBatch - 必须在本段之前已完成的条目
 * @returns 第一段；条目为空时为空数组
 * @throws {@link RxDBError} 第一条变更单元自己就超过字节上限
 *
 * @public
 */
export const takeFirstCommitBatch = (
  ordered: readonly WorkingTreeEntry[],
  limit: WorkingTreeCommitLimit,
  unitOf: (entry: WorkingTreeEntry) => CommitChangeUnitContent,
  previousBatch?: ReadonlyMap<WorkingTreeEntry, ReadonlySet<WorkingTreeEntry>>
): WorkingTreeEntry[] => {
  const batch: WorkingTreeEntry[] = [];
  const included = new Set<WorkingTreeEntry>();
  let bytes = 0;
  for (const entry of ordered.slice(0, limit.maxEntries)) {
    if ([...(previousBatch?.get(entry) ?? [])].some(prerequisite => included.has(prerequisite))) break;
    const size = limit.maxBytes === undefined ? 0 : estimateChangeUnitBytes(unitOf(entry));
    if (limit.maxBytes !== undefined && bytes + size > limit.maxBytes) break;
    batch.push(entry);
    included.add(entry);
    bytes += size;
  }
  if (batch.length === 0 && ordered.length > 0) {
    const [first] = ordered;
    throw new RxDBError(
      `变更单元 ${first.namespace}:${first.entity}#${first.entityId} 自己就超过了单个提交的字节上限 ${String(limit.maxBytes)}，无法拆分`
    );
  }
  return batch;
};
