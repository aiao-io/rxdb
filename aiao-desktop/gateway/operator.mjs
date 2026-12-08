import { realpath } from 'node:fs/promises';
import { join } from 'node:path';
import { codingWorktree } from './coding-worktree.mjs';
import { connectDockerShell } from './docker-shell-runtime.mjs';
import { startGateway } from './loopback.mjs';
import { operatorWorkspace } from './operator-workspace.mjs';
import { overlayCapture } from './overlay-capture.mjs';
import { readOverlayRepository } from './overlay-repository.mjs';
import { projectCatalog } from './projects.mjs';

/** 校验模型基地址：仅接受 HTTPS 或 HTTP 回环地址，且不得携带凭据、查询或片段。 */
export function modelBase(value) {
  if (!value) return undefined;
  const url = URL.parse(value);
  const loopback = url?.protocol === 'http:' && ['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname);
  if (!url || (url.protocol !== 'https:' && !loopback) || url.username || url.password || /[?#]/u.test(url.href)) {
    throw new Error(
      'Set ANTHROPIC_BASE_URL to an HTTPS base URL or an HTTP loopback base URL without credentials, query or fragment.'
    );
  }
  return url.href.replace(/\/+$/u, '');
}

/** 模型凭据只传给隔离的 SDK 进程。用户主目录和代理配置不随网关启动传入。 */
export async function operatorGateway(
  origin,
  apiKey,
  {
    baseUrl,
    authToken,
    historyRoot,
    transcriptRoot,
    tls,
    overlayRoot,
    codingRoot,
    projectsRoot,
    pairingCode,
    loopbackPort,
    shell,
    models,
    efforts
  } = {}
) {
  if (apiKey && authToken) throw new Error('Set only one of ANTHROPIC_API_KEY or ANTHROPIC_AUTH_TOKEN.');
  const coding = Boolean(apiKey || authToken);
  if (!coding && !shell) throw new Error('Set ANTHROPIC_API_KEY or ANTHROPIC_AUTH_TOKEN in the operator terminal.');
  if (projectsRoot && (codingRoot || overlayRoot)) throw new Error('Select a projects root or a single worktree.');
  const endpoint = coding ? modelBase(baseUrl) : undefined;
  const worktree = coding && codingRoot ? await codingWorktree(codingRoot) : undefined;
  if (worktree && overlayRoot && (await realpath(codingRoot)) !== (await realpath(overlayRoot)))
    throw new Error('Coding and overlay must use the same worktree');
  const shellRuntime = shell && (await connectDockerShell(shell));
  if (!coding) return startGateway(origin, { shellRuntime, codingDisabled: true, pairingCode }, tls);
  const options = { shellRuntime, pairingCode, loopbackPort, historyRetained: historyRoot !== undefined };
  async function openWorkspace(worktree, overlayRoot, projectId) {
    const workspace = await operatorWorkspace(origin, historyRoot, worktree?.selected, projectId, transcriptRoot);
    const { directory, projectName, transcriptDirectory } = workspace;
    const env = {
      PATH: process.env.PATH,
      HOME: directory,
      USERPROFILE: directory,
      CLAUDE_CONFIG_DIR: join(directory, '.claude'),
      ...(projectName && { CLAUDE_CODE_PROJECT_DIR_NAME: projectName }),
      ...(process.platform === 'win32' && { SystemRoot: process.env.SystemRoot, TEMP: directory, TMP: directory }),
      CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: '1',
      ...(apiKey ? { ANTHROPIC_API_KEY: apiKey } : { ANTHROPIC_AUTH_TOKEN: authToken }),
      ...(endpoint && { ANTHROPIC_BASE_URL: endpoint })
    };
    const readRepository = overlayRoot ? (worktree?.identity ?? (() => readOverlayRepository(overlayRoot))) : undefined;
    return {
      cwd: directory,
      transcriptDirectory,
      env,
      worktree,
      ...(worktree && !projectId && { worktreePath: worktree.path }),
      models,
      efforts,
      readRepository: projectId ? readRepository : (worktree?.identity ?? readRepository),
      capture: overlayRoot ? overlayCapture(overlayRoot, undefined, projectId ? readRepository : undefined) : undefined,
      close: workspace.close
    };
  }
  if (projectsRoot) {
    const catalog = await projectCatalog(projectsRoot);
    const workspaces = new Map();
    const projects = {
      list: catalog.list,
      async open(id) {
        const path = await catalog.resolve(id);
        const worktree = await codingWorktree(path, { project: true });
        const { origin, branch } = worktree.selected;
        const key = JSON.stringify([id, origin, branch]);
        let workspace = workspaces.get(key);
        if (!workspace) {
          workspace = openWorkspace(worktree, origin ? path : undefined, id);
          workspaces.set(key, workspace);
          void workspace.catch(() => workspaces.delete(key));
        }
        return workspace;
      }
    };
    const gateway = await startGateway(origin, { ...options, projects }, tls);
    let closing;
    return {
      ...gateway,
      close: () =>
        (closing ??= gateway.close().finally(async () => {
          await Promise.all(
            [...workspaces.values()].map(async pending => {
              const workspace = await pending.catch(() => undefined);
              await workspace?.close();
            })
          );
        }))
    };
  }
  const workspace = await openWorkspace(worktree, overlayRoot);
  try {
    const { close, ...context } = workspace;
    const gateway = await startGateway(origin, { ...options, ...context }, tls);
    let closing;
    return {
      ...gateway,
      directory: workspace.cwd,
      transcriptDirectory: workspace.transcriptDirectory,
      close: () => (closing ??= gateway.close().finally(close))
    };
  } catch (error) {
    await workspace.close();
    throw error;
  }
}
