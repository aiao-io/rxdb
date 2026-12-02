import { fork } from 'node:child_process';
import { once } from 'node:events';

export async function forkGateway(t, origin, fixture) {
  const child = fork(new URL('./restart-gateway.mjs', import.meta.url), [], { execArgv: [], silent: true });
  const exited = once(child, 'exit');
  t.after(async () => {
    if (child.connected) child.disconnect();
    await exited;
  });
  const ready = once(child, 'message', { signal: AbortSignal.timeout(10000) });
  child.send({ origin, root: fixture.cwd, env: fixture.env });
  const [{ url, code }] = await ready;
  return {
    url, code,
    async kill() {
      child.kill('SIGKILL');
      await exited;
    }
  };
}
