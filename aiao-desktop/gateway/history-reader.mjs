import { once } from 'node:events';
import { Worker } from 'node:worker_threads';

/** SDK 在当前进程环境中定位转录目录，每次读取使用所属网关的独立环境。 */
export async function readHistory({ cwd, env }, request) {
  if (!env.CLAUDE_CONFIG_DIR) throw new Error('Missing gateway transcript directory');
  const worker = new Worker(new URL('./history-worker.mjs', import.meta.url), {
    env: {
      HOME: cwd,
      USERPROFILE: cwd,
      CLAUDE_CONFIG_DIR: env.CLAUDE_CONFIG_DIR,
      ...(env.CLAUDE_CODE_PROJECT_DIR_NAME && { CLAUDE_CODE_PROJECT_DIR_NAME: env.CLAUDE_CODE_PROJECT_DIR_NAME })
    },
    workerData: { dir: cwd, request },
    execArgv: []
  });
  try {
    const [page] = await once(worker, 'message', { signal: AbortSignal.timeout(10000) });
    return page;
  } finally {
    await worker.terminate();
  }
}
