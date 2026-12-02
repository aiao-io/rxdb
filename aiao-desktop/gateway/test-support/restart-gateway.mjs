import { join } from 'node:path';
import { operatorGateway } from '../operator.mjs';
import { startLoopback } from '../loopback.mjs';
import { operatorWorkspace } from '../operator-workspace.mjs';

async function startHistory(origin, root, env) {
  const workspace = await operatorWorkspace(origin, root);
  const cwd = workspace.directory;
  const gateway = await startLoopback(origin, {
    cwd,
    historyRetained: true,
    env: { ...env, HOME: cwd, USERPROFILE: cwd, CLAUDE_CONFIG_DIR: join(cwd, '.claude') }
  });
  return { ...gateway, close: async () => {
    await gateway.close();
    await workspace.close();
  } };
}

process.once('message', async ({ origin, root, env, overlayRoot, tls }) => {
  const gateway = overlayRoot
    ? await operatorGateway(origin, 'fixture-not-a-credential', { overlayRoot, tls, historyRoot: root })
    : await startHistory(origin, root, env);
  process.send({ url: gateway.url, code: gateway.issue() });
  process.once('disconnect', () => gateway.close());
});
