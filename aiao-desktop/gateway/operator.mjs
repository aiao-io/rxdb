import { join } from 'node:path';
import { connectDockerShell } from './docker-shell-runtime.mjs';
import { startGateway } from './loopback.mjs';
import { operatorWorkspace } from './operator-workspace.mjs';
import { overlayCapture } from './overlay-capture.mjs';
import { readOverlayRepository } from './overlay-repository.mjs';

/** API key 仅在操作者进程设置。不转发用户 HOME、凭据配置、CLI 钩子或代理配置。 */
export async function operatorGateway(origin, apiKey, { historyRoot, tls, overlayRoot, shell } = {}) {
  if (!apiKey && !shell) throw new Error('Set ANTHROPIC_API_KEY in the operator terminal.');
  const shellRuntime = shell && (await connectDockerShell(shell));
  if (!apiKey) return startGateway(origin, { shellRuntime, codingDisabled: true }, tls);
  const workspace = await operatorWorkspace(origin, historyRoot);
  const { directory } = workspace;
  try {
    const env = {
      PATH: process.env.PATH,
      HOME: directory,
      USERPROFILE: directory,
      CLAUDE_CONFIG_DIR: join(directory, '.claude'),
      ...(process.platform === 'win32' && { SystemRoot: process.env.SystemRoot, TEMP: directory, TMP: directory }),
      CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: '1',
      ANTHROPIC_API_KEY: apiKey
    };
    const readRepository = overlayRoot ? () => readOverlayRepository(overlayRoot) : undefined;
    const capture = overlayRoot ? overlayCapture(overlayRoot) : undefined;
    const gateway = await startGateway(
      origin,
      { cwd: directory, env, readRepository, capture, shellRuntime, historyRetained: historyRoot !== undefined },
      tls
    );
    let closing;
    return { ...gateway, directory, close: () => (closing ??= gateway.close().finally(workspace.close)) };
  } catch (error) {
    await workspace.close();
    throw error;
  }
}
