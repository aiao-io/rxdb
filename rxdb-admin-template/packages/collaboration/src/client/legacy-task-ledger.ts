import { sha256Hex } from '@aiao/rxdb';
import { isCommitId } from '../records.js';
import { contextKey, type Context, type PendingUpload, type TaskEntry, type TaskLedger } from './task-ledger.js';

/** 旧版每个账号一个本机任务账本。 */
export const legacyLedgerKey = (userId: string): string => `admin-collaboration-tasks-v1:${userId}`;

const record = (value: unknown): Record<string, unknown> | undefined =>
  value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : undefined;

const timestamp = (value: unknown): value is number =>
  typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;

function readContext(value: unknown, owner: string): Context | undefined {
  const data = record(value);
  if (!data) return;
  const { userId, teamId, appId, taskId } = data;
  if (userId !== owner || !isCommitId(teamId) || !isCommitId(appId) || !isCommitId(taskId)) return;
  return { userId, teamId, appId, taskId };
}

function readUpload(value: unknown): PendingUpload | undefined {
  const data = record(value);
  if (!data) return;
  const { operationId, expectedHead, head, createdAt } = data;
  if (!isCommitId(operationId) || !isCommitId(expectedHead) || !isCommitId(head) || !timestamp(createdAt)) return;
  return { operationId, expectedHead, head, createdAt, register: null };
}

function fromLegacy(value: unknown, owner: string): TaskEntry | undefined {
  const data = record(value);
  const context = readContext(data?.['context'], owner);
  if (!data || !context) return;
  const { name, base, branchId, remoteHead, locked, verifiedAt } = data;
  if (
    typeof name !== 'string' ||
    typeof branchId !== 'string' ||
    !branchId ||
    !isCommitId(base) ||
    !isCommitId(remoteHead)
  )
    return;
  if (typeof locked !== 'boolean' || !timestamp(verifiedAt) || !Array.isArray(data['uploads'])) return;
  const uploads: PendingUpload[] = [];
  for (const value of data['uploads']) {
    const upload = readUpload(value);
    if (!upload) return;
    uploads.push(upload);
  }
  const archive = record(data['forkArchive']);
  if (data['forkArchive'] !== undefined && (!isCommitId(archive?.['taskId']) || !isCommitId(archive?.['head']))) return;
  return {
    context,
    name,
    nameSource: 'user',
    base,
    branchId,
    remoteHead,
    registered: true,
    createdAt: verifiedAt,
    unpushed: 0,
    behind: 0,
    uploads,
    locked,
    verifiedAt,
    legacyCountPending: true,
    ...(archive && { forkArchive: { taskId: archive['taskId'] as string, head: archive['head'] as string } })
  };
}

function parseLedger(raw: string, owner: string): TaskEntry[] | undefined {
  try {
    const values: unknown = JSON.parse(raw);
    if (!Array.isArray(values)) return;
    const seen = new Set<string>();
    const parsed: TaskEntry[] = [];
    for (const value of values) {
      const entry = fromLegacy(value, owner);
      if (!entry) return;
      const key = contextKey(entry.context);
      if (seen.has(key)) return;
      seen.add(key);
      parsed.push(entry);
    }
    return parsed;
  } catch {
    return;
  }
}

function verificationByScope(entries: readonly TaskEntry[]): Map<string, { locked: boolean; verifiedAt: number }> {
  const scopes = new Map<string, { locked: boolean; verifiedAt: number }>();
  for (const entry of entries) {
    const key = legacyScopeKey(entry.context);
    const known = scopes.get(key);
    scopes.set(key, {
      locked: (known?.locked ?? true) && entry.locked,
      verifiedAt: Math.max(known?.verifiedAt ?? 0, entry.verifiedAt)
    });
  }
  return scopes;
}

const legacyScopeKey = ({ teamId, appId }: Context) => JSON.stringify([teamId, appId]);

/** 旧账本解析失败时，恢复路径只读取已打开的团队库及已验证的远端分支。 */
export function damagedLegacyLedger(ledger: TaskLedger, userId: string): boolean {
  const raw = ledger.storage.getItem(legacyLedgerKey(userId));
  return raw !== null && !parseLedger(raw, userId);
}

/**
 * 把当前账号的旧账本复制成逐分支记录。已有的逐分支记录优先。删除旧键之前逐条读回核对，且原文仍须与读取时一致。
 *
 * @param ledger - 新旧账本使用的本机存储
 * @param userId - 已确认的账号
 */
export function migrateLegacyTaskLedger(ledger: TaskLedger, userId: string): void {
  const key = legacyLedgerKey(userId);
  const raw = ledger.storage.getItem(key);
  if (raw === null) return;
  const entries = parseLedger(raw, userId);
  if (!entries) {
    const digest = sha256Hex(new TextEncoder().encode(raw));
    ledger.storage.setItem(`${key}:damaged:${digest}`, raw);
    return;
  }
  const verification = verificationByScope(entries);
  const expected = entries.map(entry => {
    const upgraded = { ...entry, ...verification.get(legacyScopeKey(entry.context)) };
    return ledger.read(entry.context) ?? ledger.write(entry.context, current => current ?? upgraded);
  });
  const verified = entries.every((entry, index) => {
    const read = ledger.read(entry.context);
    return (
      read?.context &&
      contextKey(read.context) === contextKey(entry.context) &&
      JSON.stringify(read) === JSON.stringify(expected[index])
    );
  });
  if (verified && ledger.storage.getItem(key) === raw) ledger.storage.removeItem(key);
}
