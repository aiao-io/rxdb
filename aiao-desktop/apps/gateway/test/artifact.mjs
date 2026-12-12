import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { cp, mkdir, mkdtemp, realpath, rm, symlink } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';

const artifact = new URL('../../../../dist/aiao-desktop/apps/gateway/', import.meta.url);
const require = createRequire(new URL('../../../package.json', import.meta.url));

async function stageArtifact(directory) {
  const target = join(directory, 'package');
  await cp(artifact, target, { recursive: true });
  const { dependencies } = require('./package.json');
  for (const name of Object.keys(dependencies)) {
    const packageRoot = await realpath(new URL(`../../../node_modules/${name}`, import.meta.url));
    const scope = name.split('/').slice(0, -1);
    await mkdir(join(target, 'node_modules', ...scope), { recursive: true });
    await symlink(packageRoot, join(target, 'node_modules', name), 'junction');
  }
  return join(target, 'cli.mjs');
}

if (import.meta.main) {
  const directory = await mkdtemp(fileURLToPath(new URL('../.gateway-test-', artifact)));
  try {
    const cli = await stageArtifact(directory);
    const browser = process.argv[2] === 'browser';
    const coverage =
      browser ?
        []
      : [
          '--experimental-test-coverage',
          '--test-coverage-include=**/.gateway-test-*/package/*.mjs',
          '--test-coverage-lines=80',
          '--test-coverage-functions=80',
          '--test-coverage-branches=80'
        ];
    const spec = new URL(browser ? './browser.spec.mjs' : './service.spec.mjs', import.meta.url);
    const result = spawnSync(process.execPath, ['--test', ...coverage, fileURLToPath(spec)], {
      env: { ...process.env, AIAO_TEST_CLI: cli },
      stdio: 'inherit'
    });
    if (result.error) throw result.error;
    process.exitCode = result.status ?? 1;
  } finally {
    await rm(directory, { force: true, recursive: true, maxRetries: 4 });
  }
}

export async function fixture(t) {
  const state = await mkdtemp(join(tmpdir(), 'aiao-gateway-test-'));
  t.after(() => rm(state, { force: true, recursive: true, maxRetries: 4 }));
  const cli = process.env.AIAO_TEST_CLI;
  assert.ok(cli, 'Run tests through the Nx gateway target.');
  const env = {
    PATH: process.env.PATH,
    HOME: join(state, 'home'),
    USERPROFILE: join(state, 'home'),
    AIAO_GATEWAY_STATE_DIR: state,
    AIAO_GATEWAY_ADMIN_PORT: '0',
    AIAO_GATEWAY_LOOPBACK_PORT: '0',
    NODE_V8_COVERAGE: process.env.NODE_V8_COVERAGE
  };
  return { state, env, cli };
}

export async function start(t, cli, env) {
  const child = spawn(process.execPath, [cli, 'serve'], { env, stdio: ['ignore', 'pipe', 'pipe'] });
  let errors = '';
  child.stderr.setEncoding('utf8').on('data', chunk => {
    errors += chunk;
  });
  const stopped = once(child, 'exit');
  const stop = () => {
    child.kill('SIGTERM');
    return stopped;
  };
  t.after(stop);
  const streams = createInterface({ input: child.stdout });
  for await (const line of streams) {
    const match = /^Gateway admin: (http:\/\/127\.0\.0\.1:\d+)$/u.exec(line);
    if (match) return { admin: match[1], stop };
  }
  assert.fail(`Admin did not start: ${errors}`);
}
