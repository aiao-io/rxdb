import type { Context, LedgerStorage } from './task-ledger.js';

/**
 * 升级前的本机任务账本（ADMIN-US-251，只给测试用）：旧版本每个用户一个 `localStorage` 键，值是这个用户全部任务条目的 JSON 数组。
 * 新版本不读、不写、不删它（ADMIN-US-274 若准入才从它转换）；用例用这里的助手写出升级前的样子，再断言升级之后它原样还在。
 * 形状取自升级前最后一版 `task-ledger.ts`，不依赖新版本的类型。
 */

/** 旧账本里一次尚未确认的上传：幂等键、发出时的远端任务头、这次上传的最后一个提交与形成时间。 */
export interface LegacyUpload {
  readonly operationId: string;
  readonly expectedHead: string;
  readonly head: string;
  readonly createdAt: number;
}

/**
 * 旧账本里的一个任务：名称、共同起点、承载它的平台分支（`task/<云端标识>/<随机后缀>`）、云端已确认的头、未完成的上传、
 * 另存时带走的本机头与能否离线解锁（`locked`、`verifiedAt`）。
 */
export interface LegacyTaskEntry {
  readonly context: Context;
  readonly name: string;
  readonly base: string;
  readonly branchId: string;
  readonly remoteHead: string;
  readonly uploads: readonly LegacyUpload[];
  readonly forkArchive?: { readonly taskId: string; readonly head: string };
  readonly locked: boolean;
  readonly verifiedAt: number;
}

/**
 * 旧账本的存储键：格式版本加用户（用户标识原样拼接，不是 JSON）。
 * @param userId - 账号标识
 */
export const legacyLedgerKey = (userId: string): string => `admin-collaboration-tasks-v1:${userId}`;

/**
 * 旧账本的存储值：条目按写入顺序组成的 JSON 数组。
 * @param entries - 这个用户的全部任务条目
 */
export const legacyLedgerValue = (entries: readonly LegacyTaskEntry[]): string => JSON.stringify(entries);

/**
 * 写出一个用户升级前的旧账本。
 * @param storage - 账本用的键值存储（浏览器里是 `localStorage`）
 * @param userId - 账号标识
 * @param entries - 这个用户的全部任务条目
 * @returns 写进去的值，用例据它断言升级之后原样还在
 */
export function writeLegacyLedger(
  storage: Pick<LedgerStorage, 'setItem'>,
  userId: string,
  entries: readonly LegacyTaskEntry[]
): string {
  const value = legacyLedgerValue(entries);
  storage.setItem(legacyLedgerKey(userId), value);
  return value;
}

/**
 * 一个已在云端登记、此设备打开过的旧任务条目：解锁、联网验证过，没有未完成的上传。
 * @param context - 任务的上下文（`taskId` 是云端标识）
 * @param task - 名称、共同起点与云端已确认的头
 * @param branchId - 承载它的平台分支
 * @param uploads - 未完成的上传
 */
export function legacyTaskEntry(
  context: Context,
  task: { readonly name: string; readonly base: string; readonly head: string },
  branchId: string,
  uploads: readonly LegacyUpload[] = []
): LegacyTaskEntry {
  return {
    context,
    name: task.name,
    base: task.base,
    branchId,
    remoteHead: task.head,
    uploads,
    locked: false,
    verifiedAt: 1
  };
}
