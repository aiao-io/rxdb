import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export function tauriBuildArgs(platform, mode) {
  if (platform !== 'darwin' && platform !== 'win32') throw new Error('Aiao Desktop packages support macOS and Windows.');
  if (mode !== 'candidate' && mode !== 'release') throw new Error(`Unknown package mode: ${mode}`);
  const local = mode === 'candidate';
  const bundle = platform === 'win32' ? 'nsis' : local ? 'app' : 'app,dmg';
  const flags = local ? ['--debug', '--no-sign'] : [];
  return ['build', '--ci', '--bundles', bundle, ...flags, '--', '--locked'];
}

if (import.meta.main) {
  const args = tauriBuildArgs(process.platform, process.argv[2]);
  const cliManifest = import.meta.resolve('@tauri-apps/cli/package.json');
  const cli = fileURLToPath(new URL('./tauri.js', cliManifest));
  const result = spawnSync(process.execPath, [cli, ...args], { stdio: 'inherit' });
  if (result.error) throw result.error;
  process.exitCode = result.status ?? 1;
}
