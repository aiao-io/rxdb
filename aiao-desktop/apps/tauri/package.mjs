import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export function releaseUrl(value) {
  const url = typeof value === 'string' ? URL.parse(value) : null;
  if (!url || url.protocol !== 'https:' || url.username || url.password || url.hash)
    throw new Error('Release URLs must use HTTPS without credentials or a fragment.');
  return url;
}

function updateConfig(env) {
  const endpoint = env.AIAO_DESKTOP_UPDATE_ENDPOINT?.trim();
  const pubkey = env.AIAO_DESKTOP_UPDATE_PUBLIC_KEY?.trim();
  if (!endpoint && !pubkey) return;
  if (!endpoint || !pubkey)
    throw new Error('Set both AIAO_DESKTOP_UPDATE_ENDPOINT and AIAO_DESKTOP_UPDATE_PUBLIC_KEY.');
  const url = releaseUrl(endpoint);
  if (
    !/^[A-Za-z0-9+/]+={0,2}$/u.test(pubkey) ||
    !Buffer.from(pubkey, 'base64').toString('utf8').startsWith('untrusted comment:')
  )
    throw new Error('The update public key must be a Tauri signer public key.');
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
  const cross = option === '--windows-x64';
  if (cross && platform !== 'darwin') throw new Error('Build Windows x64 candidates on macOS with this option.');
  const bundle =
    platform === 'win32' || cross ? 'nsis'
    : local ? 'app'
    : 'app,dmg';
  const flags = local ? ['--debug', '--no-sign'] : [];
  if (cross) flags.push('--runner', 'cargo-xwin', '--target', 'x86_64-pc-windows-msvc');
  const config =
    option ? { identifier: 'io.aiao.desktop.workspace-test', productName: 'Aiao Desktop Workspace Test' }
    : local ? undefined
    : updateConfig(env);
  const override = config ? ['--config', JSON.stringify(config)] : [];
  return ['build', '--ci', '--bundles', bundle, ...flags, ...override, '--', '--locked'];
}

if (import.meta.main) {
  const args = tauriBuildArgs(process.platform, process.argv[2], process.argv[3], process.env);
  const cliManifest = import.meta.resolve('@tauri-apps/cli/package.json');
  const cli = fileURLToPath(new URL('./tauri.js', cliManifest));
  const result = spawnSync(process.execPath, [cli, ...args], { stdio: 'inherit' });
  if (result.error) throw result.error;
  process.exitCode = result.status ?? 1;
}
