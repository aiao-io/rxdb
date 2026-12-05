import { createHash } from 'node:crypto';
import { setDefaultResultOrder } from 'node:dns';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { deployConfig } from './config.mjs';
import { checkLive, releaseVersionFiles } from './live-check.mjs';

const format = 'aiao-desktop.upload-inventory';
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
const isDigest = value => typeof value === 'string' && /^[0-9a-f]{64}$/u.test(value);

function isFileFingerprint(file) {
  return (
    typeof file?.path === 'string' &&
    !file.path.includes('\\') &&
    [...file.path].every(character => character.charCodeAt(0) >= 32) &&
    file.path.split('/').every(part => part && part !== '.' && part !== '..') &&
    Number.isSafeInteger(file.size) &&
    file.size >= 0 &&
    isDigest(file.sha256)
  );
}

function validateInventory(inventory, config) {
  if (
    inventory?.format !== format ||
    inventory.version !== 1 ||
    inventory.projectName !== config.projectName ||
    ![config.productionBranch, config.previewBranch].includes(inventory.branch) ||
    !/^[0-9a-f]{7,64}$/u.test(inventory.source?.hash ?? '') ||
    typeof inventory.source?.dirty !== 'boolean' ||
    !Array.isArray(inventory.files) ||
    !inventory.files.every(isFileFingerprint)
  )
    throw new Error('上传指纹格式不合法或不是当前 Pages 项目的基准。');
  const paths = new Set(inventory.files.map(file => file.path));
  if (paths.size !== inventory.files.length || !paths.has('index.html') || !paths.has('_headers')) {
    throw new Error('上传指纹含重复路径或缺少 index.html、_headers。');
  }
}

/** 将 Pages 的独立部署地址规范为 HTTPS Origin，拒绝别名或其他项目。 */
export function deploymentOrigin(url, projectName) {
  const match = /^https:\/\/[0-9a-f]{8}\.([a-z0-9-]+)\.pages\.dev\/?$/u.exec(url);
  const project = match?.[1];
  if (!project || !(project === projectName || project.startsWith(`${projectName}-`))) {
    throw new Error('请使用本次上传的独立 HTTPS 部署地址（八位部署编号开头），不要使用别名或自定义域名。');
  }
  return new URL(url).origin;
}

/** 从独立部署地址取得原项目域名，保留 Pages 自动分配的项目后缀。 */
export const projectDomain = deploymentUrl => new URL(deploymentUrl).hostname.split('.').slice(1).join('.');

/** 生产页与已登记自定义域，或独立的 Preview 别名。 */
export function releaseAliasTargets({ pagesDomain, branch, productionBranch, customDomains }) {
  if (branch !== productionBranch)
    return [{ label: 'Preview 别名', url: `https://${branch}.${pagesDomain}`, full: false }];
  return [
    { label: '生产地址', url: `https://${pagesDomain}`, full: false },
    ...customDomains.map(domain => ({ label: '自定义域名', url: `https://${domain}`, full: false }))
  ];
}

/** 在实际上传前保存已校验的副本指纹，不覆盖任何旧基准。 */
export async function writeUploadInventory(root, config, files, branch, source) {
  const inventory = { format, version: 1, projectName: config.projectName, branch, source, files };
  validateInventory(inventory, config);
  await mkdir(root, { recursive: true, mode: 0o700 });
  const directory = await mkdtemp(path.join(root, 'upload-'));
  const file = path.join(directory, 'inventory.json');
  try {
    const bytes = `${JSON.stringify(inventory, null, 2)}\n`;
    await writeFile(file, bytes, { mode: 0o600, flag: 'wx', flush: true });
    return { path: file, sha256: sha256(bytes) };
  } catch (error) {
    await rm(directory, { recursive: true, force: true });
    throw error;
  }
}

/** 不把可能被截短、改写或拿错的清单当作上传前基准。 */
export function readUploadInventory(bytes, expectedSha256) {
  if (!isDigest(expectedSha256) || sha256(bytes) !== expectedSha256) {
    throw new Error('指纹文件 SHA-256 与上传前打印的摘要不一致。');
  }
  return JSON.parse(bytes);
}

/** 针对独立部署地址逐字节复验，不读取构建目录、不写入线上。 */
export async function verifyUpload(inventory, url, config, fetchImpl = fetch) {
  validateInventory(inventory, config);
  const baseUrl = deploymentOrigin(url, inventory.projectName);
  return checkLive({ files: inventory.files, baseUrl, requiredHeaders: config.requiredHeaders, fetchImpl });
}

/** 从同一份上传指纹复验别名，不从别名回取预期值。 */
export async function verifyUploadAliases(inventory, url, config, fetchImpl = fetch) {
  validateInventory(inventory, config);
  const pagesDomain = projectDomain(deploymentOrigin(url, inventory.projectName));
  const files = releaseVersionFiles(inventory.files);
  const targets = releaseAliasTargets({ ...config, branch: inventory.branch, pagesDomain });
  const report = { checked: 0, failures: [] };
  for (const { url: baseUrl } of targets) {
    const { checked, failures } = await checkLive({
      files,
      baseUrl,
      requiredHeaders: config.requiredHeaders,
      fetchImpl
    });
    report.checked += checked;
    report.failures.push(...failures.map(failure => ({ ...failure, url: baseUrl })));
  }
  return report;
}

if (import.meta.main) {
  try {
    const [file, inventorySha256, url, mode, ...extra] = process.argv.slice(2);
    if (!file || !inventorySha256 || !url || (mode !== undefined && mode !== '--aliases') || extra.length) {
      throw new Error(
        '用法：pnpm nx run aiao-desktop:verify-upload -- <上传前指纹文件> <指纹文件 SHA-256> <本次独立部署地址> [--aliases]'
      );
    }
    setDefaultResultOrder('ipv6first');
    const bytes = await readFile(file);
    const verify = mode === '--aliases' ? verifyUploadAliases : verifyUpload;
    const result = await verify(readUploadInventory(bytes, inventorySha256), url, deployConfig);
    console.log(JSON.stringify({ deploymentUrl: url, inventorySha256, ...result }, null, 2));
    process.exitCode = result.failures.length === 0 ? 0 : 1;
  } catch (error) {
    console.error(`❌ ${error.message}`);
    process.exitCode = 1;
  }
}
