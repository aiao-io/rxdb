import { mkdir } from 'node:fs/promises';
import os from 'node:os';
import { isAbsolute, join, resolve } from 'node:path';
import { modelOptions } from '../../gateway/operator-config.mjs';
import { services, webUrl } from './services.mjs';

/** 开发导航只为本机 Web 开发入口启动网关。模型配置留在操作者进程。 */
export async function startDevGateway(workspaceRoot, env = process.env) {
  const direct = env.ANTHROPIC_API_KEY || env.ANTHROPIC_AUTH_TOKEN || env.ANTHROPIC_BASE_URL;
  const file = env.AIAO_CODING_MODEL_ENV ?? (direct ? undefined : resolve(workspaceRoot, '.env'));
  const model = await modelOptions({ ...env, AIAO_CODING_MODEL_ENV: file });
  if (!model.pairingCode) throw new Error('Missing pairing code');
  const worktree = env.AIAO_CODING_WORKTREE;
  if (worktree !== undefined && !isAbsolute(worktree)) throw new Error('Select an absolute coding worktree path');
  const projectsRoot = worktree === undefined ? join(os.homedir(), 'Documents', 'GitHub') : undefined;
  if (projectsRoot) await mkdir(projectsRoot, { recursive: true });
  const { operatorGateway } = await import('../../gateway/operator.mjs');
  const gateway = await operatorGateway(webUrl, model.apiKey, {
    authToken: model.authToken,
    baseUrl: model.baseUrl,
    historyRoot: env.AIAO_CODING_HISTORY_ROOT,
    pairingCode: model.pairingCode,
    codingRoot: worktree,
    overlayRoot: worktree,
    projectsRoot,
    loopbackPort: services.gateway.port
  });
  return {
    status: { up: true, address: gateway.url, worktree, projectsRoot },
    code: gateway.issue(),
    close: () => gateway.close()
  };
}
