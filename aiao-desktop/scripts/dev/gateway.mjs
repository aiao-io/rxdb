import { resolve, isAbsolute } from 'node:path';
import { modelOptions } from '../../gateway/operator-config.mjs';
import { services, webUrl } from './services.mjs';

/** 开发导航只为本机 Web 开发入口启动网关。模型配置留在操作者进程。 */
export async function startDevGateway(workspaceRoot, env = process.env) {
  const direct = env.ANTHROPIC_API_KEY || env.ANTHROPIC_AUTH_TOKEN || env.ANTHROPIC_BASE_URL;
  const file = env.AIAO_CODING_MODEL_ENV ?? (direct ? undefined : resolve(workspaceRoot, '.env'));
  const model = await modelOptions({ ...env, AIAO_CODING_MODEL_ENV: file });
  if (!model.pairingCode) throw new Error('Missing pairing code');
  const worktree = env.AIAO_CODING_WORKTREE ?? workspaceRoot;
  if (!isAbsolute(worktree)) throw new Error('Select an absolute coding worktree path');
  const { operatorGateway } = await import('../../gateway/operator.mjs');
  const gateway = await operatorGateway(webUrl, model.apiKey, {
    authToken: model.authToken,
    baseUrl: model.baseUrl,
    historyRoot: env.AIAO_CODING_HISTORY_ROOT,
    pairingCode: model.pairingCode,
    codingRoot: worktree,
    overlayRoot: worktree,
    loopbackPort: services.gateway.port
  });
  return {
    status: { up: true, address: gateway.url, worktree },
    code: gateway.issue(),
    close: () => gateway.close()
  };
}
