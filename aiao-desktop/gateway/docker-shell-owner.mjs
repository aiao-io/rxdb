import { once } from 'node:events';
import { ownDockerShell } from './docker-shell-runtime.mjs';

if (process.connected) {
  const disconnected = once(process, 'disconnect');
  try {
    const [, , socketPath, imageId] = process.argv;
    await ownDockerShell(socketPath, imageId, disconnected, path => {
      if (process.connected) process.send(path, () => undefined);
    });
  } catch {
    process.exitCode = 1;
  } finally {
    if (process.connected) process.disconnect();
  }
}
