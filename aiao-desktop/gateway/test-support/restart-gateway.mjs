import { join } from 'node:path';
import { startLoopback } from '../loopback.mjs';
import { operatorWorkspace } from '../operator-workspace.mjs';
import { operatorGateway } from '../operator.mjs';

async function startHistory(origin, root, env) {
  const workspace = await operatorWorkspace(origin, root);
  const cwd = workspace.directory;
  const gateway = await startLoopback(origin, {
    cwd,
    historyRetained: true,
    env: { ...env, HOME: cwd, USERPROFILE: cwd, CLAUDE_CONFIG_DIR: join(cwd, '.claude') }
  });
  return {
    ...gateway,
    close: async () => {
      await gateway.close();
      await workspace.close();
    }
  };
}

function start({ origin, root, env, overlayRoot, tls, shell }) {
  if (shell) return operatorGateway(origin, undefined, { shell, tls });
  if (overlayRoot) return operatorGateway(origin, 'fixture-not-a-credential', { overlayRoot, tls, historyRoot: root });
  return startHistory(origin, root, env);
}

process.once('message', async options => {
  const gateway = await start(options);
  process.send({ url: gateway.url, code: gateway.issue() });
  process.once('disconnect', () => gateway.close());
});
