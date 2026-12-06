import { spawnSync } from 'node:child_process';
import { lstat, mkdir, mkdtemp, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { releaseManifestEndpoints, releaseUrl } from './package.mjs';
import { manifestPairSha256 } from './release-manifest-fingerprint.mjs';

const extensions = new Map([
  ['darwin-aarch64', '.dmg'],
  ['darwin-x86_64', '.dmg'],
  ['windows-aarch64', '.exe'],
  ['windows-x86_64', '.exe']
]);

const verifierManifest = fileURLToPath(new URL('./release-verifier/Cargo.toml', import.meta.url));

function verifyInstaller(platform, file, version, signature, target) {
  const result = spawnSync(
    'cargo',
    ['run', '--locked', '--quiet', '--release', '--manifest-path', verifierManifest, '--', file, version],
    {
      input: signature,
      encoding: 'utf8',
      env: {
        ...process.env,
        CARGO_TARGET_DIR: target,
        CARGO_BUILD_TARGET_DIR: target,
        CARGO_BUILD_BUILD_DIR: target
      }
    }
  );
  if (result.error) throw result.error;
  if (result.status !== 0) {
    const detail = result.stderr.trim() || (result.signal ? `terminated by ${result.signal}` : `exit ${result.status}`);
    throw new Error(`The ${platform} installer signature check failed: ${detail}`);
  }
  const checks = /^([a-f0-9]{64}) ([1-9]\d*)$/u.exec(result.stdout.trim());
  if (!checks) throw new Error(`The ${platform} installer verifier returned invalid integrity data.`);
  return { sha256: checks[1], bytes: Number(checks[2]) };
}

async function packageEntry(platform, artifact, version, directory, target) {
  const extension = extensions.get(platform);
  if (!extension) throw new Error(`Unknown installer platform: ${platform}`);
  const file = resolve(directory, artifact.file);
  const url = releaseUrl(artifact.url);
  if (extname(file).toLowerCase() !== extension || extname(url.pathname).toLowerCase() !== extension)
    throw new Error(`${platform} requires a ${extension} installer.`);
  const { approvedSha256 } = artifact;
  if (typeof approvedSha256 !== 'string' || !/^[a-f0-9]{64}$/u.test(approvedSha256))
    throw new Error(`${platform} requires the approved SHA-256 from the platform distribution check.`);
  const signature = (await readFile(`${file}.sig`, 'utf8')).trim();
  const checks = verifyInstaller(platform, file, version, signature, target);
  if (checks.sha256 !== approvedSha256)
    throw new Error(`${platform} signed installer differs from the approved SHA-256.`);
  return { platform, asset: { url: url.href, signature }, installer: { url: url.href, ...checks } };
}

async function assembleRelease({ version, source, installersUrl, platforms }, directory) {
  if (!process.env.AIAO_DESKTOP_UPDATE_PUBLIC_KEY?.trim())
    throw new Error('Set AIAO_DESKTOP_UPDATE_PUBLIC_KEY to the Tauri signer public key used by the app.');
  if (typeof version !== 'string' || !/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/u.test(version))
    throw new Error('Set the stable installer version as major.minor.patch.');
  releaseUrl(source);
  const endpoints = releaseManifestEndpoints(process.env.AIAO_DESKTOP_UPDATE_ENDPOINT?.trim(), installersUrl);
  const entries = Object.entries(platforms ?? {});
  if (!entries.length) throw new Error('Provide at least one signed installer.');
  // 避免并发发行共用同一个 Rust 验签程序；每次运行独立编译与执行。
  const target = await mkdtemp(join(tmpdir(), 'aiao-release-verifier-'));
  try {
    const { update, installers } = await assembleManifests(entries, version, directory, target);
    return {
      update: { version, platforms: update },
      installers: { version, source, endpoints, platforms: installers }
    };
  } finally {
    await rm(target, { recursive: true, force: true });
  }
}

async function assembleManifests(entries, version, directory, target) {
  const items = [];
  for (const [platform, artifact] of entries)
    items.push(await packageEntry(platform, artifact, version, directory, target));
  return {
    update: Object.fromEntries(items.map(({ platform, asset }) => [platform, asset])),
    installers: Object.fromEntries(items.map(({ platform, installer }) => [platform, installer]))
  };
}

async function requireNewOutput(output) {
  try {
    await lstat(output);
  } catch (error) {
    if (error.code === 'ENOENT') return;
    throw error;
  }
  throw new Error(`Release output already exists: ${output}. Choose a new directory.`);
}

async function writePublication(output, latest, installers) {
  await requireNewOutput(output);
  const parent = dirname(output);
  await mkdir(parent, { recursive: true });
  const staging = await mkdtemp(join(parent, '.aiao-release-'));
  try {
    await writeFile(join(staging, 'latest.json'), latest);
    await writeFile(join(staging, 'installers.json'), installers);
    await requireNewOutput(output);
    await rename(staging, output).catch(async error => {
      await requireNewOutput(output);
      throw error;
    });
  } catch (error) {
    await rm(staging, { recursive: true, force: true });
    throw error;
  }
}

if (import.meta.main) {
  const [, , input, output] = process.argv;
  if (!input || !output) throw new Error('Pass the release input JSON and the output directory.');
  const inputPath = resolve(input);
  const { update, installers } = await assembleRelease(
    JSON.parse(await readFile(inputPath, 'utf8')),
    dirname(inputPath)
  );
  const latestBytes = Buffer.from(`${JSON.stringify(update, null, 2)}\n`);
  const installerBytes = Buffer.from(`${JSON.stringify(installers, null, 2)}\n`);
  await writePublication(resolve(output), latestBytes, installerBytes);
  console.log(JSON.stringify({ manifestPairSha256: manifestPairSha256(latestBytes, installerBytes) }));
}
