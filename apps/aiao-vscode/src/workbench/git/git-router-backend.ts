import type { WorkbenchBackend, WorkbenchFiles, WorkbenchSnapshot } from '../session.js';
import { GitWorkbenchError } from './git-protocol.js';

export interface RouterBackendOptions {
  readonly local: WorkbenchBackend;
  readonly github: WorkbenchBackend;
  readonly desktop?: { readonly id: string; readonly backend: WorkbenchBackend };
}

/**
 * 按项目标识分发的后端路由：`github:` 前缀交给虚拟仓库后端，其余交给本地 OPFS Git 后端。
 * 工作台会话与 UI 不感知后端差异，GitHub 项目与本地项目在同一个会话里切换。
 */
export function createRouterBackend(options: RouterBackendOptions): WorkbenchBackend {
  const { desktop } = options;
  const readHead = desktop?.backend.readHead?.bind(desktop.backend);
  const backend = (projectId: string): WorkbenchBackend =>
    desktop?.id === projectId ? desktop.backend
    : projectId.startsWith('github:') ? options.github
    : options.local;

  return {
    open: (projectId: string): Promise<WorkbenchSnapshot> => backend(projectId).open(projectId),
    create: (projectId: string, files: WorkbenchFiles): Promise<WorkbenchSnapshot> =>
      backend(projectId).create(projectId, files),
    save: (projectId, files, expectedRevision, removedPaths): Promise<WorkbenchSnapshot> =>
      removedPaths === undefined ?
        backend(projectId).save(projectId, files, expectedRevision)
      : backend(projectId).save(projectId, files, expectedRevision, removedPaths),
    remove: (projectId: string, path: string): Promise<void> => backend(projectId).remove(projectId, path),
    rename: (projectId: string, from: string, to: string): Promise<void> =>
      backend(projectId).rename(projectId, from, to),
    move: (projectId: string, from: string, to: string): Promise<void> => backend(projectId).move(projectId, from, to),
    status: (projectId: string) => backend(projectId).status(projectId),
    ...(readHead && {
      readHead: async (projectId: string, paths: readonly string[]) =>
        desktop?.id === projectId ? readHead(projectId, paths) : null
    }),
    stage: (projectId: string, paths: readonly string[]): Promise<void> => backend(projectId).stage(projectId, paths),
    unstage: (projectId: string, paths: readonly string[]): Promise<void> =>
      backend(projectId).unstage(projectId, paths),
    readDiff: (projectId: string, path: string, kind: 'working' | 'staged') =>
      backend(projectId).readDiff(projectId, path, kind),
    discardWorking: (projectId: string, path: string): Promise<WorkbenchSnapshot> =>
      backend(projectId).discardWorking(projectId, path),
    commit: (projectId: string, message: string): Promise<string> => backend(projectId).commit(projectId, message),
    pull: async (projectId: string): Promise<WorkbenchSnapshot> => {
      const target = backend(projectId);
      if (!target.pull) throw new GitWorkbenchError('unsupported_operation', '当前项目不支持拉取远端更改');
      return target.pull(projectId);
    },
    history: (projectId: string) => backend(projectId).history(projectId),
    restore: (projectId: string, oid: string): Promise<WorkbenchSnapshot> => backend(projectId).restore(projectId, oid),
    exportArchive: (projectId: string): Promise<Uint8Array> => backend(projectId).exportArchive(projectId),
    importArchive: (projectId: string, bytes: Uint8Array): Promise<void> =>
      backend(projectId).importArchive(projectId, bytes),
    dispose: (): void => {
      options.local.dispose();
      options.github.dispose();
    }
  };
}
