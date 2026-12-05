import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { constants, createReadStream } from 'node:fs';
import { copyFile, mkdir, mkdtemp, rm, rmdir, stat } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';

const identifier = 'io.aiao.desktop';
const codesign = '/usr/bin/codesign';
const hdiutil = '/usr/bin/hdiutil';
const exec = promisify(execFile);

async function runSystem(program, args) {
  try {
    const { stdout } = await exec(program, args, { timeout: 120_000 });
    return stdout.trim();
  } catch (error) {
    throw new Error(`${path.basename(program)} ${args[0]} failed: ${error.stderr?.trim() || error.message}`, {
      cause: error
    });
  }
}

function validateInput({ image, sha256, teamId, version, architecture }) {
  if (typeof image !== 'string' || path.extname(image).toLowerCase() !== '.dmg')
    throw new Error('Expected a .dmg installer.');
  if (!/^[a-f0-9]{64}$/u.test(sha256)) throw new Error('Expected a lower-case SHA-256 digest.');
  if (!/^[A-Z0-9]{10}$/u.test(teamId)) throw new Error('Expected a 10-character Developer Team ID.');
  if (!/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/u.test(version))
    throw new Error('Expected a stable installer version.');
  if (!['arm64', 'x86_64', 'universal'].includes(architecture))
    throw new Error('Expected arm64, x86_64 or universal architecture.');
}

async function checkedImage(image, expected) {
  if (!(await stat(image)).isFile()) throw new Error('Expected a regular .dmg file.');
  const hash = createHash('sha256');
  let bytes = 0;
  for await (const chunk of createReadStream(image)) {
    hash.update(chunk);
    bytes += chunk.length;
  }
  const sha256 = hash.digest('hex');
  if (sha256 !== expected) throw new Error('Installer digest differs from the expected SHA-256.');
  return { bytes, sha256 };
}

function developerRequirement(teamId) {
  return `anchor apple generic and certificate leaf[field.1.2.840.113635.100.6.1.13] exists and certificate leaf[subject.OU] = "${teamId}"`;
}

async function withReadOnlyVolume(image, run, inspect) {
  const mount = `${image}.volume`;
  let mounted = false;
  try {
    await mkdir(mount);
    await run(hdiutil, ['attach', '-readonly', '-nobrowse', '-noautoopen', '-mountpoint', mount, image]);
    mounted = true;
    return await inspect(mount);
  } finally {
    if (mounted) await run(hdiutil, ['detach', mount]);
    await rmdir(mount);
  }
}

async function posixMode(file, run) {
  const value = await run('/usr/bin/stat', ['-f', '%p', file]);
  return /^[0-7]+$/u.test(value) ? Number.parseInt(value, 8) : 0;
}

async function verifyDirectory(directory, run) {
  const mode = await posixMode(directory, run);
  const name = path.basename(directory);
  if ((mode & constants.S_IFMT) !== constants.S_IFDIR) throw new Error(`${name} must be a real directory.`);
  if ((mode & 0o555) !== 0o555) throw new Error(`${name} must grant read and search permission to all users.`);
}

async function verifyReadableFile(file, label, run) {
  const mode = await posixMode(file, run);
  if ((mode & constants.S_IFMT) !== constants.S_IFREG) throw new Error(`${label} must be a regular file.`);
  if ((mode & 0o444) !== 0o444) throw new Error(`${label} must grant read permission to all users.`);
  return mode;
}

async function verifyApplication(mount, input, requirement, run) {
  const app = path.join(mount, 'Aiao Desktop.app');
  const contents = path.join(app, 'Contents');
  const executables = path.join(contents, 'MacOS');
  for (const directory of [app, contents, executables]) await verifyDirectory(directory, run);
  const info = path.join(contents, 'Info.plist');
  await verifyReadableFile(info, 'Info.plist', run);
  const plist = key => run('/usr/libexec/PlistBuddy', ['-c', `Print :${key}`, info]);
  if ((await plist('CFBundleIdentifier')) !== identifier) throw new Error('Unexpected application identifier.');
  if ((await plist('CFBundleShortVersionString')) !== input.version)
    throw new Error('Application version differs from the expected version.');
  const name = await plist('CFBundleExecutable');
  if (!/^[A-Za-z0-9_-]+$/u.test(name)) throw new Error('Invalid CFBundleExecutable.');
  const executable = path.join(executables, name);
  const mode = await verifyReadableFile(executable, 'The main executable', run);
  if ((mode & 0o111) !== 0o111) throw new Error('The main executable must grant execute permission to all users.');
  await run(codesign, ['--verify', '--deep', '--strict', app]);
  await run(codesign, ['--verify', '--strict', '-R', `=${requirement} and identifier "${identifier}"`, app]);
  await run('/usr/bin/syspolicy_check', ['notary-submission', app]);
  const actual = (await run('/usr/bin/lipo', ['-archs', executable])).split(/\s+/u).sort();
  const expected = input.architecture === 'universal' ? ['arm64', 'x86_64'] : [input.architecture];
  if (actual.join(' ') !== expected.join(' '))
    throw new Error('Application architecture differs from the expected architecture.');
  return actual;
}

/** 检查最终分发的磁盘映像，不安装、不签名、不修改系统策略。 */
export async function verifyMacDistribution(input, run = runSystem) {
  validateInput(input);
  const image = path.resolve(input.image);
  const directory = await mkdtemp(path.join(os.tmpdir(), 'aiao-release-check-'));
  const snapshot = path.join(directory, path.basename(image));
  try {
    await copyFile(image, snapshot);
    return await verifySnapshot(input, snapshot, run);
  } finally {
    await rm(snapshot, { force: true });
    await rmdir(directory);
  }
}

async function verifySnapshot(input, snapshot, run) {
  const fingerprint = await checkedImage(snapshot, input.sha256);
  const requirement = developerRequirement(input.teamId);
  await run(codesign, ['--verify', '--strict', '-R', `=${requirement}`, snapshot]);
  await run('/usr/bin/xcrun', ['stapler', 'validate', snapshot]);
  await run('/usr/sbin/spctl', ['--assess', '--type', 'open', '--context', 'context:primary-signature', snapshot]);
  const architecture = await withReadOnlyVolume(snapshot, run, mount =>
    verifyApplication(mount, input, requirement, run)
  );
  await checkedImage(path.resolve(input.image), fingerprint.sha256);
  return {
    ...fingerprint,
    teamId: input.teamId,
    version: input.version,
    architecture,
    applicationIdentifier: identifier
  };
}

if (import.meta.main) {
  try {
    if (process.platform !== 'darwin') throw new Error('The distribution verifier requires macOS.');
    const [image, sha256, teamId, version, architecture, ...extra] = process.argv.slice(2);
    if (!architecture || extra.length)
      throw new Error(
        'Usage: verify-macos-distribution.mjs <installer.dmg> <sha256> <team-id> <version> <architecture>'
      );
    console.log(JSON.stringify(await verifyMacDistribution({ image, sha256, teamId, version, architecture }), null, 2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
