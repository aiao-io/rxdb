import { fork } from 'node:child_process';
import { once } from 'node:events';

export async function forkGateway(t, origin, fixture) {
  const child = fork(new URL('./restart-gateway.mjs', import.meta.url), [], { execArgv: [], silent: true });
  child.stderr?.on('data', chunk => process.stderr.write(`[gateway:${child.pid}] ${chunk}`));
  const exited = once(child, 'exit');
  t.after(async () => {
    if (child.connected) child.disconnect();
    await exited;
  });
  const ready = once(child, 'message', { signal: AbortSignal.timeout(10000) });
  child.send({
    origin,
    root: fixture.cwd,
    env: fixture.env,
    overlayRoot: fixture.overlayRoot,
    tls: fixture.tls,
    shell: fixture.shell
  });
  const [{ url, code }] = await ready;
  return {
    url,
    code,
    pid: child.pid,
    async kill() {
      child.kill('SIGKILL');
      await exited;
    }
  };
}
