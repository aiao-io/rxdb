import { join } from 'node:path';
import { startLoopback } from '../loopback.mjs';
import { operatorWorkspace } from '../operator-workspace.mjs';

process.once('message', async ({ origin, root, env }) => {
  const workspace = await operatorWorkspace(origin, root);
  const cwd = workspace.directory;
  const gateway = await startLoopback(origin, {
    cwd,
    historyRetained: true,
    env: { ...env, HOME: cwd, USERPROFILE: cwd, CLAUDE_CONFIG_DIR: join(cwd, '.claude') }
  });
  process.send({ url: gateway.url, code: gateway.issue() });
  process.once('disconnect', async () => {
    await gateway.close();
    await workspace.close();
  });
});
