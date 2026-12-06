// 一键发布 Aiao Desktop 到 Cloudflare Pages（D-16）：
//   pnpm nx run aiao-desktop:deploy -- --previous-index-sha256=<上线前留存的旧版入口摘要>
// Nx 先完成正式构建与密钥扫描；本脚本再检查产物、必要时新建 Pages 项目、上传，并把线上文件与实际交给上传工具的产物逐个对账。
import { execFileSync } from 'node:child_process';
import { setDefaultResultOrder } from 'node:dns';
import { copyFile, mkdir, mkdtemp, readFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import { scanBuild } from '../check-web-secrets.mjs';
import { deployConfig } from './config.mjs';
import { checkDist } from './dist-check.mjs';
import { inspectEntrypoints } from './inspect-live.mjs';
import { checkLive, releaseVersionFiles, waitUntilReachable } from './live-check.mjs';
import { runProcess } from './run-process.mjs';
import { deploymentOrigin, projectDomain, releaseAliasTargets, writeUploadInventory } from './upload-inventory.mjs';

const USAGE =
  'pnpm nx run aiao-desktop:deploy -- [--dry-run] [--preview] [--previous-index-sha256=<摘要>]；只读预检用 aiao-desktop:preflight-production';
const previousPinFlag = '--previous-index-sha256';
const isDigest = value => typeof value === 'string' && /^[a-f0-9]{64}$/u.test(value);

function checkOptions({ previousIndexSha256, preview, dryRun, preflightProduction }) {
  if (preflightProduction && (preview || dryRun)) throw new Error('生产只读预检不能与 Preview 或 --dry-run 并用。');
  if (previousIndexSha256 === undefined) {
    if (preflightProduction) throw new Error(`生产只读预检必须提供 ${previousPinFlag}=<独立留存的上一版入口摘要>。`);
    return;
  }
  if (preview) throw new Error(`${previousPinFlag} 只用于生产发布，不能与 Preview 并用。`);
  if (!isDigest(previousIndexSha256)) throw new Error(`${previousPinFlag} 必须是 64 位小写十六进制 SHA-256。`);
}

/**
 * 解析命令行：`--dry-run` 只检查产物不发布，`--preview` 发布到 Preview，`--preflight-production` 只读核对现有生产部署。
 *
 * @throws 出现未知参数——不忽略，免得拼错 `--preview` 时悄悄发到生产
 */
export function parseArgs(argv) {
  const options = { dryRun: false, preview: false };
  for (const argument of argv) {
    if (argument === '--dry-run') options.dryRun = true;
    else if (argument === '--preview') options.preview = true;
    else if (argument === '--preflight-production') options.preflightProduction = true;
    else if (argument.startsWith(`${previousPinFlag}=`)) {
      if (Object.hasOwn(options, 'previousIndexSha256')) throw new Error(`${previousPinFlag} 不能重复指定。`);
      options.previousIndexSha256 = argument.slice(previousPinFlag.length + 1);
    } else throw new Error(`未知参数 ${argument}。用法：${USAGE}`);
  }
  checkOptions(options);
  return options;
}

/**
 * wrangler 子进程的环境。本机直连 Cloudflare 的 IPv4 地址时 OAuth 刷新会超时（报未登录，令牌其实没坏），
 * 所以默认让 DNS 结果 IPv6 优先；环境里已有 `--dns-result-order` 时尊重它。
 */
export function wranglerEnv(env) {
  const options = env.NODE_OPTIONS ?? '';
  if (options.includes('--dns-result-order')) return { ...env };
  return { ...env, NODE_OPTIONS: `${options} --dns-result-order=ipv6first`.trim() };
}

/** 新建经典 Pages 项目。wrangler 4.158 不带 `--force` 会转给 Workers 版 Pages 并失败；项目建好后不再需要它。 */
export function createProjectArgs({ projectName, productionBranch }) {
  return ['pages', 'project', 'create', projectName, '--production-branch', productionBranch, '--force'];
}

/**
 * 上传产物。分支必须显式给：省略时 wrangler 取当前 Git 分支，只会更新 Preview。
 * 提交哈希与说明由 wrangler 从工作目录的 Git 读取；脏标记显式给出，工作区有未提交改动时 wrangler 不再警告，
 * 部署记录里的「未提交」也和实际一致。
 */
export function deployArgs({ distDir, projectName, branch, dirty }) {
  return ['pages', 'deploy', distDir, '--project-name', projectName, '--branch', branch, `--commit-dirty=${dirty}`];
}

function parseJsonArray(text, label) {
  let value;
  try {
    value = JSON.parse(text);
  } catch (cause) {
    throw new Error(`无法解析 wrangler 的${label}：${text.slice(0, 200)}`, { cause });
  }
  if (!Array.isArray(value)) throw new Error(`wrangler 的${label}不是数组：${text.slice(0, 200)}`);
  return value;
}

const isText = value => typeof value === 'string';

/** 解析 `wrangler pages project list --json`。 */
export function parseProjects(text) {
  return parseJsonArray(text, '项目列表').map(entry => {
    if (!isText(entry['Project Name']) || !isText(entry['Project Domains'])) {
      throw new Error(`wrangler 的项目列表格式不对：${JSON.stringify(entry)}`);
    }
    const domains = entry['Project Domains'].split(',').map(domain => domain.trim());
    return { name: entry['Project Name'], domains: domains.filter(Boolean) };
  });
}

/** 解析 `wrangler pages deployment list --json`，最新的在前。 */
export function parseDeployments(text) {
  return parseJsonArray(text, '部署列表').map(entry => {
    const fields = [entry.Id, entry.Environment, entry.Branch, entry.Source, entry.Deployment];
    if (!fields.every(isText)) throw new Error(`wrangler 的部署列表格式不对：${JSON.stringify(entry)}`);
    return {
      id: entry.Id,
      environment: entry.Environment,
      branch: entry.Branch,
      source: entry.Source,
      url: entry.Deployment
    };
  });
}

/** 解析结构化输出的一行；发生在上传成功之后，报错要让操作者明白不是「发布失败」，而是读不懂输出。 */
function parseOutputLine(line, number) {
  const invalid = cause =>
    new Error(
      `wrangler 的结构化输出第 ${number} 行不是 JSON${cause ? '' : ' 对象'}：${line.slice(0, 120)}。` +
        '上传可能已经完成，先到 Pages 面板核对是否已有新部署，再决定要不要重新发布；若是 wrangler 升级后输出格式变了，核对 wrangler 版本',
      { cause }
    );
  let record;
  try {
    record = JSON.parse(line);
  } catch (cause) {
    throw invalid(cause);
  }
  if (record === null || typeof record !== 'object') throw invalid();
  return record;
}

/**
 * 从 `WRANGLER_OUTPUT_FILE_PATH` 的结构化输出里取本次部署的地址与编号。
 *
 * @throws 有读不懂的行（带行号与内容摘要，提醒上传可能已经完成），或没有 `pages-deploy-detailed` 记录——
 *   不去解析人读的日志，升级 wrangler 后格式变了要明确报出
 */
export function parseDeployOutput(text) {
  const records = text
    .split('\n')
    .flatMap((line, index) => (line.trim() === '' ? [] : [parseOutputLine(line, index + 1)]));
  const detail = records.find(record => record.type === 'pages-deploy-detailed');
  if (!detail || !isText(detail.url) || !isText(detail.deployment_id)) {
    throw new Error(
      'wrangler 的结构化输出里没有可用的 pages-deploy-detailed 记录，无法确定本次部署的地址；核对 wrangler 版本'
    );
  }
  return { deploymentId: detail.deployment_id, url: detail.url, environment: detail.environment };
}

/**
 * 发布后要核对哪些地址。部署地址（`full: true`）是本次上传独有的，逐文件对账、要求立即一致；别名与自定义域名（`full: false`）
 * 只核对入口和 PWA 版本文件，免得在慢网络上把同样的 13 MB 下载好几遍；
 * 它们在发布后的传播窗口里可能还回上一版部署，所以内容不一致时要有界地等一等（`propagation`），见 `verifyTargets`。
 *
 * @param options.deploymentUrl wrangler 给出的本次部署地址 `https://<编号>.<项目>.pages.dev`
 * @param options.customDomains 项目绑定的自定义域名（只对生产分支有意义）
 */
export function liveTargets({ deploymentUrl, customDomains, branch, productionBranch }) {
  const pagesDomain = projectDomain(deploymentUrl);
  const targets = [{ label: '部署地址', url: deploymentUrl, full: true }];
  return [...targets, ...releaseAliasTargets({ pagesDomain, branch, productionBranch, customDomains })];
}

const shellArgument = value => `'${value.replaceAll("'", "'\"'\"'")}'`;

const formatBytes = bytes => `${(bytes / 1024 / 1024).toFixed(1)} MB`;

/** 先等地址连得上；一直连不上就记成该地址的一条失败（路径记为「(连接)」），不再逐文件请求。 */
async function reachable(target, deps) {
  const onWait = reason => {
    deps.log(`… ${target.url} 暂时连不上（${reason}）。新建项目的子域名证书要几分钟才签发，等它就绪`);
  };
  try {
    await deps.waitReachable({ baseUrl: target.url, onWait });
    return undefined;
  } catch (error) {
    return { path: '(连接)', reason: error.message };
  }
}

/** 别名与自定义域名还在回上一版部署：告诉用户在等什么、最多等多久（本次部署独有的地址没有这一步）。 */
function propagationNotice(target, deps) {
  const seconds = Math.round(deps.config.propagation.timeoutMs / 1000);
  return ({ reason }) => {
    deps.log(
      `… ${target.url} 还不是本次部署（${reason}）。别名与自定义域名要等边缘节点传播，轮询窗口 ${seconds} 秒（请求另有超时）`
    );
  };
}

async function verifyTargets(targets, { files, versionFiles }, deps) {
  const failures = [];
  for (const target of targets) {
    const unreachable = await reachable(target, deps);
    const result =
      unreachable ?
        { checked: 0, failures: [unreachable] }
      : await deps.checkLive({
          baseUrl: target.url,
          files: target.full ? files : versionFiles,
          // 本次部署独有的地址要求立即一致；别名与自定义域名在传播窗口里可能还回旧部署，内容不一致时有界地等
          propagation: target.full ? undefined : deps.config.propagation,
          onWait: propagationNotice(target, deps)
        });
    if (result.failures.length === 0) {
      deps.log(`✅ 线上对账 ${target.label} ${target.url}：${result.checked} 个文件与构建产物一致，均带托管响应头`);
      continue;
    }
    deps.log(`❌ 线上对账 ${target.label} ${target.url}：`);
    for (const failure of result.failures) deps.log(`   - ${failure.path}：${failure.reason}`);
    failures.push(...result.failures.map(failure => ({ ...failure, url: target.url })));
  }
  return failures;
}

const verifyUploadCommand = (inventory, url) =>
  `pnpm nx run aiao-desktop:verify-upload -- ${shellArgument(inventory.path)} ${inventory.sha256} ${shellArgument(url)}`;

function aliasRecheck({ config, branch, deploymentUrl, inventory }) {
  const command = `${verifyUploadCommand(inventory, deploymentUrl)} --aliases`;
  if (branch === config.productionBranch)
    return `   部署地址已逐文件核对通过；别名或自定义域名仍不一致，可能是传播或边缘改写。用 ${command} 复核已登记域名的入口与 PWA 文件，再决定是否回滚`;
  return `   Preview 别名 https://${branch}.${projectDomain(deploymentUrl)} 仍不一致；用 ${command} 复核，不检查生产入口来替代`;
}

function summarize({ deps, deployed, branch, previous, source, failures, inventory }) {
  const { log, config } = deps;
  log('');
  log(failures.length === 0 ? '🎉 发布完成' : '❌ 已上传，但线上核对没有通过（上面列出了原因）');
  log(`   部署：${deployed.url}（${deployed.deploymentId}）`);
  if (branch === config.productionBranch) log(`   生产：https://${projectDomain(deployed.url)}`);
  log(`   源提交：${source.hash}${source.dirty ? '（含未提交改动）' : ''}`);
  if (failures.length > 0 && failures.every(failure => failure.url !== deployed.url)) {
    log(aliasRecheck({ config, branch, deploymentUrl: deployed.url, inventory }));
  }
  if (previous) {
    log(
      `   回滚点：${previous.id}（源 ${previous.source || '未知'}）——Pages 面板 → ${config.projectName} → Deployments → 该部署 → Rollback to this deployment`
    );
  }
}

const customDomainsOf = project => project.domains.filter(domain => !domain.endsWith('.pages.dev'));

function checkKnownDomains(config, domains) {
  const missing = config.customDomains.filter(domain => !domains.includes(domain));
  if (missing.length > 0) throw new Error(`Pages 项目未绑定登记的生产域名：${missing.join('、')}；未上传。`);
}

function checkHasPrevious(previous, previousIndexSha256) {
  if (!previous && previousIndexSha256 !== undefined) {
    throw new Error('已指定上一版入口摘要，但未找到上一版生产部署；未新建项目或上传。');
  }
}

function boundDeploymentOrigin({ url, id }, config) {
  const origin = deploymentOrigin(url, config.projectName);
  const label = new URL(origin).hostname.split('.')[0];
  if (!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/u.test(id) || id.slice(0, 8) !== label) {
    throw new Error('部署编号与独立地址不一致。');
  }
  return origin;
}

function verifyUploadedIdentity(deployed, previous, config) {
  try {
    const url = boundDeploymentOrigin({ url: deployed.url, id: deployed.deploymentId }, config);
    if (previous?.id === deployed.deploymentId || (previous && new URL(previous.url).origin === url)) {
      throw new Error('上传结果仍指向上一版生产部署。');
    }
    return { ...deployed, url };
  } catch (cause) {
    throw new Error(`${cause.message} 上传可能已经完成，先到 Pages 面板核对，不要直接重试。`, { cause });
  }
}

/** 使用发布者独立留存的旧入口摘要预检，不从线上取预期值。 */
async function verifyPreviousProduction(previous, project, domains, previousIndexSha256, deps) {
  if (previousIndexSha256 === undefined)
    throw new Error(`已有生产部署，请用 ${previousPinFlag}=<摘要> 提供上一版上传时另存的入口 SHA-256；未上传。`);
  const { config } = deps;
  let deploymentUrl;
  try {
    deploymentUrl = boundDeploymentOrigin(previous, config);
    if (!project.domains.includes(projectDomain(deploymentUrl))) {
      throw new Error('独立地址不属于项目列表中的 Pages 项目域名。');
    }
  } catch (cause) {
    throw new Error(`上一版：${cause.message} 未上传。`, { cause });
  }
  const targets = liveTargets({
    deploymentUrl,
    customDomains: domains,
    branch: config.productionBranch,
    productionBranch: config.productionBranch
  });
  const entryUrls = targets.map(target => new URL('/', target.url).href);
  deps.log(
    `… 上一版生产 ${previous.id}（分支 ${previous.branch}，源 ${previous.source || '未知'}）：${entryUrls.join('、')}`
  );
  const report = await deps.inspectEntrypoints({
    targets: entryUrls,
    requiredHeaders: config.requiredHeaders,
    expectedIndexSha256: previousIndexSha256
  });
  if (!report.passed) {
    const failures = [report.entries, report.chromiumHeaders.entries].flatMap((entries, index) =>
      entries.flatMap(({ url, problems }) =>
        problems.map(problem => `${index ? 'Chromium 请求头 ' : ''}${url}：${problem}`)
      )
    );
    throw new Error(`上一版生产入口预检未通过（${previous.id}），未上传。\n${failures.join('\n')}`);
  }
  deps.log(
    `✅ 上一版生产入口预检通过（${previous.id}）：${targets.length} 个地址均匹配留存的 SHA-256 ${previousIndexSha256}`
  );
}

async function findProject(deps) {
  const listed = parseProjects(await deps.wrangler(['pages', 'project', 'list', '--json']));
  return listed.find(project => project.name === deps.config.projectName);
}

async function readProductionBaseline(project, previousIndexSha256, deps) {
  const { config } = deps;
  const domains = customDomainsOf(project);
  const args = [
    'pages',
    'deployment',
    'list',
    '--project-name',
    config.projectName,
    '--environment',
    'production',
    '--json'
  ];
  const previous = parseDeployments(await deps.wrangler(args))[0];
  checkHasPrevious(previous, previousIndexSha256);
  if (previous && (previous.environment.toLowerCase() !== 'production' || previous.branch !== config.productionBranch))
    throw new Error('上一版部署的环境或分支不是当前生产配置；未上传。');
  if (!previous) {
    deps.log('… 项目还没有生产部署');
    return { domains };
  }
  checkKnownDomains(config, domains);
  await verifyPreviousProduction(previous, project, domains, previousIndexSha256, deps);
  return { domains, previous };
}

async function preflightProduction(previousIndexSha256, deps) {
  const project = await findProject(deps);
  if (!project) throw new Error(`未找到 Pages 项目 ${deps.config.projectName}；只读预检不会新建项目。`);
  const { previous } = await readProductionBaseline(project, previousIndexSha256, deps);
  return { ok: true, previousDeploymentId: previous.id };
}

/** 只有发布路径可以新建项目，已有生产部署则先预检。 */
async function prepareProject({ config, production, previousIndexSha256, deps }) {
  const project = await findProject(deps);
  if (!project) {
    checkHasPrevious(undefined, previousIndexSha256);
    deps.log(`… 新建 Pages 项目 ${config.projectName}`);
    await deps.wrangler(createProjectArgs(config));
  }
  if (!project || !production) return { domains: [] };
  return readProductionBaseline(project, previousIndexSha256, deps);
}

/** 在私有临时目录中复制清单里的文件，包括 Pages 专用配置，上传结束后移除副本。 */
export async function withUploadSnapshot(source, files, upload) {
  const directory = await mkdtemp(path.join(os.tmpdir(), 'aiao-desktop-upload-'));
  try {
    for (const file of files) {
      const target = path.join(directory, file.path);
      await mkdir(path.dirname(target), { recursive: true });
      await copyFile(path.join(source, file.path), target);
    }
    return await upload(directory);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}

async function uploadSnapshot({ config, files, branch, production, previousIndexSha256, source, deps }) {
  return deps.withUploadSnapshot(config.distDir, files, async distDir => {
    const snapshot = await deps.checkDist(distDir);
    if (!isDeepStrictEqual(snapshot.files, files))
      throw new Error('产物在准备上传副本时已改变，请停止重新构建后重试。');
    if (snapshot.problems.length > 0) throw new Error(snapshot.problems.join('；'));
    const { filesScanned, findings } = await deps.scanBuild({ distDir });
    if (!filesScanned) throw new Error('上传副本里没有可扫描的文本文件。');
    if (findings.length > 0)
      throw new Error(`上传副本命中敏感密钥形状：${findings.map(({ file, kind }) => `${file}: ${kind}`).join('；')}`);
    const inventory = await deps.recordUploadInventory(snapshot.files, branch, source);
    deps.log(`   上传指纹（上传前保存）：${inventory.path}（SHA-256 ${inventory.sha256}）`);
    const { domains, previous } = await prepareProject({ config, production, previousIndexSha256, deps });
    const args = deployArgs({ ...config, distDir, branch, dirty: source.dirty });
    const deployed = verifyUploadedIdentity(parseDeployOutput(await deps.wranglerDeploy(args)), previous, config);
    return { domains, previous, inventory, deployed };
  });
}

/**
 * 只读预检不接触产物；发布流程为产物检查 → 校验上传副本 → 项目就绪 → 上传 → 线上对账。失败即停止。
 *
 * @param options `parseArgs` 的结果
 * @param deps 外部依赖（wrangler、产物检查、线上对账、Git、日志），测试用替身
 * @returns `ok` 表示全部通过；`previousDeploymentId` 是发布前的生产部署，用于回滚
 */
export async function runDeploy(options, deps) {
  const { config, log } = deps;
  checkOptions(options);
  if (options.preflightProduction) return preflightProduction(options.previousIndexSha256, deps);
  const branch = options.preview ? config.previewBranch : config.productionBranch;
  const production = branch === config.productionBranch;
  log(`🚀 发布 ${config.projectName} 到 Cloudflare Pages（${production ? '生产' : 'Preview'}，分支 ${branch}）`);

  const { files, problems } = await deps.checkDist(config.distDir);
  if (problems.length > 0) {
    for (const problem of problems) log(`❌ ${problem}`);
    return { ok: false };
  }
  const total = files.reduce((sum, file) => sum + file.size, 0);
  log(`✅ 产物检查：${files.length} 个文件，${formatBytes(total)}，托管响应头（跨源隔离、防嵌入）齐全`);

  const versionFiles = releaseVersionFiles(files);
  const entrySha256 = versionFiles.find(file => file.path === 'index.html').sha256;
  const source = deps.git();
  if (options.dryRun) {
    log(`   候选入口 index.html SHA-256：${entrySha256}`);
    const args = deployArgs({ ...config, distDir: '<校验后的临时产物目录>', branch, dirty: source.dirty });
    log(`🧪 dry-run：不新建项目、不上传。将执行：wrangler ${args.join(' ')}`);
    return { ok: true, dryRun: true };
  }

  const { domains, previous, inventory, deployed } = await uploadSnapshot({
    config,
    files,
    branch,
    production,
    previousIndexSha256: options.previousIndexSha256,
    source,
    deps
  });
  log(`✅ 已上传：${deployed.url}`);
  log(`   上传入口 index.html SHA-256：${entrySha256}`);
  log(`   独立部署只读复验：${verifyUploadCommand(inventory, deployed.url)}`);
  const expected = production ? 'production' : 'preview';
  if (deployed.environment !== expected) {
    log(
      `❌ 这次部署落在 ${deployed.environment} 环境，期望 ${expected}：到 Pages 面板核对项目设置里的 Production branch 是不是 ${branch}`
    );
    return { ok: false, deploymentId: deployed.deploymentId };
  }

  const targets = liveTargets({
    deploymentUrl: deployed.url,
    customDomains: domains,
    branch,
    productionBranch: config.productionBranch
  });
  const failures = await verifyTargets(targets, { files, versionFiles }, deps);
  summarize({ deps, deployed, branch, previous, source, failures, inventory });
  return {
    ok: failures.length === 0,
    deploymentId: deployed.deploymentId,
    previousDeploymentId: previous?.id,
    failures
  };
}

const QUERY_TIMEOUT_HINT = '；多半是网络停滞，检查网络后重试当前命令';
const uploadTimeoutHint = projectName =>
  `；上传可能已经部分或全部完成：先到 Pages 面板 → ${projectName} → Deployments 核对有没有新部署，确认后再决定要不要重新发布`;

/**
 * 经 `pnpm dlx` 跑固定版本的 wrangler 的命令行与 {@link runProcess} 选项（时限、失败提示）。
 *
 * @param options.capture 返回 stdout（查询）；否则整个输出原样显示（上传）
 * @param options.upload 上传整个产物目录，用长时限并在超时时提醒核对是否已经产生部署；其余是几秒的查询
 * @param options.env 追加的环境变量
 */
export function wranglerCommand(config, args, { capture = false, upload = false, env = {} } = {}) {
  return {
    command: 'pnpm',
    // silent 只去掉 pnpm 自己的「Done in」行；dlx 解析失败等错误仍会显示
    args: ['--reporter=silent', 'dlx', `wrangler@${config.wranglerVersion}`, ...args],
    options: {
      cwd: config.workDir,
      env: { ...wranglerEnv(process.env), ...env },
      capture,
      label: `wrangler ${args.slice(0, 3).join(' ')}`,
      timeoutMs: upload ? config.wranglerTimeoutMs.upload : config.wranglerTimeoutMs.query,
      failureHint: `；若提示未登录，先执行 pnpm dlx wrangler@${config.wranglerVersion} login`,
      timeoutHint: upload ? uploadTimeoutHint(config.projectName) : QUERY_TIMEOUT_HINT
    }
  };
}

function runWrangler(config, args, options) {
  const { command, args: commandArgs, options: processOptions } = wranglerCommand(config, args, options);
  return runProcess(command, commandArgs, processOptions);
}

/** 上传，并通过 `WRANGLER_OUTPUT_FILE_PATH` 取回结构化的部署记录。 */
async function wranglerDeploy(config, args) {
  const directory = await mkdtemp(path.join(os.tmpdir(), 'aiao-desktop-deploy-'));
  try {
    const outputFile = path.join(directory, 'wrangler-output.ndjson');
    await runWrangler(config, args, { upload: true, env: { WRANGLER_OUTPUT_FILE_PATH: outputFile } });
    return await readFile(outputFile, 'utf8');
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}

function readGitState(config) {
  const git = args => execFileSync('git', args, { cwd: config.workDir, encoding: 'utf8' }).trim();
  return { hash: git(['rev-parse', '--short', 'HEAD']), dirty: git(['status', '--porcelain']) !== '' };
}

function createDeps(config) {
  return {
    config,
    checkDist: distDir => checkDist({ distDir, requiredHeaders: config.requiredHeaders }),
    withUploadSnapshot,
    scanBuild,
    recordUploadInventory: (files, branch, source) =>
      writeUploadInventory(config.inventoryDir, config, files, branch, source),
    wrangler: args => runWrangler(config, args, { capture: true }),
    wranglerDeploy: args => wranglerDeploy(config, args),
    inspectEntrypoints,
    waitReachable: options => waitUntilReachable(options),
    checkLive: ({ baseUrl, files, propagation, onWait }) =>
      checkLive({
        files,
        baseUrl,
        requiredHeaders: config.requiredHeaders,
        propagation,
        onWait
      }),
    git: () => readGitState(config),
    log: message => console.log(message)
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  try {
    setDefaultResultOrder('ipv6first');
    const result = await runDeploy(parseArgs(process.argv.slice(2)), createDeps(deployConfig));
    process.exitCode = result.ok ? 0 : 1;
  } catch (error) {
    console.error(`❌ ${error.message}`);
    if (error.cause) console.error(`   原因：${error.cause.message ?? error.cause}`);
    process.exitCode = 1;
  }
}
