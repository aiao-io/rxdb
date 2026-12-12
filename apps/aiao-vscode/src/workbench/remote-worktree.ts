import type { WorkbenchFiles, WorkbenchSession } from './session.js';

/** 已按仓库、路径和文件版本验证的全量快照或增量。 */
export interface WorkbenchRemoteBatch {
  readonly cursor: string;
  readonly files: WorkbenchFiles;
  readonly removedPaths: readonly string[];
  /** 超过传输上限被宿主拒收的行；理由随批次透传，由接收端提示用户。 */
  readonly rejected?: readonly { path: string; reason: string }[];
}

/** 已认证配对的稳定标识；重连时复用，更换目标或仓库时必须改变。 */
export interface WorkbenchRemoteSnapshot extends WorkbenchRemoteBatch {
  readonly sourceId: string;
  /** 只有经过网关宿主认证的仓库才启用桌面 HEAD 核对。 */
  readonly repository?: { readonly origin: string; readonly branch: string };
}

/** 宿主提供的只读通道。未与远程工作树配对的项目返回 null。 */
export interface WorkbenchRemoteSource {
  snapshot(projectId: string, signal: AbortSignal): Promise<WorkbenchRemoteSnapshot | null>;
  /** 从快照游标之后顺序交付，等上一批落库后再推进游标。 */
  watch(
    projectId: string,
    cursor: string,
    deliver: (change: WorkbenchRemoteBatch) => Promise<void>,
    signal: AbortSignal
  ): void | Promise<void>;
}

function watchLocalHead(
  session: WorkbenchSession,
  projectId: string,
  snapshot: WorkbenchRemoteSnapshot,
  signal: AbortSignal,
  changed: () => void,
  report: (cause: unknown) => void
): void {
  if (!snapshot.repository || !session.backend.readHead || signal.aborted) return;
  const source = { sourceId: snapshot.sourceId, ...snapshot.repository };
  let pending = false;
  let failed = false;
  const timer = setInterval(() => {
    if (pending || signal.aborted) return;
    pending = true;
    void session
      .reconcileRemoteWrites(projectId, source, signal)
      .then(cleared => {
        failed = false;
        if (cleared && !signal.aborted) changed();
      })
      .catch((cause: unknown) => {
        if (!failed && !signal.aborted) report(cause);
        failed = true;
      })
      .finally(() => {
        pending = false;
      });
  }, 1000);
  signal.addEventListener('abort', () => clearInterval(timer), { once: true });
}

/** 在草稿恢复之后注入快照，再开 watch。新项目或关闭窗口会结束旧订阅。 */
export function createRemoteWorktreeReceiver(
  source: WorkbenchRemoteSource,
  session: WorkbenchSession,
  changed: () => void,
  report: (cause: unknown) => void
) {
  let active: AbortController | undefined;
  const reportedRejects = new Set<string>();
  const stop = (): void => {
    active?.abort();
    active = undefined;
  };
  return {
    stop,
    start(projectId: string): void {
      stop();
      active = new AbortController();
      const { signal } = active;
      const connect = async (): Promise<void> => {
        const snapshot = await source.snapshot(projectId, signal);
        if (signal.aborted || !snapshot) return;
        const deliver = async (batch: WorkbenchRemoteBatch): Promise<void> => {
          if (signal.aborted) return;
          const revision = session.state.revision;
          await session.applyExternalFiles(batch.files, batch.removedPaths, {
            mode: 'adjudicate',
            projectId,
            sourceId: snapshot.sourceId,
            branch: snapshot.repository?.branch,
            signal
          });
          /* 超限拒收行不在文件树出现，逐个路径在问题面板提示一次原因，不做静默丢弃。 */
          const fresh = (batch.rejected ?? []).filter(row => !reportedRejects.has(row.path));
          for (const row of fresh) reportedRejects.add(row.path);
          if (fresh.length && !signal.aborted)
            report(new Error(`远程文件超过 512 KiB 传输上限，未注入：${fresh.map(row => row.path).join('、')}`));
          if (!signal.aborted && session.state.projectId === projectId && revision !== session.state.revision)
            changed();
        };
        await deliver(snapshot);
        watchLocalHead(session, projectId, snapshot, signal, changed, report);
        if (!signal.aborted) await source.watch(projectId, snapshot.cursor, deliver, signal);
      };
      void connect().catch((cause: unknown) => {
        if (!signal.aborted) report(cause);
      });
    }
  };
}
