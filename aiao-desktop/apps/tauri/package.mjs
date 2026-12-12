import { isUtf8 } from 'node:buffer';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export function releaseUrl(value) {
  const url = typeof value === 'string' ? URL.parse(value) : null;
  if (!url || url.protocol !== 'https:' || url.username || url.password || url.href.includes('#'))
    throw new Error('Release URLs must use HTTPS without credentials or a fragment.');
  return url;
}

/** 正式发布的两个清单地址必须锁定为不同的 HTTPS 资源。 */
export function releaseManifestEndpoints(latest, installers) {
  if (!latest || !installers)
    throw new Error('Both the update endpoint and the installers manifest endpoint are required.');
  const endpoints = { latest: releaseUrl(latest).href, installers: releaseUrl(installers).href };
  if (endpoints.latest === endpoints.installers) throw new Error('The two publication endpoints must be distinct.');
  return endpoints;
}

function isUpdatePublicKey(key) {
  const wrapped = Buffer.from(key, 'base64');
  if (wrapped.toString('base64') !== key || !isUtf8(wrapped)) return false;
  const [comment, encoded = ''] = wrapped.toString('utf8').split(/\r?\n/u, 2);
  if (!comment.startsWith('untrusted comment:') || !/^[A-Za-z0-9+/]{56}$/u.test(encoded)) return false;
  const algorithm = Buffer.from(encoded, 'base64').toString('latin1', 0, 2);
  return algorithm === 'Ed' || algorithm === 'ED';
}

function updateConfig(env) {
  const endpoint = env.AIAO_DESKTOP_UPDATE_ENDPOINT?.trim();
  const pubkey = env.AIAO_DESKTOP_UPDATE_PUBLIC_KEY?.trim();
  if (!endpoint || !pubkey)
    throw new Error('Set both AIAO_DESKTOP_UPDATE_ENDPOINT and AIAO_DESKTOP_UPDATE_PUBLIC_KEY.');
  const url = releaseUrl(endpoint);
  if (!isUpdatePublicKey(pubkey)) throw new Error('The update public key must be a Tauri signer public key.');
  return { plugins: { updater: { endpoints: [url.href], pubkey, requireSignedVersion: true } } };
}

export function tauriBuildArgs(platform, mode, option, env = {}) {
  if (platform !== 'darwin' && platform !== 'win32')
    throw new Error('Aiao Desktop packages support macOS and Windows.');
  if (mode !== 'candidate' && mode !== 'release') throw new Error(`Unknown package mode: ${mode}`);
  if (option !== undefined && option !== '--isolated' && option !== '--windows-x64')
    throw new Error(`Unknown package option: ${option}`);
  const local = mode === 'candidate';
  if (option && !local) throw new Error('Isolated identity is only available for a candidate build.');
  const version = env.AIAO_DESKTOP_CANDIDATE_VERSION;
  if (version !== undefined && !option) throw new Error('A version override requires an isolated candidate.');
  if (version !== undefined && /^(?:0|[1-9]\d*)(?:\.(?:0|[1-9]\d*)){2}/u.exec(version)?.[0] !== version)
    throw new Error('Candidate version must be major.minor.patch.');
  const cross = option === '--windows-x64';
  if (cross && platform !== 'darwin') throw new Error('Build Windows x64 candidates on macOS with this option.');
  const bundle =
    platform === 'win32' || cross ? 'nsis'
    : local ? 'app'
    : 'app,dmg';
  const flags = local ? ['--debug'] : [];
  if (local && bundle === 'nsis') flags.push('--no-sign');
  if (cross) flags.push('--runner', 'cargo-xwin', '--target', 'x86_64-pc-windows-msvc');
  const config =
    option ? { identifier: 'io.aiao.desktop.workspace-test', productName: 'Aiao Desktop Workspace Test', version }
    : local ? undefined
    : updateConfig(env);
  const override = config ? ['--config', JSON.stringify(config)] : [];
  return ['build', '--ci', '--bundles', bundle, ...flags, ...override, '--', '--locked'];
}

export function tauriBuildEnvironment(env, platform, mode, option) {
  if (platform !== 'darwin' || mode !== 'candidate' || option === '--windows-x64') return env;
  const local = Object.fromEntries(Object.entries(env).filter(([name]) => !name.startsWith('APPLE_')));
  return { ...local, APPLE_SIGNING_IDENTITY: '-' };
}

function runTauriCli(cli, args, env) {
  const result = spawnSync(process.execPath, [cli, ...args], { env, stdio: 'inherit' });
  if (result.error) throw result.error;
  return result.status ?? 1;
}

function runMacRelease(cli, args, env) {
  const defaultTarget = fileURLToPath(new URL('./src-tauri/target/', import.meta.url));
  const parent = resolve(env.CARGO_TARGET_DIR || env.CARGO_BUILD_TARGET_DIR || defaultTarget);
  mkdirSync(parent, { recursive: true, mode: 0o700 });
  const target = mkdtempSync(join(parent, 'aiao-desktop-macos-release-'));
  console.log(`macOS release Cargo target: ${target}`);
  const previousUmask = process.umask(0o022);
  try {
    return runTauriCli(cli, args, {
      ...env,
      CARGO_TARGET_DIR: target,
      CARGO_BUILD_TARGET_DIR: target,
      CARGO_BUILD_BUILD_DIR: target
    });
  } finally {
    process.umask(previousUmask);
  }
}

export function runTauriBuild(cli, platform, mode, option, env) {
  const args = tauriBuildArgs(platform, mode, option, env);
  if (platform === 'darwin' && mode === 'release') return runMacRelease(cli, args, env);
  return runTauriCli(cli, args, tauriBuildEnvironment(env, platform, mode, option));
}

if (import.meta.main) {
  const { platform, env } = process;
  const [, , mode, option] = process.argv;
  const cliManifest = import.meta.resolve('@tauri-apps/cli/package.json');
  const cli = fileURLToPath(new URL('./tauri.js', cliManifest));
  process.exitCode = runTauriBuild(cli, platform, mode, option, env);
}
