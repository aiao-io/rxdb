import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { copyFile, lstat, mkdtemp, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const inspector = fileURLToPath(new URL('./windows-installer-inspection.ps1', import.meta.url));
const exec = promisify(execFile);
const product = 'Aiao Desktop';
const isDigest = value => typeof value === 'string' && /^[a-f0-9]{64}$/u.test(value);

function validateInput({ installer, sha256, publisherSha256, version }) {
  if (typeof installer !== 'string' || path.extname(installer).toLowerCase() !== '.exe')
    throw new Error('Expected a Windows EXE installer.');
  if (!isDigest(sha256) || !isDigest(publisherSha256))
    throw new Error('Expected lower-case installer and publisher SHA-256 digests.');
  if (!/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/u.test(version))
    throw new Error('Expected a stable installer version.');
}

async function checkInstaller(file, expected) {
  if (!(await lstat(file)).isFile()) throw new Error('Expected a regular Windows EXE installer.');
  const hash = createHash('sha256');
  let bytes = 0;
  for await (const chunk of createReadStream(file)) {
    hash.update(chunk);
    bytes += chunk.length;
  }
  const sha256 = hash.digest('hex');
  if (sha256 !== expected) throw new Error('Installer SHA-256 differs from the expected digest.');
  return { bytes, sha256 };
}

async function inspectWithWindows(file) {
  const { stdout } = await exec(
    'pwsh.exe',
    ['-NoLogo', '-NoProfile', '-NonInteractive', '-File', inspector, '-Installer', file],
    { timeout: 120_000, windowsHide: true }
  );
  return JSON.parse(stdout);
}

function validateSignature(result, input) {
  if (result?.status !== 'Valid' || result.signatureType !== 'Authenticode')
    throw new Error(`Windows did not report a valid embedded Authenticode signature (${result?.status ?? 'unknown'}).`);
  if (result.timestampPresent !== true) throw new Error('Windows did not report a signature timestamp certificate.');
  if (result.publisherSha256 !== input.publisherSha256)
    throw new Error('Authenticode publisher certificate SHA-256 differs from the approved publisher.');
  if (result.productName !== product) throw new Error('Unexpected installer product name.');
  const version = `${input.version}.0`;
  if (result.productVersion !== version || result.fileVersion !== version)
    throw new Error('Installer product or file version differs from the expected version.');
}

/** 在 Windows 上只读验证最终 NSIS 安装器，不运行安装器。 */
export async function verifyWindowsDistribution(input, inspect = inspectWithWindows) {
  validateInput(input);
  const original = path.resolve(input.installer);
  await checkInstaller(original, input.sha256);
  const directory = await mkdtemp(path.join(os.tmpdir(), 'aiao-windows-release-'));
  const file = path.join(directory, path.basename(original));
  try {
    await copyFile(original, file);
    const fingerprint = await checkInstaller(file, input.sha256);
    const result = await inspect(file);
    validateSignature(result, input);
    await checkInstaller(original, fingerprint.sha256);
    return {
      ...fingerprint,
      version: input.version,
      publisherSha256: result.publisherSha256,
      status: result.status,
      signatureType: result.signatureType,
      timestampPresent: result.timestampPresent,
      productName: result.productName,
      productVersion: result.productVersion,
      fileVersion: result.fileVersion
    };
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}

if (import.meta.main) {
  try {
    if (process.platform !== 'win32') throw new Error('The distribution verifier requires Windows and PowerShell 7.');
    const [installer, sha256, publisherSha256, version, ...extra] = process.argv.slice(2);
    if (!version || extra.length)
      throw new Error(
        'Usage: verify-windows-distribution.mjs <installer.exe> <sha256> <publisher-cert-sha256> <version>'
      );
    console.log(
      JSON.stringify(await verifyWindowsDistribution({ installer, sha256, publisherSha256, version }), null, 2)
    );
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
