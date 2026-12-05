/**
 * 推送的超限预检（ADMIN-US-229 步骤二）：版本一旦存成就不可拆，所以在存版本之前按单个版本的两条上限拦下。
 *
 * @remarks
 * 条目数取工作树状态的 `entryCount`；字节数把工作树明细按交换记录的单元序列化后估算，口径与 `team-tasks.ts` 的
 * `uploadChunk()` 相同（单个版本连同请求信封不超过 {@link requestBodyLimit}）。两个上限可注入，供用例调小。
 */
import { requestBodyLimit } from '../commit.js';
import { maxChanges } from '../records.js';
import { tx } from './translate.js';

/** 单个版本的两条上限。 */
export interface PushLimits {
  /** 最多多少项变更 */
  readonly changes: number;
  /** 单个请求最多多少字节（含信封） */
  readonly bytes: number;
}

/** 生产里的上限：10000 项变更、4 MiB。 */
export const pushLimits: PushLimits = { changes: maxChanges, bytes: requestBodyLimit };

/** 请求信封与版本头的预留字节，与 `uploadChunk()` 的信封同值。 */
const envelopeBytes = 4096;
const utf8 = new TextEncoder();

/**
 * 工作树能否存成一个可上传的版本。
 *
 * @param entries - 工作树明细（`diff()` 的条目）
 * @param limits - 上限
 * @returns 超限时为已翻译的原因；不超限为 null
 */
export function oversizeReason(entries: readonly unknown[], limits: PushLimits): string | null {
  if (entries.length > limits.changes)
    return tx('修改超过单次推送的上限（{v0} 项，最多 {v1} 项），这次没有推送；修改都在此设备', {
      v0: entries.length,
      v1: limits.changes
    });
  let bytes = envelopeBytes;
  for (const entry of entries) bytes += utf8.encode(JSON.stringify(entry)).length + 1;
  if (bytes <= limits.bytes) return null;
  return tx('修改超过单次推送的上限（约 {v0} KiB，最多 {v1} KiB），这次没有推送；修改都在此设备', {
    v0: Math.ceil(bytes / 1024),
    v1: Math.floor(limits.bytes / 1024)
  });
}
