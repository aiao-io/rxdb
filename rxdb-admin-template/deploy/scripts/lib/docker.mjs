import { composeProject } from './paths.mjs';
import { run } from './process.mjs';

/**
 * 直接查询 Docker Engine，超时自动终止查询。
 * @param {string[]} args
 */
export function queryDocker(args) {
  return run('docker', args, { capture: true, quiet: true, timeoutMs: 15_000 });
}

/**
 * 收集本栈正在发布的宿主机端口。
 * @param {(args: string[]) => Promise<string>} [query]
 * @returns {Promise<Set<number>>}
 */
export async function publishedPorts(query = queryDocker) {
  const ids = (
    await query(['container', 'ls', '--quiet', '--filter', `label=com.docker.compose.project=${composeProject}`])
  ).trim();
  if (!ids) return new Set();

  const output = await query([
    'container',
    'inspect',
    '--format',
    '{{json .NetworkSettings.Ports}}',
    ...ids.split('\n')
  ]);
  const bindings = output
    .trim()
    .split('\n')
    .flatMap(line => Object.values(JSON.parse(line) ?? {}));
  return new Set(bindings.flatMap(binding => binding ?? []).map(({ HostPort }) => Number(HostPort)));
}
