import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cp, mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs, promisify } from 'node:util';

const exec = promisify(execFile);
const project = 'aiao-vscode';
const pagesDomain = `${project}.pages.dev`;
const productionDomain = 'vscode.aiao.io';
const deployDirectory = fileURLToPath(new URL('.', import.meta.url));
const browserDirectory = fileURLToPath(new URL('../dist/browser/', import.meta.url));
const versionFiles = ['index.html', 'ngsw.json', 'ngsw-worker.js'];
const requiredHeaders = {
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Embedder-Policy': 'require-corp',
  'Cross-Origin-Resource-Policy': 'cross-origin'
};

const sha256 = body => createHash('sha256').update(body).digest('hex');

async function readVersion(dist) {
  const files = await Promise.all(
    versionFiles.map(async name => {
      const body = await readFile(join(dist, name));
      if (!body.length) throw new Error(`构建产物 ${name} 为空`);
      return [`/${name}`, body];
    })
  );
  const contents = new Map(files);
  const manifest = JSON.parse(contents.get('/ngsw.json').toString('utf8'));
  const indexHash = createHash('sha1').update(contents.get('/index.html')).digest('hex');
  if (manifest.index !== '/index.html' || manifest.hashTable?.['/index.html'] !== indexHash) {
    throw new Error('ngsw.json 的入口摘要与 index.html 不一致');
  }
  const version = new Map(files.map(([path, body]) => [path, sha256(body)]));
  version.set('/', version.get('/index.html'));
  return version;
}

async function runWrangler(args, { outputFile } = {}) {
  const result = exec('pnpm', ['exec', 'wrangler', ...args], {
    cwd: deployDirectory,
    encoding: 'utf8',
    env: {
      ...process.env,
      CI: 'true',
      WRANGLER_SEND_METRICS: 'false',
      ...(outputFile && { WRANGLER_OUTPUT_FILE_PATH: outputFile })
    },
    timeout: outputFile ? 600_000 : 60_000,
    maxBuffer: 4 * 1024 * 1024
  });
  if (outputFile) result.child.stdout.pipe(process.stdout, { end: false });
  try {
    return (await result).stdout;
  } catch (cause) {
    throw new Error(cause.stderr?.trim() || cause.message, { cause });
  }
}

function deploymentOrigin(id, url) {
  if (typeof id !== 'string' || !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/u.test(id)) {
    throw new Error('Pages 返回的部署身份无效');
  }
  const expected = `https://${id.slice(0, 8)}.${pagesDomain}`;
  if (url !== expected && url !== `${expected}/`) throw new Error('Pages 返回的部署身份与地址不一致');
  return expected;
}

async function previousProduction(wrangler) {
  const result = await wrangler([
    'pages',
    'deployment',
    'list',
    '--project-name',
    project,
    '--environment',
    'production',
    '--json'
  ]);
  const [previous] = JSON.parse(result);
  if (!previous) return;
  if (previous.Branch !== 'main' || previous.Environment !== 'Production') {
    throw new Error('Pages 生产分支与发布配置 main 不一致');
  }
  return { id: previous.Id, origin: deploymentOrigin(previous.Id, previous.Deployment) };
}

async function upload(directory, args, environment, previousId, wrangler) {
  const outputFile = join(directory, 'wrangler.ndjson');
  try {
    await wrangler(args, { outputFile });
    const output = await readFile(outputFile, 'utf8');
    const detail = output
      .trim()
      .split('\n')
      .map(line => JSON.parse(line))
      .find(row => row.type === 'pages-deploy-detailed');
    const id = detail?.deployment_id;
    if (detail?.pages_project !== project || detail.environment !== environment || id === previousId) {
      throw new Error('Pages 返回的部署身份与本次发布不一致');
    }
    return { id, origin: deploymentOrigin(id, detail.url) };
  } catch (cause) {
    throw new Error(`${cause.message}\n请在 Pages 部署列表核对上传结果后再重试`, { cause });
  }
}

async function fetchPublished(url, fetchImpl) {
  const response = await fetchImpl(url, { cache: 'no-store', redirect: 'manual', signal: AbortSignal.timeout(15_000) });
  if (response.status === 200) return response;
  await response.body?.cancel();
  throw new Error(`${url} 返回 HTTP ${response.status}`);
}

async function verifyPublished(origin, version, production, fetchImpl) {
  await Promise.all(
    Array.from(version, async ([path, expected]) => {
      const url = `${origin}${path}`;
      const response = await fetchPublished(url, fetchImpl);
      const digest = sha256(Buffer.from(await response.arrayBuffer()));
      if (digest !== expected) throw new Error(`${url} 的 SHA-256 与上传产物不一致`);
      for (const [name, value] of Object.entries(requiredHeaders)) {
        if (response.headers.get(name) !== value) throw new Error(`${url} 的 ${name} 响应头不正确`);
      }
    })
  );
  if (!production) return;
  const response = await fetchPublished(`${origin}/api/github-token`, fetchImpl);
  const config = await response.json();
  if (typeof config?.clientId !== 'string' || !config.clientId.trim() || Object.keys(config).length !== 1) {
    throw new Error(`${origin} 的 GitHub OAuth 公开配置不正确`);
  }
}

async function verifyAlias(origin, version, production, { fetchImpl, wait, log }) {
  const deadline = Date.now() + 120_000;
  while (true) {
    try {
      return await verifyPublished(origin, version, production, fetchImpl);
    } catch (error) {
      if (Date.now() >= deadline) throw error;
      log(`等待 ${origin} 同步本次部署：${error.message}`);
      await wait(5000);
    }
  }
}

/** 发布当前生产构建并对账独立部署和域名别名。 */
export async function runDeploy(
  argv,
  { dist = browserDirectory, wrangler = runWrangler, fetchImpl = fetch, log = console.log, wait = delay } = {}
) {
  const { values } = parseArgs({
    args: argv,
    options: { 'dry-run': { type: 'boolean' }, preview: { type: 'boolean' } }
  });
  const production = !values.preview;
  const branch = production ? 'main' : 'preview';
  const deployArgs = path => ['pages', 'deploy', path, '--project-name', project, '--branch', branch];
  if (values['dry-run']) {
    await readVersion(dist);
    log(`试运行通过。在 deploy 目录执行：pnpm exec wrangler ${deployArgs('../dist/browser').join(' ')}`);
    return;
  }

  const directory = await mkdtemp(join(tmpdir(), 'aiao-vscode-deploy-'));
  try {
    const snapshot = join(directory, 'browser');
    await cp(dist, snapshot, { recursive: true });
    const version = await readVersion(snapshot);
    const previous = production ? await previousProduction(wrangler) : undefined;
    if (previous) log(`上一版生产部署 ${previous.id} ${previous.origin}`);

    const deployed = await upload(
      directory,
      deployArgs(snapshot),
      production ? 'production' : 'preview',
      previous?.id,
      wrangler
    );
    log(`本次部署 ${deployed.id} ${deployed.origin}`);
    await verifyPublished(deployed.origin, version, production, fetchImpl);
    const aliases = production ? [pagesDomain, productionDomain] : [`preview.${pagesDomain}`];
    await Promise.all(
      aliases.map(domain => verifyAlias(`https://${domain}`, version, production, { fetchImpl, wait, log }))
    );
    log(`线上校验通过。index.html SHA-256 ${version.get('/index.html')}`);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  try {
    await runDeploy(process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
