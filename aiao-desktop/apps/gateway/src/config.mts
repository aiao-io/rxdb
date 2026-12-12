import { randomBytes } from 'node:crypto';
import { constants } from 'node:fs';
import { lstat, mkdir, open, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { isAbsolute, join } from 'node:path';

export interface Config {
  origin: string;
  codingRoot: string;
  projectsRoot?: string;
  historyRoot: string;
}

export function stateDirectory(env: NodeJS.ProcessEnv): string {
  const directory = env.AIAO_GATEWAY_STATE_DIR ?? join(homedir(), '.aiao-gateway');
  if (!isAbsolute(directory)) throw new Error('AIAO_GATEWAY_STATE_DIR must be absolute.');
  return directory;
}

function absent(error: unknown): boolean {
  return error instanceof Error && 'code' in error && error.code === 'ENOENT';
}

export function validateConfig(value: unknown): Config {
  if (
    typeof value !== 'object' ||
    value === null ||
    Array.isArray(value) ||
    Object.keys(value).some(key => !['origin', 'codingRoot', 'projectsRoot', 'historyRoot'].includes(key))
  ) {
    throw new Error('Expected desktop origin and directory paths.');
  }
  const { origin, codingRoot, historyRoot, projectsRoot } = value as Partial<Record<keyof Config, unknown>>;
  const url = typeof origin === 'string' ? URL.parse(origin) : null;
  if (typeof origin !== 'string' || url?.origin !== origin || !['http:', 'https:'].includes(url.protocol)) {
    throw new Error('Enter the exact desktop origin, including scheme and port when applicable.');
  }
  if (
    typeof codingRoot !== 'string' ||
    typeof historyRoot !== 'string' ||
    (projectsRoot !== undefined && typeof projectsRoot !== 'string')
  )
    throw new Error('Expected directory paths.');
  if (codingRoot && projectsRoot) throw new Error('Choose a projects directory or a single worktree.');
  if ([codingRoot, historyRoot, projectsRoot].some(path => path && (!isAbsolute(path) || path.includes('\0')))) {
    throw new Error('Directory paths must be absolute.');
  }
  return { origin, codingRoot, historyRoot, ...(projectsRoot && { projectsRoot }) };
}

export async function loadConfig(directory: string, defaults: Config): Promise<Config> {
  let text: string;
  try {
    text = await readFile(join(directory, 'config.json'), 'utf8');
  } catch (error) {
    if (absent(error)) return validateConfig(defaults);
    throw new Error('Could not read config.json.', { cause: error });
  }
  try {
    return validateConfig(JSON.parse(text));
  } catch (error) {
    throw new Error('Invalid config.json. Check the desktop origin and directory paths.', { cause: error });
  }
}

export async function saveConfig(directory: string, config: Config): Promise<void> {
  const temp = join(directory, `.config-${randomBytes(12).toString('hex')}.tmp`);
  await writeFile(temp, JSON.stringify(config, null, 2) + '\n', { flag: 'wx', mode: 0o600 });
  try {
    await rename(temp, join(directory, 'config.json'));
  } finally {
    await rm(temp, { force: true });
  }
}

export async function adminToken(directory: string): Promise<string> {
  await mkdir(directory, { recursive: true, mode: 0o700 });
  const stat = await lstat(directory);
  if (!stat.isDirectory() || (process.getuid && (stat.uid !== process.getuid() || (stat.mode & 0o077) !== 0))) {
    throw new Error('The state directory must be private to the service account (0700).');
  }
  const path = join(directory, 'admin-token');
  try {
    await writeFile(path, randomBytes(32).toString('base64url') + '\n', { flag: 'wx', mode: 0o600 });
  } catch (error) {
    if (!(error instanceof Error && 'code' in error && error.code === 'EEXIST')) throw error;
  }
  const file = await open(path, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK);
  try {
    const tokenStat = await file.stat();
    if (
      !tokenStat.isFile() ||
      tokenStat.size !== 44 ||
      (process.getuid && (tokenStat.uid !== process.getuid() || (tokenStat.mode & 0o077) !== 0))
    ) {
      throw new Error('admin-token must be a private file (0600).');
    }
    const token = (await file.readFile('utf8')).trim();
    if (!/^[\w-]{43}$/u.test(token)) throw new Error('Invalid admin-token.');
    return token;
  } finally {
    await file.close();
  }
}
