import { fork } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { stat } from 'node:fs/promises';
import { request } from 'node:http';
import { isAbsolute } from 'node:path';
import { PassThrough } from 'node:stream';

const API = '/v1.44';
const TIMEOUT = 5000;
const RESPONSE_LIMIT = 512 * 1024;
const IMAGE_ID = /^sha256:[a-f0-9]{64}$/u;
const CONTAINER_ID = /^[a-f0-9]{64}$/u;

function engineClient(socketPath) {
  function send(method, path, onResponse, headers) {
    const req = request({ socketPath, method, path: API + path, headers, agent: false }, onResponse);
    req.setTimeout(TIMEOUT, () => req.destroy(new Error('Docker request timed out')));
    return req;
  }

  function json(method, path, expected, data) {
    const body = data === undefined ? null : JSON.stringify(data);
    return new Promise((resolve, reject) => {
      const req = send(
        method,
        path,
        res => {
          if (!expected.includes(res.statusCode)) {
            res.resume();
            reject(new Error(`Docker returned HTTP ${res.statusCode}`));
            return;
          }
          let payload = '';
          res.setEncoding('utf8');
          res.on('data', chunk => {
            payload += chunk;
            if (payload.length > RESPONSE_LIMIT) res.destroy(new Error('Docker response exceeded the limit'));
          });
          res.once('error', reject);
          res.once('end', () => {
            try {
              resolve(payload ? JSON.parse(payload) : null);
            } catch (error) {
              reject(error);
            }
          });
        },
        body === null ? undefined : { 'content-type': 'application/json', 'content-length': Buffer.byteLength(body) }
      );
      req.once('error', reject);
      req.end(body);
    });
  }

  function attach(path) {
    return new Promise((resolve, reject) => {
      const req = send(
        'POST',
        `${path}/attach?stream=1&stdin=1&stdout=1&stderr=1`,
        res => {
          res.resume();
          reject(new Error(`Docker PTY upgrade returned HTTP ${res.statusCode}`));
        },
        { connection: 'Upgrade', upgrade: 'tcp' }
      );
      req.once('upgrade', (_response, socket, head) => {
        socket.setTimeout(0);
        if (head.length) socket.unshift(head);
        resolve(socket);
      });
      req.once('error', reject);
      req.end();
    });
  }

  return { json, attach };
}

function sizeQuery({ rows, columns }) {
  if (![rows, columns].every(size => Number.isInteger(size) && size > 0 && size <= 1000)) {
    throw new Error('Invalid terminal size');
  }
  return `h=${rows}&w=${columns}`;
}

function config(imageId) {
  const memory = 256 * 1024 * 1024;
  return {
    Image: imageId,
    User: '65534:65534',
    Tty: true,
    OpenStdin: true,
    AttachStdin: true,
    AttachStdout: true,
    AttachStderr: true,
    Entrypoint: ['/bin/sh'],
    Cmd: ['-i'],
    WorkingDir: '/work',
    Env: ['HOME=/work', 'TERM=xterm-256color'],
    HostConfig: {
      Init: true,
      Privileged: false,
      NetworkMode: 'none',
      ReadonlyRootfs: true,
      CapDrop: ['ALL'],
      SecurityOpt: ['no-new-privileges=true', 'seccomp=builtin'],
      IpcMode: 'none',
      Memory: memory,
      MemorySwap: memory,
      PidsLimit: 32,
      Tmpfs: { '/work': 'rw,nodev,nosuid,noexec,size=16m,mode=1777' },
      LogConfig: { Type: 'none' }
    }
  };
}

function openPty(engine, path, remove, socket) {
  const output = new PassThrough({ highWaterMark: 32 * 1024 });
  let closing = false;
  let ttyError;
  socket.on('error', error => {
    ttyError = error;
  });
  socket.pipe(output);
  const result = async () => {
    try {
      if (closing) return { exitCode: null };
      if (ttyError) throw ttyError;
      const { State } = await engine.json('GET', `${path}/json`, [200]);
      if (State?.Running !== false || !Number.isInteger(State.ExitCode)) throw new Error('Docker PTY disconnected');
      return { exitCode: State.ExitCode };
    } finally {
      output.end();
      await remove();
    }
  };
  const finished = new Promise((resolve, reject) => {
    socket.once('close', () => {
      void result().then(resolve, reject);
    });
  });
  void finished.catch(() => undefined);
  return {
    output,
    finished,
    write: bytes => socket.write(bytes),
    resize: async size => {
      await engine.json('POST', `${path}/resize?${sizeQuery(size)}`, [200, 204]);
    },
    async close() {
      closing = true;
      socket.destroy();
      await remove();
    }
  };
}

/** 容器的创建和回收归独立进程，避免网关退出后留下 PTY。 */
export async function ownDockerShell(socketPath, imageId, disconnected, ready) {
  const engine = engineClient(socketPath);
  const name = `aiao-terminal-${randomUUID()}`;
  let path = `/containers/${name}`;
  try {
    const created = await engine
      .json('POST', `/containers/create?name=${name}`, [201], config(imageId))
      .catch(() => null);
    const id = created?.Id;
    if (typeof id !== 'string' || !CONTAINER_ID.test(id)) return;
    path = `/containers/${id}`;
    ready(path);
    await disconnected;
  } finally {
    await engine.json('DELETE', `${path}?force=1&v=1`, [204, 404]);
  }
}

async function reserveShell(socketPath, imageId, release) {
  const owner = fork(new URL('./docker-shell-owner.mjs', import.meta.url), [socketPath, imageId], {
    detached: true,
    execArgv: [],
    env: { NODE_V8_COVERAGE: process.env.NODE_V8_COVERAGE },
    stdio: ['ignore', 'ignore', 'ignore', 'ipc']
  });
  const stopped = once(owner, 'exit').then(
    ([code]) => code === 0,
    () => false
  );
  let deletion;
  const remove = () =>
    (deletion ??= (async () => {
      if (owner.connected) owner.disconnect();
      if (!(await stopped)) throw new Error('Docker shell removal could not be confirmed');
      release();
    })());
  try {
    const created = once(owner, 'message', { signal: AbortSignal.timeout(2 * TIMEOUT) });
    const exitedEarly = stopped.then(() => {
      throw new Error('Docker did not create a shell container');
    });
    const [path] = await Promise.race([created, exitedEarly]);
    return { path, remove };
  } catch (error) {
    await remove();
    throw error;
  }
}

async function startShell(engine, size, reserve) {
  const { path, remove } = await reserve();
  let shell;
  try {
    shell = openPty(engine, path, remove, await engine.attach(path));
    await engine.json('POST', `${path}/start`, [204]);
    await shell.resize(size);
    return shell;
  } catch (error) {
    await (shell ? shell.close() : remove());
    throw error;
  }
}

/** 仅连接操作者指定的本机 Docker 套接字和已安装的固定镜像。 */
export async function connectDockerShell({ socketPath, imageId } = {}) {
  try {
    if (typeof socketPath !== 'string' || !isAbsolute(socketPath) || !(await stat(socketPath)).isSocket()) {
      throw new Error('A local Docker Unix socket is required');
    }
    if (typeof imageId !== 'string' || !IMAGE_ID.test(imageId))
      throw new Error('An installed Docker image ID is required');
    const engine = engineClient(socketPath);
    const info = await engine.json('GET', '/info', [200]);
    if (
      info?.OSType !== 'linux' ||
      info.MemoryLimit !== true ||
      info.PidsLimit !== true ||
      !info.SecurityOptions?.some(option => /^name=seccomp(?:,|$)/u.test(option) && !option.includes('unconfined'))
    ) {
      throw new Error('Docker must support Linux seccomp, memory limits and process limits');
    }
    const image = await engine.json('GET', `/images/${imageId}/json`, [200]);
    if (image?.Id !== imageId || image.Os !== 'linux' || Object.keys(image.Config?.Volumes ?? {}).length) {
      throw new Error('The installed Linux image must have no declared volumes');
    }
    let occupied = false;
    return {
      async open(size) {
        if (occupied) throw new Error('The isolated shell runtime is busy');
        sizeQuery(size);
        occupied = true;
        try {
          return await startShell(engine, size, () =>
            reserveShell(socketPath, imageId, () => {
              occupied = false;
            })
          );
        } catch (error) {
          throw new Error('The isolated shell could not start', { cause: error });
        }
      }
    };
  } catch (error) {
    throw new Error('The isolated shell is unavailable', { cause: error });
  }
}
