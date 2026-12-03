import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { join } from 'node:path';
import { test } from 'node:test';

import WebSocket from 'ws';
import { connectDockerShell } from './docker-shell-runtime.mjs';
import { operatorGateway } from './operator.mjs';

const imageId = `sha256:${'a'.repeat(64)}`;
const containerId = 'b'.repeat(64);
const container = `/v1.44/containers/${containerId}`;
const linuxInfo = {
  OSType: 'linux',
  MemoryLimit: true,
  PidsLimit: true,
  SecurityOptions: ['name=seccomp,profile=builtin']
};
const linuxImage = { Id: imageId, Os: 'linux', Config: { Volumes: null } };

async function fixture(
  t,
  {
    info = linuxInfo,
    image = linuxImage,
    createId = containerId,
    failStart = false,
    failDelete = false,
    running = false
  } = {}
) {
  const root = await mkdtemp('/tmp/adesk-shell-');
  const socketPath = join(root, 'engine.sock');
  const requests = [];
  const sockets = new Set();
  let input = '';
  let tty;
  const server = createServer(async (req, res) => {
    let body = '';
    for await (const chunk of req) body += chunk;
    requests.push([req.method, req.url, body ? JSON.parse(body) : null]);
    const json = (data, status = 200) =>
      res.writeHead(status, { 'content-type': 'application/json' }).end(JSON.stringify(data));
    if (req.url === '/v1.44/info') return json(info);
    if (req.url === `/v1.44/images/${imageId}/json`) return json(image);
    if (req.url?.startsWith('/v1.44/containers/create')) return json({ Id: createId }, 201);
    if (req.url === `${container}/start`) return res.writeHead(failStart ? 500 : 204).end();
    if (req.url?.startsWith(`${container}/resize?`)) return res.writeHead(204).end();
    if (req.url === `${container}/json`) return json({ State: { Running: running, ExitCode: 3 } });
    if (req.url === `${container}?force=1&v=1`) return res.writeHead(failDelete ? 500 : 204).end();
    return res.writeHead(404).end();
  });
  server.on('connection', socket => {
    sockets.add(socket);
    socket.once('close', () => sockets.delete(socket));
  });
  server.on('upgrade', (req, socket) => {
    requests.push([req.method, req.url, null]);
    tty = socket;
    assert.equal(req.url, `${container}/attach?stream=1&stdin=1&stdout=1&stderr=1`);
    socket.write('HTTP/1.1 101 UPGRADED\r\nConnection: Upgrade\r\nUpgrade: tcp\r\n\r\n');
    socket.on('data', bytes => {
      input += bytes.toString();
      if (input === 'abc\x03') socket.end('final output\r\n');
    });
  });
  t.after(async () => {
    for (const socket of sockets) socket.destroy();
    await new Promise(resolve => server.close(resolve));
    await rm(root, { recursive: true, force: true });
  });
  server.listen(socketPath);
  await once(server, 'listening');
  return { root, socketPath, requests, input: () => input, stream: () => tty };
}

const unixOnly = { skip: process.platform === 'win32' };

test('拒绝未指定、非本机套接字和未固定的镜像', unixOnly, async t => {
  const engine = await fixture(t);
  const regularPath = join(engine.root, 'file');
  await writeFile(regularPath, 'not a socket');
  for (const socketPath of ['https://127.0.0.1:2375', regularPath, join(engine.root, 'missing.sock')]) {
    await assert.rejects(connectDockerShell({ socketPath, imageId }), /isolated shell/i);
  }
  await assert.rejects(
    connectDockerShell({ socketPath: engine.socketPath, imageId: 'node:latest' }),
    /isolated shell/i
  );
  assert.deepEqual(engine.requests, []);
});

test('隔离能力不足或镜像声明数据卷时拒绝启动', unixOnly, async t => {
  for (const options of [
    { info: { ...linuxInfo, OSType: 'windows' } },
    { info: { ...linuxInfo, SecurityOptions: ['name=seccomp,profile=unconfined'] } },
    { info: { ...linuxInfo, MemoryLimit: false } },
    { image: { ...linuxImage, Config: { Volumes: { '/data': {} } } } }
  ]) {
    const engine = await fixture(t, options);
    await assert.rejects(connectDockerShell({ socketPath: engine.socketPath, imageId }), /isolated shell/i);
    assert(!engine.requests.some(([, path]) => path.includes('/containers/')));
  }
});

test('交互终端采用固定镜像和低权限环境，按序输出、调整尺寸并传递 Ctrl+C', unixOnly, async t => {
  const engine = await fixture(t);
  const runtime = await connectDockerShell({ socketPath: engine.socketPath, imageId });
  const shell = await runtime.open({ rows: 24, columns: 80 });
  const [, , setup] = engine.requests.find(([, path]) => path.startsWith('/v1.44/containers/create'));
  assert.equal(setup.Image, imageId);
  assert.equal(setup.User, '65534:65534');
  assert.equal(setup.WorkingDir, '/work');
  assert.equal(setup.Tty, true);
  assert.equal(setup.OpenStdin, true);
  assert.deepEqual(setup.Entrypoint, ['/bin/sh']);
  assert(!JSON.stringify(setup).includes('ANTHROPIC_API_KEY'));
  const host = setup.HostConfig;
  assert.deepEqual(host.CapDrop, ['ALL']);
  assert.deepEqual(host.SecurityOpt, ['no-new-privileges=true', 'seccomp=builtin']);
  assert.equal(host.ReadonlyRootfs, true);
  assert.equal(host.NetworkMode, 'none');
  assert.equal(host.Privileged, false);
  assert.equal(host.Binds, undefined);
  assert.match(host.Tmpfs['/work'], /nodev,nosuid,noexec/u);
  assert(host.Memory > 0 && host.PidsLimit > 0);
  await assert.rejects(shell.resize({ rows: 0, columns: 97 }), /invalid terminal size/i);
  await shell.resize({ rows: 31, columns: 97 });
  const output = [];
  shell.output.on('data', bytes => output.push(bytes));
  engine.stream().write('earlier output\r\n');
  shell.write('abc');
  shell.write('\x03');
  assert.deepEqual(await shell.finished, { exitCode: 3 });
  assert.equal(engine.input(), 'abc\x03');
  assert.equal(Buffer.concat(output).toString(), 'earlier output\r\nfinal output\r\n');
  const operations = engine.requests.map(([method, path]) => `${method} ${path}`);
  assert(operations.includes(`POST ${container}/resize?h=24&w=80`));
  assert(operations.includes(`POST ${container}/resize?h=31&w=97`));
  assert.equal(operations.at(-1), `DELETE ${container}?force=1&v=1`);
});

test('启动失败时删除该容器，主动关闭会中止 PTY 并回收', unixOnly, async t => {
  const failing = await fixture(t, { failStart: true });
  const failedRuntime = await connectDockerShell({ socketPath: failing.socketPath, imageId });
  await assert.rejects(failedRuntime.open({ rows: 24, columns: 80 }), /isolated shell/i);
  assert.deepEqual(failing.requests.at(-1).slice(0, 2), ['DELETE', `${container}?force=1&v=1`]);
  const engine = await fixture(t);
  const runtime = await connectDockerShell({ socketPath: engine.socketPath, imageId });
  const shell = await runtime.open({ rows: 24, columns: 80 });
  await assert.rejects(runtime.open({ rows: 24, columns: 80 }), /runtime is busy/i);
  await Promise.all([shell.close(), shell.close()]);
  assert.deepEqual(await shell.finished, { exitCode: null });
  assert.equal(engine.requests.filter(([method]) => method === 'DELETE').length, 1);
});

test('Docker 创建响应未提供容器 ID 时，按本次预留的名称清理后才允许重试', unixOnly, async t => {
  const engine = await fixture(t, { createId: null });
  const runtime = await connectDockerShell({ socketPath: engine.socketPath, imageId });
  for (let round = 0; round < 2; round++) {
    await assert.rejects(runtime.open({ rows: 24, columns: 80 }), /could not start/u);
    const [[, create], [method, remove]] = engine.requests.slice(-2);
    const name = new URL(create, 'http://localhost').searchParams.get('name');
    assert.match(name, /^aiao-terminal-[\da-f-]{36}$/u);
    assert.equal(method, 'DELETE');
    assert.equal(remove, `/v1.44/containers/${name}?force=1&v=1`);
  }
});

test('PTY 异常断开后，确认 Docker 回收才释放下次启动名额', unixOnly, async t => {
  const engine = await fixture(t, { running: true });
  const runtime = await connectDockerShell({ socketPath: engine.socketPath, imageId });
  const shell = await runtime.open({ rows: 24, columns: 80 });
  engine.stream().end();
  await assert.rejects(shell.finished, /PTY disconnected/u);
  assert.equal(engine.requests.at(-1)[0], 'DELETE');
  const retry = await runtime.open({ rows: 25, columns: 81 });
  await retry.close();
});

test('启动失败且容器回收未确认时拒绝继续分配', unixOnly, async t => {
  const engine = await fixture(t, { failStart: true, failDelete: true });
  const runtime = await connectDockerShell({ socketPath: engine.socketPath, imageId });
  await assert.rejects(runtime.open({ rows: 24, columns: 80 }), /could not start/u);
  await assert.rejects(runtime.open({ rows: 25, columns: 81 }), /runtime is busy/u);
  assert.equal(engine.requests.filter(([, path]) => path.startsWith('/v1.44/containers/create')).length, 1);
});

test('只启用隔离终端的操作者不需要提供模型凭据，聊天命令保持关闭', unixOnly, async t => {
  const fixtureEngine = await fixture(t);
  const origin = 'http://127.0.0.1:4411';
  const gateway = await operatorGateway(origin, undefined, {
    shell: { socketPath: fixtureEngine.socketPath, imageId }
  });
  t.after(() => gateway.close());
  const pair = await fetch(`${gateway.url}/pair`, {
    method: 'POST',
    headers: { origin, Authorization: `Bearer ${gateway.issue()}` }
  });
  assert.equal(pair.status, 200);
  const { token } = await pair.json();
  const socket = new WebSocket(gateway.url.replace(/^http/u, 'ws') + '/chat', { origin });
  t.after(() => socket.terminate());
  const signal = AbortSignal.timeout(5000);
  await once(socket, 'open', { signal });
  async function request(frame) {
    const reply = once(socket, 'message', { signal });
    socket.send(JSON.stringify(frame));
    return JSON.parse((await reply)[0]);
  }
  assert.deepEqual(await request({ kind: 'auth', token }), {
    kind: 'ready',
    isolatedShell: true,
    codingDisabled: true
  });
  assert.deepEqual(await request({ kind: 'prompt', text: 'synthetic' }), { kind: 'error', reason: 'coding_disabled' });
  assert.equal((await request({ kind: 'shell_open', rows: 24, columns: 80 })).kind, 'shell_started');
});
