import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { scanBuild } from '../check-web-secrets.mjs';
import {
  createProjectArgs,
  deployArgs,
  liveTargets,
  parseArgs,
  parseDeployments,
  parseDeployOutput,
  parseProjects,
  runDeploy,
  withUploadSnapshot,
  wranglerCommand,
  wranglerEnv
} from './deploy.mjs';
import { listDistFiles } from './dist-check.mjs';
import { inspectEntrypoints } from './inspect-live.mjs';
import { checkLive } from './live-check.mjs';

const CONFIG = {
  projectName: 'aiao-desktop',
  customDomains: [],
  productionBranch: 'main',
  previewBranch: 'preview',
  wranglerVersion: '4.158.0',
  workDir: '/repo/aiao-desktop',
  distDir: '/repo/dist/aiao-desktop/apps/web/browser',
  requiredHeaders: { 'Cross-Origin-Opener-Policy': 'same-origin' },
  wranglerTimeoutMs: { query: 300_000, upload: 600_000 },
  propagation: { timeoutMs: 120_000, intervalMs: 5000 }
};
const FILES = [
  { path: 'index.html', size: 10, sha256: '1'.repeat(64) },
  { path: 'main.js', size: 20, sha256: '2'.repeat(64) },
  { path: 'ngsw-worker.js', size: 30, sha256: '3'.repeat(64) },
  { path: 'ngsw.json', size: 40, sha256: '4'.repeat(64) }
];
/** wrangler 的结构化输出（WRANGLER_OUTPUT_FILE_PATH）；environment 是 Cloudflare 判定的部署环境。 */
const deployOutput = environment =>
  [
    '{"type":"wrangler-session","version":1}',
    '{"type":"pages-deploy","version":1,"pages_project":"aiao-desktop","deployment_id":"abc12345-0000-4000-8000-000000000000","url":"https://abc12345.aiao-desktop.pages.dev"}',
    `{"type":"pages-deploy-detailed","version":1,"pages_project":"aiao-desktop","deployment_id":"abc12345-0000-4000-8000-000000000000","url":"https://abc12345.aiao-desktop.pages.dev","environment":"${environment}","production_branch":"main"}`
  ].join('\n');
const DEPLOY_OUTPUT = deployOutput('production');
const previousDeploymentId = '11111111-aaaa-4000-8000-000000000000';
const previousEntry = 'immutable prior production HTML';
const previousIndexSha256 = createHash('sha256').update(previousEntry).digest('hex');
const productionOptions = { dryRun: false, preview: false, previousIndexSha256 };

const project = (name, domains) => ({ 'Project Name': name, 'Project Domains': domains });
const deployment = (id, environment = 'Production') => ({
  Id: id,
  Environment: environment,
  Branch: 'main',
  Source: 'f00dbab',
  Deployment: `https://${id.slice(0, 8)}.aiao-desktop.pages.dev`
});

/** 记录所有调用的假依赖；projects / deployments 是 wrangler 的 JSON 应答。 */
function fakeDeps({
  projects = [],
  deployments = [],
  problems = [],
  failures = [],
  failingHosts = ['desktop.aiao.io'],
  unreachable = [],
  stale = [],
  environment,
  preflightBody = () => previousEntry
} = {}) {
  const calls = { wrangler: [], deploy: [], reachable: [], live: [], preflight: [], propagation: {}, log: [] };
  const deps = {
    config: CONFIG,
    checkDist: async () => ({ files: FILES, problems }),
    withUploadSnapshot: (source, _files, upload) => upload(source),
    scanBuild: async () => ({ filesScanned: 2, findings: [] }),
    wrangler: async args => {
      calls.wrangler.push(args);
      if (args.includes('project') && args.includes('list')) return JSON.stringify(projects);
      if (args.includes('deployment') && args.includes('list')) return JSON.stringify(deployments);
      return '';
    },
    wranglerDeploy: async args => {
      calls.deploy.push(args);
      const onProduction = args[args.indexOf('--branch') + 1] === CONFIG.productionBranch;
      return deployOutput(environment ?? (onProduction ? 'production' : 'preview'));
    },
    inspectEntrypoints: settings =>
      inspectEntrypoints({
        ...settings,
        fetchImpl: async (url, init) => {
          const chromium = /Chrome\//u.test(new Headers(init.headers).get('user-agent') ?? '');
          assert.equal(init.redirect, 'manual');
          assert.equal(calls.deploy.length, 0);
          calls.preflight.push({ url, chromium });
          return new Response(preflightBody(url, chromium), { headers: CONFIG.requiredHeaders });
        }
      }),
    waitReachable: async ({ baseUrl, onWait }) => {
      calls.reachable.push(baseUrl);
      if (!unreachable.includes(baseUrl)) return;
      onWait('ERR_SSL_TLS_ALERT_HANDSHAKE_FAILURE');
      throw new Error(`${baseUrl} 在 180 秒内一直连不上：ERR_SSL_TLS_ALERT_HANDSHAKE_FAILURE`);
    },
    checkLive: async ({ baseUrl, files, propagation, onWait }) => {
      calls.live.push({ baseUrl, files: files.map(file => file.path) });
      calls.propagation[baseUrl] = propagation;
      if (stale.includes(baseUrl)) onWait({ path: 'index.html', reason: '内容与构建产物不一致（线上还是上一版）' });
      return { checked: files.length, failures: failingHosts.includes(new URL(baseUrl).hostname) ? failures : [] };
    },
    git: () => ({ hash: 'f00dbab', dirty: true }),
    log: message => calls.log.push(message)
  };
  return { deps, calls };
}

test('parseArgs：默认发布到生产；识别 --dry-run 与 --preview；未知参数直接报错', () => {
  assert.deepEqual(parseArgs([]), { dryRun: false, preview: false });
  assert.deepEqual(parseArgs(['--dry-run', '--preview']), { dryRun: true, preview: true });
  assert.throws(() => parseArgs(['--prod']), /未知参数 --prod/);
  assert.throws(() => parseArgs(['main']), /未知参数 main/);
  assert.deepEqual(parseArgs([`--previous-index-sha256=${previousIndexSha256}`]), productionOptions);
  assert.throws(() => parseArgs(['--previous-index-sha256=bad']), /SHA-256/u);
  assert.throws(() => parseArgs(['--preview', `--previous-index-sha256=${previousIndexSha256}`]), /Preview/u);
  assert.throws(
    () =>
      parseArgs([`--previous-index-sha256=${previousIndexSha256}`, `--previous-index-sha256=${previousIndexSha256}`]),
    /重复/u
  );
});

const candidateInventorySha256 = createHash('sha256').update(JSON.stringify(FILES)).digest('hex');
const candidateInventoryArg = `--expected-artifact-sha256=${candidateInventorySha256}`;

test('已验产物摘要允许 dry-run 或发布，但拒绝重复、非法或生产只读预检中的候选摘要', () => {
  assert.deepEqual(parseArgs(['--dry-run', candidateInventoryArg]), {
    dryRun: true,
    preview: false,
    expectedArtifactSha256: candidateInventorySha256
  });
  assert.throws(() => parseArgs([candidateInventoryArg, candidateInventoryArg]), /重复/u);
  assert.throws(() => parseArgs(['--expected-artifact-sha256=bad']), /SHA-256/u);
  assert.throws(() => parseArgs(['--preflight-production', candidateInventoryArg]), /只读预检/u);
});

test('匹配完整产物摘要时 dry-run 打印摘要，不查询 Pages 或上传', async () => {
  const { deps, calls } = fakeDeps();
  assert.deepEqual(await runDeploy(parseArgs(['--dry-run', candidateInventoryArg]), deps), { ok: true, dryRun: true });
  assert.ok(calls.log.some(line => line.includes(candidateInventorySha256)));
  assert.deepEqual(calls.wrangler, []);
  assert.deepEqual(calls.deploy, []);
});

test('首页字节相同但 ngsw.json 变动时，在复制和查询 Pages 前拒绝发布', async () => {
  const { deps, calls } = fakeDeps();
  deps.checkDist = async () => ({
    files: FILES.map(file => (file.path === 'ngsw.json' ? { ...file, sha256: 'f'.repeat(64) } : file)),
    problems: []
  });
  deps.withUploadSnapshot = () => assert.fail('不能复制未经门禁确认的产物');
  const result = await runDeploy(parseArgs([candidateInventoryArg]), deps);
  assert.equal(result.ok, false);
  assert.deepEqual(calls.wrangler, []);
  assert.deepEqual(calls.deploy, []);
  assert.ok(calls.log.some(line => line.includes('已验产物摘要不一致')));
});

test('完整产物摘要匹配时仍需检查私有上传副本，线上继续使用原完整指纹', async () => {
  const { deps, calls } = fakeDeps();
  const checked = [];
  const check = deps.checkDist;
  const verify = deps.checkLive;
  deps.checkDist = path => {
    checked.push(path);
    return check(path);
  };
  deps.checkLive = options => {
    if (options.baseUrl === 'https://abc12345.aiao-desktop.pages.dev') assert.deepEqual(options.files, FILES);
    return verify(options);
  };
  deps.withUploadSnapshot = (_source, _files, upload) => upload('/private/dist-snapshot');
  const result = await runDeploy(parseArgs([candidateInventoryArg]), deps);
  assert.equal(result.ok, true);
  assert.deepEqual(checked, [CONFIG.distDir, '/private/dist-snapshot']);
  assert.deepEqual(
    calls.live[0].files,
    FILES.map(file => file.path)
  );
});

test('wranglerEnv：补上 IPv6 优先的 DNS 顺序，已有设置时保持原样', () => {
  assert.equal(wranglerEnv({}).NODE_OPTIONS, '--dns-result-order=ipv6first');
  assert.equal(
    wranglerEnv({ NODE_OPTIONS: '--max-old-space-size=4096' }).NODE_OPTIONS,
    '--max-old-space-size=4096 --dns-result-order=ipv6first'
  );
  assert.equal(
    wranglerEnv({ NODE_OPTIONS: '--dns-result-order=verbatim' }).NODE_OPTIONS,
    '--dns-result-order=verbatim'
  );
});

test('命令参数：新建项目要带 --force（只此一次），发布要显式指定分支', () => {
  assert.deepEqual(createProjectArgs(CONFIG), [
    'pages',
    'project',
    'create',
    'aiao-desktop',
    '--production-branch',
    'main',
    '--force'
  ]);
  assert.deepEqual(deployArgs({ ...CONFIG, branch: 'main', dirty: true }), [
    'pages',
    'deploy',
    CONFIG.distDir,
    '--project-name',
    'aiao-desktop',
    '--branch',
    'main',
    '--commit-dirty=true'
  ]);
  assert.equal(deployArgs({ ...CONFIG, branch: 'main', dirty: false }).at(-1), '--commit-dirty=false');
});

test('parseDeployOutput 取 pages-deploy-detailed 记录；没有这条记录就报错', () => {
  assert.deepEqual(parseDeployOutput(DEPLOY_OUTPUT), {
    deploymentId: 'abc12345-0000-4000-8000-000000000000',
    url: 'https://abc12345.aiao-desktop.pages.dev',
    environment: 'production'
  });
  assert.throws(() => parseDeployOutput('{"type":"wrangler-session","version":1}\n'), /pages-deploy-detailed/);
  assert.throws(() => parseDeployOutput(''), /pages-deploy-detailed/);
});

test('parseDeployOutput 遇到非 JSON 行：报出行号与内容摘要，并提醒上传可能已经完成', () => {
  const noisy = `${DEPLOY_OUTPUT}\n⚠ wrangler 升级提示：not json at all`;
  assert.throws(
    () => parseDeployOutput(noisy),
    error => {
      assert.ok(!(error instanceof SyntaxError), '不是裸 SyntaxError');
      assert.match(error.message, /第 4 行不是 JSON.*wrangler 升级提示/);
      assert.match(error.message, /上传可能已经完成.*Pages 面板/s);
      assert.ok(error.cause instanceof SyntaxError, '保留原始解析错误作为 cause');
      return true;
    }
  );
  // 空行不算行号以外的东西：行号是文件里的物理行号
  assert.throws(() => parseDeployOutput('{"type":"wrangler-session"}\n\nnot json'), /第 3 行/);
  // 内容摘要有长度上限，不把一整个日志塞进错误信息
  assert.throws(
    () => parseDeployOutput('x'.repeat(500)),
    error => error.message.length < 400
  );
  // 合法 JSON 但不是对象（null、数字）也不能让后面的 record.type 抛 TypeError
  for (const line of ['null', '42', '"text"']) assert.throws(() => parseDeployOutput(line), /第 1 行不是 JSON 对象/);
});

test('wranglerCommand：经 pnpm dlx 跑固定版本；上传用长时限并提醒核对部署，查询用短时限', () => {
  const query = wranglerCommand(CONFIG, ['pages', 'project', 'list', '--json'], { capture: true });
  assert.equal(query.command, 'pnpm');
  assert.deepEqual(query.args, ['--reporter=silent', 'dlx', 'wrangler@4.158.0', 'pages', 'project', 'list', '--json']);
  assert.equal(query.options.cwd, CONFIG.workDir);
  assert.equal(query.options.capture, true);
  assert.equal(query.options.label, 'wrangler pages project list');
  assert.equal(query.options.timeoutMs, CONFIG.wranglerTimeoutMs.query);
  assert.match(query.options.failureHint, /pnpm dlx wrangler@4\.158\.0 login/);
  assert.match(query.options.timeoutHint, /网络/);

  const upload = wranglerCommand(CONFIG, deployArgs({ ...CONFIG, branch: 'main', dirty: false }), {
    upload: true,
    env: { WRANGLER_OUTPUT_FILE_PATH: '/tmp/out.ndjson' }
  });
  assert.equal(upload.options.capture, false);
  assert.match(upload.options.label, /^wrangler pages deploy /);
  assert.equal(upload.options.timeoutMs, CONFIG.wranglerTimeoutMs.upload);
  assert.ok(upload.options.timeoutMs > query.options.timeoutMs);
  assert.equal(upload.options.env.WRANGLER_OUTPUT_FILE_PATH, '/tmp/out.ndjson');
  assert.match(upload.options.env.NODE_OPTIONS, /--dns-result-order=ipv6first/);
  assert.match(upload.options.timeoutHint, /上传可能已经.*Pages 面板.*Deployments/s);
});

test('parseProjects 与 parseDeployments 校验 wrangler 的 JSON 形状', () => {
  assert.deepEqual(
    parseProjects(JSON.stringify([project('aiao-desktop', 'aiao-desktop.pages.dev, desktop.aiao.io')])),
    [{ name: 'aiao-desktop', domains: ['aiao-desktop.pages.dev', 'desktop.aiao.io'] }]
  );
  assert.deepEqual(parseDeployments(JSON.stringify([deployment('abc12345-1')])), [
    {
      id: 'abc12345-1',
      environment: 'Production',
      branch: 'main',
      source: 'f00dbab',
      url: 'https://abc12345.aiao-desktop.pages.dev'
    }
  ]);
  assert.throws(() => parseProjects('{"not":"an array"}'), /项目列表/);
  assert.throws(() => parseProjects('oops'), /项目列表/);
  assert.throws(() => parseDeployments('[{"Id":1}]'), /部署列表/);
});

test('liveTargets：部署地址逐文件对账，别名与自定义域名只核对入口和 PWA 版本文件；Preview 没有自定义域名', () => {
  const base = { deploymentUrl: 'https://abc12345.aiao-desktop.pages.dev', customDomains: ['desktop.aiao.io'] };
  assert.deepEqual(liveTargets({ ...base, branch: 'main', productionBranch: 'main' }), [
    { label: '部署地址', url: 'https://abc12345.aiao-desktop.pages.dev', full: true },
    { label: '生产地址', url: 'https://aiao-desktop.pages.dev', full: false },
    { label: '自定义域名', url: 'https://desktop.aiao.io', full: false }
  ]);
  assert.deepEqual(liveTargets({ ...base, branch: 'preview', productionBranch: 'main' }), [
    { label: '部署地址', url: 'https://abc12345.aiao-desktop.pages.dev', full: true },
    { label: 'Preview 别名', url: 'https://preview.aiao-desktop.pages.dev', full: false }
  ]);
});

test('发布不依赖写盘的上传指纹，仍用产物摘要完成线上对账', async () => {
  const { deps, calls } = fakeDeps();
  deps.recordUploadInventory = () => assert.fail('发布不应写入上传指纹');
  const result = await runDeploy({ dryRun: false, preview: false }, deps);
  assert.equal(result.ok, true);
  assert.equal(calls.deploy.length, 1);
  assert.deepEqual(
    calls.live[0].files,
    FILES.map(file => file.path)
  );
  const log = calls.log.join('\n');
  assert.doesNotMatch(log, /上传前保存|verify-upload/u);
  assert.ok(log.includes(`上传入口 index.html SHA-256：${FILES[0].sha256}`));
});

test('--dry-run 只做产物检查，不碰 wrangler 与线上', async () => {
  const { deps, calls } = fakeDeps();
  deps.withUploadSnapshot = () => assert.fail('dry-run 不应创建临时副本');
  deps.scanBuild = () => assert.fail('dry-run 不应检查不存在的临时副本');
  const result = await runDeploy({ dryRun: true, preview: false }, deps);
  assert.equal(result.ok, true);
  assert.deepEqual(calls.wrangler, []);
  assert.deepEqual(calls.deploy, []);
  assert.deepEqual(calls.live, []);
  assert.deepEqual(calls.preflight, []);
  assert.match(calls.log.join('\n'), /dry-run.*pages deploy.*--branch main/s);
  assert.ok(calls.log.some(line => line.includes(FILES[0].sha256)));
});

test('产物检查不通过时，一个 wrangler 命令都不跑', async () => {
  const { deps, calls } = fakeDeps({ problems: ['缺少 _headers'] });
  const result = await runDeploy({ dryRun: false, preview: false }, deps);
  assert.equal(result.ok, false);
  assert.deepEqual(calls.wrangler, []);
  assert.deepEqual(calls.deploy, []);
  assert.match(calls.log.join('\n'), /缺少 _headers/);
});

test('项目已存在：不新建，记下上一版生产部署，发布到 main 并核对线上', async () => {
  const { deps, calls } = fakeDeps({
    projects: [
      project('aiao-vscode', 'aiao-vscode.pages.dev'),
      project('aiao-desktop', 'aiao-desktop.pages.dev, desktop.aiao.io')
    ],
    deployments: [deployment(previousDeploymentId), deployment('22222222-bbbb-4000-8000-000000000000')]
  });
  const result = await runDeploy(productionOptions, deps);
  assert.equal(result.ok, true);
  assert.equal(result.deploymentId, 'abc12345-0000-4000-8000-000000000000');
  assert.equal(result.previousDeploymentId, previousDeploymentId);
  assert.ok(!calls.wrangler.some(args => args.includes('create')), '项目已存在，不应新建');
  assert.deepEqual(calls.deploy, [deployArgs({ ...CONFIG, branch: 'main', dirty: true })]);
  assert.deepEqual(calls.live, [
    {
      baseUrl: 'https://abc12345.aiao-desktop.pages.dev',
      files: ['index.html', 'main.js', 'ngsw-worker.js', 'ngsw.json']
    },
    { baseUrl: 'https://aiao-desktop.pages.dev', files: ['index.html', 'ngsw-worker.js', 'ngsw.json'] },
    { baseUrl: 'https://desktop.aiao.io', files: ['index.html', 'ngsw-worker.js', 'ngsw.json'] }
  ]);
  const log = calls.log.join('\n');
  assert.ok(log.includes(previousDeploymentId));
  assert.match(log, /f00dbab/);
  assert.match(log, /未提交/);
});

test('三处首页相同但自定义域仍返回旧 Service Worker 清单时不报发布完成', async () => {
  const { deps, calls } = fakeDeps({
    projects: [project('aiao-desktop', 'aiao-desktop.pages.dev, desktop.aiao.io')]
  });
  const bodies = { 'index.html': '<app-root></app-root>', 'ngsw.json': '{"timestamp":2}', 'ngsw-worker.js': 'worker' };
  const files = Object.entries(bodies).map(([name, text]) => ({
    path: name,
    size: Buffer.byteLength(text),
    sha256: createHash('sha256').update(text).digest('hex')
  }));
  deps.checkDist = async () => ({ files, problems: [] });
  deps.checkLive = options =>
    checkLive({
      ...options,
      requiredHeaders: CONFIG.requiredHeaders,
      propagation: options.propagation ? { timeoutMs: 0, intervalMs: 1 } : undefined,
      fetchImpl: async address => {
        const url = new URL(address);
        const name = url.pathname.slice(1) || 'index.html';
        const body = name === 'ngsw.json' && url.hostname === 'desktop.aiao.io' ? '{"timestamp":1}' : bodies[name];
        return new Response(body, { headers: CONFIG.requiredHeaders });
      }
    });
  const result = await runDeploy({ dryRun: false, preview: false }, deps);
  assert.equal(result.ok, false);
  assert.equal(calls.deploy.length, 1);
  assert.deepEqual(
    result.failures.map(({ path, url }) => [path, url]),
    [['ngsw.json', 'https://desktop.aiao.io']]
  );
  assert.match(calls.log.join('\n'), /部署地址已逐文件核对通过.*部署指向和边缘改写/u);
});

const preflightFlag = '--preflight-production';
const preflightOptions = { ...productionOptions, preflightProduction: true };
const oldEntryFlag = `--previous-index-sha256=${previousIndexSha256}`;
const listProjectsArgs = ['pages', 'project', 'list', '--json'];
const listProductionArgs = [
  'pages',
  'deployment',
  'list',
  '--project-name',
  'aiao-desktop',
  '--environment',
  'production',
  '--json'
];
const productionProject = project('aiao-desktop', 'aiao-desktop-2.pages.dev, desktop.aiao.io, second.example.test');
const productionDeployment = {
  ...deployment(previousDeploymentId),
  Deployment: 'https://11111111.aiao-desktop-2.pages.dev'
};

function readonlyDeps(overrides = {}) {
  const { deps, calls } = fakeDeps({
    projects: [productionProject],
    deployments: [productionDeployment],
    ...overrides
  });
  for (const name of [
    'checkDist',
    'withUploadSnapshot',
    'scanBuild',
    'wranglerDeploy',
    'checkLive',
    'waitReachable',
    'git'
  ]) {
    deps[name] = () => assert.fail(`只读预检不应调用 ${name}`);
  }
  const wrangler = deps.wrangler;
  deps.wrangler = args => {
    assert.deepEqual(args, calls.wrangler.length === 0 ? listProjectsArgs : listProductionArgs);
    assert.ok(calls.wrangler.length < 2, '只允许两次列表查询');
    return wrangler(args);
  };
  return { deps: { ...deps, config: { ...CONFIG, customDomains: ['desktop.aiao.io'] } }, calls };
}

test('生产只读预检拒绝不合法的可选摘要及混用 Preview 或 dry-run', async () => {
  assert.deepEqual(parseArgs([preflightFlag, oldEntryFlag]), preflightOptions);
  const scenarios = [
    [[preflightFlag, '--previous-index-sha256=bad'], { previousIndexSha256: 'bad' }, /SHA-256/u],
    [[preflightFlag, oldEntryFlag, '--preview'], { preview: true }, /Preview/u],
    [[preflightFlag, oldEntryFlag, '--dry-run'], { dryRun: true }, /dry-run/u]
  ];
  for (const [argv, options, error] of scenarios) {
    const { deps, calls } = readonlyDeps();
    assert.throws(() => parseArgs(argv), error);
    await assert.rejects(runDeploy({ ...preflightOptions, ...options }, deps), error);
    assert.deepEqual(calls.wrangler, []);
    assert.deepEqual(calls.preflight, []);
  }
});

test('只读预检通过：只查项目与生产列表，两类请求均验证该部署的独立地址、生产别名与全部绑定域名', async () => {
  const { deps, calls } = readonlyDeps();
  assert.deepEqual(await runDeploy(preflightOptions, deps), { ok: true, previousDeploymentId });
  assert.deepEqual(calls.wrangler, [listProjectsArgs, listProductionArgs]);
  assert.deepEqual(
    calls.preflight,
    [false, true].flatMap(chromium =>
      [
        'https://11111111.aiao-desktop-2.pages.dev/',
        'https://aiao-desktop-2.pages.dev/',
        'https://desktop.aiao.io/',
        'https://second.example.test/'
      ].map(url => ({ url, chromium }))
    )
  );
});

test('只读预检找不到项目或旧生产版本时不新建；域名解绑或部署身份不符时不请求任何入口', async () => {
  const scenarios = [
    [{ projects: [project('other', 'other.pages.dev')] }, [listProjectsArgs], /未找到.*aiao-desktop/u],
    [{ deployments: [] }, [listProjectsArgs, listProductionArgs], /未找到上一版生产部署/u],
    [
      { projects: [project('aiao-desktop', 'aiao-desktop.pages.dev')] },
      [listProjectsArgs, listProductionArgs],
      /未绑定.*desktop\.aiao\.io/u
    ],
    [
      { deployments: [{ ...productionDeployment, Environment: 'Preview' }] },
      [listProjectsArgs, listProductionArgs],
      /环境或分支/u
    ],
    [
      { deployments: [{ ...productionDeployment, Branch: 'preview' }] },
      [listProjectsArgs, listProductionArgs],
      /环境或分支/u
    ],
    [
      { deployments: [{ ...productionDeployment, Deployment: 'https://22222222.aiao-desktop-2.pages.dev' }] },
      [listProjectsArgs, listProductionArgs],
      /部署编号与独立地址不一致/u
    ],
    [
      { deployments: [{ ...productionDeployment, Deployment: 'https://11111111.aiao-desktop-other.pages.dev' }] },
      [listProjectsArgs, listProductionArgs],
      /独立地址不属于.*Pages 项目/u
    ]
  ];
  for (const [fixture, queries, error] of scenarios) {
    const { deps, calls } = readonlyDeps(fixture);
    await assert.rejects(runDeploy(preflightOptions, deps), error);
    assert.deepEqual(calls.wrangler, queries);
    assert.deepEqual(calls.preflight, []);
  }
});

test('只读预检发现仅 Chromium 请求头收到改写的 HTML 时失败，不尝试修复或上传', async () => {
  const { deps, calls } = readonlyDeps({
    preflightBody: (url, chromium) =>
      url === 'https://desktop.aiao.io/' && chromium ? previousEntry + '<script></script>' : previousEntry
  });
  await assert.rejects(runDeploy(preflightOptions, deps), /Chromium 请求头.*desktop\.aiao\.io.*基准 SHA-256/u);
  assert.deepEqual(calls.wrangler, [listProjectsArgs, listProductionArgs]);
  assert.equal(calls.preflight.length, 8);
});

test('不传旧版摘要时按 Pages 记录选取回滚点并核验本次发布', async () => {
  const { deps, calls } = fakeDeps({
    projects: [project('aiao-desktop', 'aiao-desktop.pages.dev, desktop.aiao.io')],
    deployments: [deployment(previousDeploymentId)]
  });
  const result = await runDeploy(parseArgs([]), deps);
  assert.equal(result.ok, true);
  assert.equal(result.previousDeploymentId, previousDeploymentId);
  assert.deepEqual(calls.preflight, []);
  assert.equal(calls.deploy.length, 1);
  assert.equal(calls.live.length, 3);
});

test('不传旧版摘要的只读生产预检只查 Pages 记录', async () => {
  const { deps, calls } = readonlyDeps();
  assert.deepEqual(await runDeploy(parseArgs([preflightFlag]), deps), { ok: true, previousDeploymentId });
  assert.deepEqual(calls.wrangler, [listProjectsArgs, listProductionArgs]);
  assert.deepEqual(calls.preflight, []);
  const missing = readonlyDeps({ deployments: [] });
  await assert.rejects(runDeploy(parseArgs([preflightFlag]), missing.deps), /未找到上一版生产部署/u);
});

test('已有生产部署时，入口内容必须符合上一版摘要，两个客户端均核对独立地址和所有生产域名', async () => {
  const { deps, calls } = fakeDeps({
    projects: [project('aiao-desktop', 'aiao-desktop-2.pages.dev, desktop.aiao.io, second.example.test')],
    deployments: [{ ...deployment(previousDeploymentId), Deployment: 'https://11111111.aiao-desktop-2.pages.dev' }]
  });
  assert.equal((await runDeploy(productionOptions, deps)).ok, true);
  assert.deepEqual(
    calls.preflight,
    [false, true].flatMap(chromium =>
      [
        'https://11111111.aiao-desktop-2.pages.dev/',
        'https://aiao-desktop-2.pages.dev/',
        'https://desktop.aiao.io/',
        'https://second.example.test/'
      ].map(url => ({ url, chromium }))
    )
  );
});

test('自定义域仅改写 Chromium 响应，或发布者填错旧版摘要，均在上传前拒绝', async () => {
  for (const [options, preflightBody, error] of [
    [
      productionOptions,
      (url, chromium) =>
        url === 'https://desktop.aiao.io/' && chromium ? previousEntry + '<script></script>' : previousEntry,
      /Chromium.*desktop\.aiao\.io.*SHA-256/u
    ],
    [{ ...productionOptions, previousIndexSha256: FILES[0].sha256 }, () => previousEntry, /生产[\s\S]*基准 SHA-256/u]
  ]) {
    const { deps, calls } = fakeDeps({
      projects: [project('aiao-desktop', 'aiao-desktop.pages.dev, desktop.aiao.io')],
      deployments: [deployment(previousDeploymentId)],
      preflightBody
    });
    await assert.rejects(runDeploy(options, deps), error);
    assert.equal(calls.preflight.length, 6);
    assert.deepEqual(calls.deploy, []);
    assert.deepEqual(calls.live, []);
  }
});

test('配置中登记的生产域名若解绑，不能默默少验一个生产入口', async () => {
  const { deps, calls } = fakeDeps({
    projects: [project('aiao-desktop', 'aiao-desktop.pages.dev, other.example.test')],
    deployments: [deployment(previousDeploymentId)]
  });
  deps.config = { ...CONFIG, customDomains: ['desktop.aiao.io'] };
  await assert.rejects(runDeploy(parseArgs([]), deps), /未绑定.*desktop\.aiao\.io/u);
  assert.deepEqual(calls.preflight, []);
  assert.deepEqual(calls.deploy, []);
});

test('提供上一版入口摘要时，未查到生产部署必须拒绝，不能当成首次发布', async () => {
  for (const projects of [[], [project('aiao-desktop', 'aiao-desktop.pages.dev')]]) {
    const { deps, calls } = fakeDeps({ projects });
    await assert.rejects(runDeploy(productionOptions, deps), /未找到上一版生产部署/u);
    assert.ok(!calls.wrangler.some(args => args.includes('create')));
    assert.deepEqual(calls.preflight, []);
    assert.deepEqual(calls.deploy, []);
  }
});

test('上一版记录不是本项目的独立生产部署时不发起入口请求或上传', async () => {
  const previous = deployment(previousDeploymentId);
  for (const row of [
    { ...previous, Environment: 'Preview' },
    { ...previous, Branch: 'preview' },
    { ...previous, Deployment: 'https://aiao-desktop.pages.dev' },
    { ...previous, Deployment: 'https://11111111.aiao-vscode.pages.dev' }
  ]) {
    const { deps, calls } = fakeDeps({
      projects: [project('aiao-desktop', 'aiao-desktop.pages.dev')],
      deployments: [row]
    });
    await assert.rejects(runDeploy(parseArgs([]), deps), /不是当前生产配置|独立 HTTPS 部署地址/u);
    assert.deepEqual(calls.preflight, []);
    assert.deepEqual(calls.deploy, []);
  }
});

test('上一版独立地址必须与回滚部署编号一一对应，拒绝对另一部署的同字节首页取证', async () => {
  const previous = {
    ...deployment(previousDeploymentId),
    Deployment: 'https://22222222.aiao-desktop.pages.dev'
  };
  const { deps, calls } = fakeDeps({
    projects: [project('aiao-desktop', 'aiao-desktop.pages.dev, desktop.aiao.io')],
    deployments: [previous]
  });
  await assert.rejects(runDeploy(parseArgs([]), deps), /部署编号与独立地址不一致.*未上传/u);
  assert.deepEqual(calls.preflight, []);
  assert.deepEqual(calls.deploy, []);
});

test('上传后结构化编号与独立地址不一致、或返回另一项目时，不核对线上且提示先查面板', async () => {
  for (const url of [
    'https://22222222.aiao-desktop.pages.dev',
    'https://abc12345.aiao-vscode.pages.dev',
    'https://aiao-desktop.pages.dev'
  ]) {
    const { deps, calls } = fakeDeps({ projects: [project('aiao-desktop', 'aiao-desktop.pages.dev')] });
    const upload = deps.wranglerDeploy;
    deps.wranglerDeploy = async args => (await upload(args)).replaceAll('https://abc12345.aiao-desktop.pages.dev', url);
    await assert.rejects(runDeploy({ dryRun: false, preview: false }, deps), /上传可能已经完成.*先到 Pages 面板/u);
    assert.equal(calls.deploy.length, 1);
    assert.deepEqual(calls.reachable, []);
    assert.deepEqual(calls.live, []);
    assert.doesNotMatch(calls.log.join('\n'), /已上传：|独立部署只读复验/u);
  }
});

test('上传结果若重新指向发布前已存在的回滚点，即使字节相同也不算新部署', async () => {
  const previous = deployment('abc12345-0000-4000-8000-000000000000');
  const { deps, calls } = fakeDeps({
    projects: [project('aiao-desktop', 'aiao-desktop.pages.dev, desktop.aiao.io')],
    deployments: [previous]
  });
  await assert.rejects(runDeploy(productionOptions, deps), /上传结果仍指向上一版.*先到 Pages 面板/u);
  assert.equal(calls.deploy.length, 1);
  assert.deepEqual(calls.reachable, []);
  assert.deepEqual(calls.live, []);
});

test('上传前固定私有副本，并把快照而非原目录交给 Wrangler', async () => {
  const { deps, calls } = fakeDeps();
  const snapshot = '/private/aiao-desktop-upload/browser';
  let insideSnapshot = false;
  deps.withUploadSnapshot = async (source, files, upload) => {
    assert.equal(source, CONFIG.distDir);
    assert.deepEqual(files, FILES);
    insideSnapshot = true;
    try {
      return await upload(snapshot);
    } finally {
      insideSnapshot = false;
    }
  };
  const check = deps.checkDist;
  deps.checkDist = directory => {
    assert.equal(directory, insideSnapshot ? snapshot : CONFIG.distDir);
    return check(directory);
  };
  const query = deps.wrangler;
  deps.wrangler = args => {
    assert.equal(insideSnapshot, true);
    return query(args);
  };
  const upload = deps.wranglerDeploy;
  deps.wranglerDeploy = args => {
    assert.equal(insideSnapshot, true);
    return upload(args);
  };
  const result = await runDeploy({ dryRun: false, preview: false }, deps);
  assert.equal(result.ok, true);
  assert.deepEqual(calls.deploy, [deployArgs({ ...CONFIG, distDir: snapshot, branch: 'main', dirty: true })]);
  assert.equal(insideSnapshot, false);
});

async function uploadFixture(t) {
  const source = await mkdtemp(path.join(os.tmpdir(), 'aiao-desktop-upload-test-'));
  t.after(() => rm(source, { recursive: true, force: true }));
  await mkdir(path.join(source, 'assets'));
  await Promise.all(
    Object.entries({
      'index.html': 'entry 1',
      _headers: 'headers',
      _redirects: 'redirects',
      'assets/main.js': 'script',
      'ngsw.json': '{"timestamp":1}',
      'ngsw-worker.js': 'worker'
    }).map(([file, bytes]) => writeFile(path.join(source, file), bytes))
  );
  const { deps, calls } = fakeDeps();
  deps.config = { ...CONFIG, distDir: source };
  deps.checkDist = async distDir => ({ files: await listDistFiles(distDir), problems: [] });
  deps.withUploadSnapshot = withUploadSnapshot;
  deps.scanBuild = scanBuild;
  return { source, deps, calls };
}

test('上传使用经核验的副本：原目录随后被覆盖也不影响实际输入及入口指纹', async t => {
  const { source, deps, calls } = await uploadFixture(t);
  const baseline = await listDistFiles(source);
  const query = deps.wrangler;
  let snapshot;
  deps.wrangler = async args => {
    await writeFile(path.join(source, 'index.html'), 'entry 2');
    return query(args);
  };
  deps.wranglerDeploy = async args => {
    snapshot = args[2];
    assert.notEqual(snapshot, source);
    assert.deepEqual(await listDistFiles(snapshot), baseline);
    assert.equal(await readFile(path.join(snapshot, 'index.html'), 'utf8'), 'entry 1');
    if (process.platform !== 'win32') assert.equal((await stat(snapshot)).mode & 0o777, 0o700);
    return DEPLOY_OUTPUT;
  };
  assert.equal((await runDeploy({ dryRun: false, preview: false }, deps)).ok, true);
  assert.ok(snapshot);
  await assert.rejects(stat(snapshot), { code: 'ENOENT' });
  assert.ok(calls.log.some(line => line.includes(baseline.find(file => file.path === 'index.html').sha256)));
  assert.deepEqual(
    calls.live[0].files,
    baseline.map(file => file.path)
  );
});

test('同字节数的重建发生在复制前时，拒绝上传且清理副本', async t => {
  const { source, deps, calls } = await uploadFixture(t);
  let snapshot;
  const check = deps.checkDist;
  deps.checkDist = async distDir => {
    const result = await check(distDir);
    if (distDir === source) await writeFile(path.join(source, 'index.html'), 'entry 2');
    else snapshot = distDir;
    return result;
  };
  await assert.rejects(runDeploy({ dryRun: false, preview: false }, deps), /产物.*已改变/);
  assert.ok(snapshot);
  await assert.rejects(stat(snapshot), { code: 'ENOENT' });
  assert.deepEqual(calls.wrangler, []);
  assert.deepEqual(calls.deploy, []);
  assert.deepEqual(calls.live, []);
});

test('实际上传副本重新扫密钥，命中即停止且不回显匹配值', async t => {
  const { source, deps, calls } = await uploadFixture(t);
  const syntheticKey = `AKIA${'X'.repeat(16)}`;
  await writeFile(path.join(source, 'assets/main.js'), syntheticKey);
  await assert.rejects(runDeploy({ dryRun: false, preview: false }, deps), error => {
    assert.match(error.message, /assets\/main\.js: AWS 访问密钥/);
    assert.ok(!error.message.includes(syntheticKey));
    return true;
  });
  assert.deepEqual(calls.wrangler, []);
  assert.deepEqual(calls.deploy, []);
});

test('Wrangler 上传失败时也移除副本，不继续对账', async t => {
  const { deps, calls } = await uploadFixture(t);
  let snapshot;
  deps.wranglerDeploy = async args => {
    snapshot = args[2];
    throw new Error('upload failed');
  };
  await assert.rejects(runDeploy({ dryRun: false, preview: false }, deps), /upload failed/);
  assert.ok(snapshot);
  await assert.rejects(stat(snapshot), { code: 'ENOENT' });
  assert.deepEqual(calls.live, []);
});

test('项目不存在：先带 --force 新建，再发布；没有上一版可回滚', async () => {
  const { deps, calls } = fakeDeps({ projects: [project('aiao-vscode', 'aiao-vscode.pages.dev')] });
  const result = await runDeploy({ dryRun: false, preview: false }, deps);
  assert.equal(result.ok, true);
  assert.equal(result.previousDeploymentId, undefined);
  assert.deepEqual(calls.wrangler.at(-1), createProjectArgs(CONFIG));
  assert.ok(!calls.wrangler.some(args => args.includes('deployment')), '新项目没有历史部署可查');
  assert.equal(calls.deploy.length, 1);
  assert.deepEqual(
    calls.live.map(item => item.baseUrl),
    ['https://abc12345.aiao-desktop.pages.dev', 'https://aiao-desktop.pages.dev']
  );
});

test('--preview 发布到 Preview 分支，不核对自定义域名', async () => {
  const { deps, calls } = fakeDeps({
    projects: [project('aiao-desktop', 'aiao-desktop.pages.dev, desktop.aiao.io')],
    deployments: [deployment(previousDeploymentId)]
  });
  const result = await runDeploy({ dryRun: false, preview: true }, deps);
  assert.equal(result.ok, true);
  assert.deepEqual(calls.deploy, [deployArgs({ ...CONFIG, branch: 'preview', dirty: true })]);
  assert.deepEqual(calls.preflight, []);
  assert.deepEqual(
    calls.live.map(item => item.baseUrl),
    ['https://abc12345.aiao-desktop.pages.dev', 'https://preview.aiao-desktop.pages.dev']
  );
});

test('线上对账失败：整体失败，列出失败原因，并给出回滚点', async () => {
  const { deps, calls } = fakeDeps({
    projects: [project('aiao-desktop', 'aiao-desktop.pages.dev, desktop.aiao.io')],
    deployments: [deployment(previousDeploymentId)],
    failures: [{ path: 'index.html', reason: '内容与构建产物不一致' }]
  });
  const result = await runDeploy(productionOptions, deps);
  assert.equal(result.ok, false);
  const log = calls.log.join('\n');
  assert.match(log, /index\.html.*内容与构建产物不一致/);
  assert.match(log, new RegExp(`回滚.*${previousDeploymentId}`, 's'));
});

test('别名与自定义域名带传播等待，本次部署独有的部署地址要求立即一致', async () => {
  const { deps, calls } = fakeDeps({
    projects: [project('aiao-desktop', 'aiao-desktop.pages.dev, desktop.aiao.io')],
    deployments: [deployment(previousDeploymentId)]
  });
  await runDeploy(productionOptions, deps);
  assert.deepEqual(calls.propagation, {
    'https://abc12345.aiao-desktop.pages.dev': undefined,
    'https://aiao-desktop.pages.dev': CONFIG.propagation,
    'https://desktop.aiao.io': CONFIG.propagation
  });
  const preview = fakeDeps({ projects: [project('aiao-desktop', 'aiao-desktop.pages.dev')] });
  await runDeploy({ dryRun: false, preview: true }, preview.deps);
  assert.deepEqual(preview.calls.propagation['https://preview.aiao-desktop.pages.dev'], CONFIG.propagation);
});

test('别名还在传播时告诉用户在等什么与轮询窗口；等到一致，发布仍算成功', async () => {
  const { deps, calls } = fakeDeps({
    projects: [project('aiao-desktop', 'aiao-desktop.pages.dev')],
    stale: ['https://aiao-desktop.pages.dev']
  });
  const result = await runDeploy({ dryRun: false, preview: false }, deps);
  assert.equal(result.ok, true);
  assert.match(
    calls.log.join('\n'),
    /… https:\/\/aiao-desktop\.pages\.dev 还不是本次部署（内容与构建产物不一致.*）.*轮询窗口 120 秒（请求另有超时）/
  );
});

test('只有生产别名核对失败时提示检查部署指向和边缘改写', async () => {
  const failures = [{ path: 'index.html', reason: '内容与构建产物不一致；已等待 120 秒仍未指向本次部署' }];
  const alias = fakeDeps({
    projects: [project('aiao-desktop', 'aiao-desktop.pages.dev, desktop.aiao.io')],
    deployments: [deployment(previousDeploymentId)],
    failures
  });
  assert.equal((await runDeploy(productionOptions, alias.deps)).ok, false);
  const summary = alias.calls.log.join('\n');
  assert.match(summary, /部署地址已逐文件核对通过.*部署指向和边缘改写/u);
  assert.doesNotMatch(summary, /verify-upload|多半是边缘节点的传播/u);

  const deployed = fakeDeps({
    projects: [project('aiao-desktop', 'aiao-desktop.pages.dev')],
    deployments: [deployment(previousDeploymentId)],
    failures,
    failingHosts: ['abc12345.aiao-desktop.pages.dev']
  });
  assert.equal((await runDeploy(productionOptions, deployed.deps)).ok, false);
  assert.doesNotMatch(deployed.calls.log.join('\n'), /部署地址已逐文件核对通过/);
});

test('Preview 别名失败时不建议用默认的线上生产入口巡检', async () => {
  const { calls, deps } = fakeDeps({
    projects: [project('aiao-desktop', 'aiao-desktop.pages.dev')],
    failures: [{ path: 'index.html', reason: '入口字节不同' }],
    failingHosts: ['preview.aiao-desktop.pages.dev']
  });
  assert.equal((await runDeploy({ dryRun: false, preview: true }, deps)).ok, false);
  assert.match(calls.log.join('\n'), /Preview 别名.*preview\.aiao-desktop\.pages\.dev/u);
  assert.doesNotMatch(calls.log.join('\n'), /inspect-live|verify-upload/u);
});

test('核对每个地址前先等它连得上：新项目的子域名证书要几分钟才签发', async () => {
  const { deps, calls } = fakeDeps({ projects: [project('aiao-desktop', 'aiao-desktop.pages.dev')] });
  await runDeploy({ dryRun: false, preview: false }, deps);
  assert.deepEqual(calls.reachable, ['https://abc12345.aiao-desktop.pages.dev', 'https://aiao-desktop.pages.dev']);
});

test('地址一直连不上：该地址记为失败、不再逐文件请求，其余地址照常核对', async () => {
  const { deps, calls } = fakeDeps({
    projects: [project('aiao-desktop', 'aiao-desktop.pages.dev')],
    unreachable: ['https://abc12345.aiao-desktop.pages.dev']
  });
  const result = await runDeploy({ dryRun: false, preview: false }, deps);
  assert.equal(result.ok, false);
  assert.deepEqual(
    calls.live.map(item => item.baseUrl),
    ['https://aiao-desktop.pages.dev']
  );
  const log = calls.log.join('\n');
  assert.match(log, /暂时连不上.*ERR_SSL_TLS_ALERT_HANDSHAKE_FAILURE/);
  assert.match(log, /180 秒内一直连不上/);
});

test('部署落在了预期之外的环境（项目的生产分支被改过）：发布算失败，不去核对线上', async () => {
  const { deps, calls } = fakeDeps({
    projects: [project('aiao-desktop', 'aiao-desktop.pages.dev')],
    environment: 'preview'
  });
  const result = await runDeploy({ dryRun: false, preview: false }, deps);
  assert.equal(result.ok, false);
  assert.equal(result.deploymentId, 'abc12345-0000-4000-8000-000000000000');
  assert.deepEqual(calls.live, []);
  assert.match(calls.log.join('\n'), /preview 环境.*期望 production.*Production branch/s);
});
