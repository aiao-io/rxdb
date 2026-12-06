import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { runDeploy } from './deploy.mjs';

const production = 'https://vscode.aiao.io';
const deploymentId = '8badf00d-1234-1234-1234-123456789abc';
const previousId = 'abcedf12-1234-1234-1234-123456789abc';
const originFor = id => `https://${id.slice(0, 8)}.aiao-vscode.pages.dev`;
const deployment = originFor(deploymentId);
const headers = {
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Embedder-Policy': 'require-corp',
  'Cross-Origin-Resource-Policy': 'cross-origin'
};

async function fixture(t) {
  const dist = await mkdtemp(join(tmpdir(), 'aiao-vscode-deploy-test-'));
  t.after(() => rm(dist, { recursive: true, force: true }));
  const entry = '<!doctype html><title>Aiao VSCode</title>';
  const manifest = JSON.stringify({
    index: '/index.html',
    hashTable: { '/index.html': createHash('sha1').update(entry).digest('hex') }
  });
  const files = {
    'index.html': entry,
    'ngsw.json': manifest,
    'ngsw-worker.js': 'self.addEventListener("fetch", () => {});'
  };
  await Promise.all(Object.entries(files).map(([name, body]) => writeFile(join(dist, name), body)));

  const calls = { wrangler: [], requested: [], logs: [] };
  const options = {
    dist,
    log: line => calls.logs.push(line),
    wait: () => Promise.resolve(),
    async wrangler(args, { outputFile } = {}) {
      calls.wrangler.push(args);
      if (!outputFile) {
        return JSON.stringify([
          { Id: previousId, Deployment: originFor(previousId), Branch: 'main', Environment: 'Production' }
        ]);
      }
      assert.notEqual(args[2], dist);
      assert.equal(await readFile(join(args[2], 'index.html'), 'utf8'), entry);
      await writeFile(
        outputFile,
        JSON.stringify({
          type: 'pages-deploy-detailed',
          pages_project: 'aiao-vscode',
          deployment_id: deploymentId,
          url: deployment,
          environment: args.includes('main') ? 'production' : 'preview',
          production_branch: 'main'
        })
      );
      return '';
    },
    async fetchImpl(url) {
      const { origin, pathname } = new URL(url);
      calls.requested.push([origin, pathname]);
      if (pathname === '/api/github-token') return Response.json({ clientId: 'public-client' });
      return new Response(files[pathname === '/' ? 'index.html' : pathname.slice(1)], { headers });
    }
  };
  return { calls, options };
}

test('dry-run 检查产物，全程跳过 Cloudflare 查询和上传', async t => {
  const { calls, options } = await fixture(t);
  await runDeploy(['--dry-run'], options);
  assert.deepEqual(calls.wrangler, []);
  assert.deepEqual(calls.requested, []);
  assert.match(calls.logs.join('\n'), /--project-name aiao-vscode --branch main/);
});

test('拒绝未知参数或不一致的 PWA 构建', async t => {
  const { calls, options } = await fixture(t);
  await assert.rejects(runDeploy(['--branch', 'wrong'], options), /--branch/);
  await writeFile(join(options.dist, 'index.html'), 'stale index');
  await assert.rejects(runDeploy([], options), /ngsw\.json.*index\.html/);
  assert.deepEqual(calls.wrangler, []);
});

test('生产发布固定分支并核对独立地址、生产域名和 OAuth', async t => {
  const { calls, options } = await fixture(t);
  await runDeploy([], options);
  assert.deepEqual(calls.wrangler[1].slice(3), ['--project-name', 'aiao-vscode', '--branch', 'main']);
  assert.match(calls.logs[0], new RegExp(previousId));
  const origins = [deployment, 'https://aiao-vscode.pages.dev', production];
  for (const origin of origins) {
    assert.deepEqual(
      calls.requested
        .filter(([host]) => host === origin)
        .map(([, path]) => path)
        .sort(),
      ['/', '/api/github-token', '/index.html', '/ngsw-worker.js', '/ngsw.json']
    );
  }
  await assert.rejects(readFile(join(calls.wrangler[1][2], 'index.html')), { code: 'ENOENT' });
});

test('Preview 使用独立分支和别名', async t => {
  const { calls, options } = await fixture(t);
  await runDeploy(['--preview'], options);
  assert.deepEqual(calls.wrangler[0].slice(-2), ['--branch', 'preview']);
  assert.deepEqual(
    [...new Set(calls.requested.map(([host]) => host))],
    [deployment, 'https://preview.aiao-vscode.pages.dev']
  );
  assert.ok(calls.requested.every(([, path]) => path !== '/api/github-token'));
});

test('独立部署地址的内容不对时退出并保留回滚信息', async t => {
  const { calls, options } = await fixture(t);
  options.fetchImpl = async () => new Response('wrong bytes', { headers });
  await assert.rejects(runDeploy([], options), /SHA-256/);
  assert.match(calls.logs.join('\n'), new RegExp(previousId));
  assert.match(calls.logs.join('\n'), new RegExp(deploymentId));
});

test('Service Worker 入口返回重定向时发布校验失败', async t => {
  const { options } = await fixture(t);
  const fetchImpl = options.fetchImpl;
  options.fetchImpl = url => (url.endsWith('/index.html') ? Response.redirect(new URL('/', url), 308) : fetchImpl(url));
  await assert.rejects(runDeploy([], options), /index\.html 返回 HTTP 308/);
});

test('生产别名传播后重新核对并验证 OAuth 配置响应', async t => {
  const { options } = await fixture(t);
  const fetchImpl = options.fetchImpl;
  let attempts = 0;
  options.fetchImpl = async url => {
    if (url === `${production}/ngsw.json` && ++attempts === 1) return new Response('old');
    return fetchImpl(url);
  };
  await runDeploy([], options);
  assert.equal(attempts, 2);
});

test('拒绝错误的部署身份或 OAuth 公共配置', async t => {
  const { options } = await fixture(t);
  const wrangler = options.wrangler;
  options.wrangler = async (args, config) => {
    const stdout = await wrangler(args, config);
    if (config?.outputFile) {
      const detail = JSON.parse(await readFile(config.outputFile, 'utf8'));
      await writeFile(config.outputFile, JSON.stringify({ ...detail, url: originFor(previousId) }));
    }
    return stdout;
  };
  await assert.rejects(runDeploy([], options), /部署身份/);

  options.wrangler = wrangler;
  const fetchImpl = options.fetchImpl;
  options.fetchImpl = url => (url.endsWith('/api/github-token') ? Response.json({ clientId: '' }) : fetchImpl(url));
  await assert.rejects(runDeploy([], options), /OAuth/);
});
