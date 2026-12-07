import { isCommitId } from '../records.js';
import { pendingRecord, recordsPending, versionedCommands } from './pending-requests.js';
import type { SpaceScope, TaskLedger } from './task-ledger.js';

const prCommands = new Set(['merge', 'pr_state', 'candidate']);
const taskCommands = new Set(['upload', 'fork', 'pr', 'task']);
const workspaceCommands = new Set(['thread', 'reply', 'edit_comment', 'resolve_thread', 'review', 'dismiss', 'member', 'policy', 'schema', 'revoke_invite']);
const record = (value: unknown): Record<string, unknown> | undefined =>
  value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : undefined;

type LegacyCommand = Record<string, unknown> & { readonly type: string; readonly operationId: string };
interface LegacySlot {
  readonly workspace: Record<string, unknown>;
  readonly command: LegacyCommand;
  readonly createdAt: number;
}

function readLegacy(value: string): LegacySlot | undefined {
  try {
    const slot = record(JSON.parse(value));
    const workspace = record(slot?.['workspace']);
    const command = record(slot?.['command']);
    const createdAt = slot?.['createdAt'];
    if (!workspace || !command || typeof createdAt !== 'number' || !Number.isFinite(createdAt)) return;
    const type = command['type'];
    const operationId = command['operationId'];
    if (typeof type !== 'string' || !isCommitId(operationId) || !recordsPending(type)) return;
    if (!(prCommands.has(type) || taskCommands.has(type) || workspaceCommands.has(type))) return;
    return { workspace, command: { ...command, type, operationId }, createdAt };
  } catch {
    return;
  }
}

const legacyKey = (userId: string) => `admin-collaboration-pending:${userId}`;

function legacyOf(scope: SpaceScope, raw: string): LegacySlot | undefined {
  const slot = readLegacy(raw);
  return slot?.workspace['teamId'] === scope.teamId && slot.workspace['appId'] === scope.appId ? slot : undefined;
}

/** 团队页同时读取旧请求引用的变更请求。 */
export function legacyPendingPrIds(
  session: Pick<Storage, 'getItem'>,
  ledger: TaskLedger,
  scope: SpaceScope
): string[] {
  const raw = session.getItem(legacyKey(scope.userId));
  const command = raw === null ? undefined : legacyOf(scope, raw)?.command;
  const pending = ledger.pendingRequests(scope).flatMap(record =>
    isCommitId(record.legacyPrId) ? [record.legacyPrId] : []
  );
  if (command && prCommands.has(command.type) && isCommitId(command['prId'])) pending.push(command['prId']);
  return pending;
}

interface LegacyPendingLookup {
  sourceBranch(prId: string): string | undefined;
  branchName(id: string): string | null;
}

/** 按已验证的工作台转换本标签页的旧槽。新记录核对通过才删除旧槽。 */
export function migrateLegacyPending(
  session: Pick<Storage, 'getItem' | 'removeItem'>,
  ledger: TaskLedger,
  scope: SpaceScope,
  lookup: LegacyPendingLookup
): void {
  const key = legacyKey(scope.userId);
  const raw = session.getItem(key);
  if (raw !== null) copyLegacyPending(session, ledger, scope, lookup, key, raw);
  for (const pending of ledger.pendingRequests(scope)) {
    const { legacyPrId, ...request } = pending;
    if (!legacyPrId) continue;
    const branchId = lookup.sourceBranch(legacyPrId);
    if (branchId) ledger.writePending(scope, { ...request, branchId, branchName: lookup.branchName(branchId) });
  }
}

function copyLegacyPending(
  session: Pick<Storage, 'getItem' | 'removeItem'>,
  ledger: TaskLedger,
  scope: SpaceScope,
  lookup: LegacyPendingLookup,
  key: string,
  raw: string
): void {
  const old = legacyOf(scope, raw);
  if (!old) return;
  const { command, createdAt } = old;
  const prId = prCommands.has(command.type) ? command['prId'] : undefined;
  const taskId = taskCommands.has(command.type) ? command[command.type === 'task' ? 'id' : 'taskId'] : undefined;
  if (prCommands.has(command.type) && !isCommitId(prId)) return;
  if (taskCommands.has(command.type) && !isCommitId(taskId)) return;
  const id = isCommitId(prId) ? lookup.sourceBranch(prId) ?? null : isCommitId(taskId) ? taskId : null;
  const request = pendingRecord(command, { id, name: id ? lookup.branchName(id) : null }, createdAt, 'uncertain');
  if (versionedCommands.includes(command.type) && !request.range) return;
  if (!ledger.pendingRequest(scope, request.operationId))
    ledger.writePending(scope, id === null && isCommitId(prId) ? { ...request, legacyPrId: prId } : request);
  if (ledger.pendingRequest(scope, request.operationId) && session.getItem(key) === raw) session.removeItem(key);
}
