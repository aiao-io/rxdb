/**
 * @fileoverview 超限拆分（US-324）：工作树的净变更超过单个提交的上限时，按序拆成几个连续提交。
 *
 * @remarks
 * 调用方只给上限（条数，可选的估算字节数），**不挑子集**——epic-006 裁决过「无选择性提交」，平台按依赖把整棵工作树排好，
 * 再按上限切段，最后一个提交之后工作树为空。
 *
 * **每个中间提交单独成立。** 排序的判据是外键：
 *
 * 1. 新建排最前，被引用的行先于引用它的行（含指向自己的树、多对多中间表指向两端）；
 * 2. 修改其次：改指向的外键可能指向本批新建的行，也可能离开一条稍后要删的行；
 * 3. 删除最后，引用者先于被引用者删。
 *
 * 行级依赖按条目的 `patch`（新建、修改）或 `inversePatch`（删除）里的外键值认：外键列名是关系名加 `Id`，
 * 指向的实体取关系的 `mappedEntity`。依赖成环（两行互相引用）时环上的行按原顺序排，不保证能拆进不同提交。
 * 唯一键交换（删一行、新建一行占用同一个唯一值）跨提交时不保证单独成立：先建后删的顺序在那一刻会撞唯一键。
 *
 * **中断可续。** 每一段是独立的一个事务：拆到第 k 段中断，前 k-1 段已落库，剩余条目仍在工作树里，
 * 调用方重读状态拿到新凭据后再拆，接着拆完。每段的操作 id 由调用方的操作 id 加本段第一条条目的 id 派生，
 * 已提交的条目已离开工作树，重拆时不会撞上已有的段。
 */

import type { EntityMetadata } from '@aiao/rxdb';
import { RxDBError } from '@aiao/rxdb';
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
const rowKey = (namespace: string, entity: string, entityId: unknown): string => `${namespace}:${entity}:${String(entityId)}`;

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

/**
 * 一条条目引用的那些行（外键值指向的行身份）
 *
 * @remarks
 * 新建与修改看 `patch`（写下去的新值），删除看 `inversePatch`（删掉之前的旧值）。
 */
const referencesOf = (entry: WorkingTreeEntry, metadataOf: WorkingTreeEntityMetadataSource): string[] => {
  const metadata = metadataOf(entry.namespace, entry.entity);
  const values = (entry.operation === 'delete' ? entry.inversePatch : entry.patch) ?? {};
  if (!metadata) return [];
  return metadata.foreignKeyRelations.flatMap(relation => {
    const value = values[`${relation.name}Id`];
    if (value === null || value === undefined) return [];
    return [rowKey(relation.mappedNamespace ?? metadata.namespace, relation.mappedEntity, value)];
  });
};

/**
 * 按依赖稳定排序：`dependsOn(a, b)` 为真时 b 排在 a 前
 *
 * @remarks
 * Kahn 算法，同层按原顺序取；成环的剩余条目按原顺序接在末尾。
 */
const stableTopologicalSort = (
  entries: readonly WorkingTreeEntry[],
  prerequisitesOf: (entry: WorkingTreeEntry) => readonly WorkingTreeEntry[]
): WorkingTreeEntry[] => {
  const pending = new Map(entries.map(entry => [entry, new Set(prerequisitesOf(entry))]));
  const ordered: WorkingTreeEntry[] = [];
  for (let ready = nextReady(pending); ready; ready = nextReady(pending)) {
    ordered.push(ready);
    pending.delete(ready);
    for (const prerequisites of pending.values()) prerequisites.delete(ready);
  }
  return [...ordered, ...pending.keys()];
};

/** 第一条没有未排前置的条目 */
const nextReady = (pending: Map<WorkingTreeEntry, Set<WorkingTreeEntry>>): WorkingTreeEntry | undefined =>
  [...pending].find(([, prerequisites]) => prerequisites.size === 0)?.[0];

/**
 * 把整棵工作树排成「每一段前缀都单独成立」的顺序
 *
 * @param entries - 当前分支的全部条目，按捕获顺序
 * @param metadataOf - 按命名空间与实体名取元数据
 * @returns 新建（被引用者在前）→ 修改 → 删除（引用者在前）
 *
 * @public
 */
export const orderEntriesForCommitBatches = (
  entries: readonly WorkingTreeEntry[],
  metadataOf: WorkingTreeEntityMetadataSource
): WorkingTreeEntry[] => {
  const byOperation = (operation: WorkingTreeEntry['operation']) => entries.filter(entry => entry.operation === operation);
  const inserts = byOperation('insert');
  const deletes = byOperation('delete');
  const keyed = (rows: readonly WorkingTreeEntry[]) =>
    new Map(rows.map(entry => [rowKey(entry.namespace, entry.entity, entry.entityId), entry]));
  const insertsByKey = keyed(inserts);
  const deletesByKey = keyed(deletes);
  const referencedIn = (entry: WorkingTreeEntry, rows: Map<string, WorkingTreeEntry>) =>
    referencesOf(entry, metadataOf).flatMap(key => rows.get(key) ?? []).filter(target => target !== entry);
  // 删除：引用者先删，所以被引用者的前置是引用它的那些删除
  const referrersOf = new Map<WorkingTreeEntry, WorkingTreeEntry[]>();
  for (const entry of deletes) {
    for (const target of referencedIn(entry, deletesByKey)) referrersOf.set(target, [...(referrersOf.get(target) ?? []), entry]);
  }
  return [
    ...stableTopologicalSort(inserts, entry => referencedIn(entry, insertsByKey)),
    ...byOperation('update'),
    ...stableTopologicalSort(deletes, entry => referrersOf.get(entry) ?? [])
  ];
};

/** 变更单元的估算字节数：UTF-8 编码的 JSON */
export const estimateChangeUnitBytes = (unit: CommitChangeUnitContent): number =>
  new TextEncoder().encode(JSON.stringify(unit)).length;

/**
 * 从排好序的条目里切出第一段
 *
 * @param ordered - {@link orderEntriesForCommitBatches} 排好的条目
 * @param limit - 单个提交的上限
 * @param unitOf - 条目 → 变更单元（估算字节用）
 * @returns 第一段；条目为空时为空数组
 * @throws {@link RxDBError} 第一条变更单元自己就超过字节上限
 *
 * @public
 */
export const takeFirstCommitBatch = (
  ordered: readonly WorkingTreeEntry[],
  limit: WorkingTreeCommitLimit,
  unitOf: (entry: WorkingTreeEntry) => CommitChangeUnitContent
): WorkingTreeEntry[] => {
  const batch: WorkingTreeEntry[] = [];
  let bytes = 0;
  for (const entry of ordered.slice(0, limit.maxEntries)) {
    const size = limit.maxBytes === undefined ? 0 : estimateChangeUnitBytes(unitOf(entry));
    if (limit.maxBytes !== undefined && bytes + size > limit.maxBytes) break;
    batch.push(entry);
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
