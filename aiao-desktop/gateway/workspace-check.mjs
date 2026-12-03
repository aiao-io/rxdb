import { execFile } from 'node:child_process';
import { constants } from 'node:fs';
import { lstat, open } from 'node:fs/promises';
import { join } from 'node:path';
import { allowedFileName, privateWorkspace } from './workspace-path.mjs';

export const checkTool = 'mcp__workspace__check_script';
export const allowedScript = name => allowedFileName(name) && /\.(?:js|mjs|cjs)$/iu.test(name);

/** 固定解析器从标准输入读取批准的脚本，调用方仅能选择工作目录中的文件名。 */
export async function checkWorkspaceScript(cwd, name, signal) {
  signal.throwIfAborted();
  if (!allowedScript(name)) throw new Error('Gateway workspace policy denied the script name');
  const directory = await privateWorkspace(cwd);
  const path = join(directory, name);
  const before = await lstat(path);
  if (!before.isFile() || before.nlink !== 1) throw new Error('Expected a regular workspace file');
  const file = await open(path, constants.O_RDONLY | (constants.O_NOFOLLOW ?? 0) | constants.O_NONBLOCK);
  let source;
  try {
    const actual = await file.stat();
    if (actual.dev !== before.dev || actual.ino !== before.ino || actual.nlink !== 1)
      throw new Error('Workspace file changed');
    if (actual.size > 8192) throw new Error('Script exceeds 8192 bytes');
    source = Buffer.alloc(actual.size + 1);
    const { bytesRead } = await file.read(source);
    if (bytesRead !== actual.size) throw new Error('Workspace file changed');
    source = source.subarray(0, bytesRead);
  } finally {
    await file.close();
  }
  const format = name.toLowerCase().endsWith('.cjs') ? 'commonjs' : 'module';
  await new Promise((resolve, reject) => {
    const child = execFile(
      process.execPath,
      [`--input-type=${format}`, '--check', '-'],
      {
        cwd: directory,
        env: {},
        signal,
        timeout: 5000,
        maxBuffer: 16384
      },
      (error, _stdout, stderr) => {
        if (!error) return resolve();
        const diagnostic = stderr.split('\n').find(line => line.startsWith('SyntaxError:'));
        reject(new Error(diagnostic?.slice(0, 512) ?? 'Syntax check could not finish'));
      }
    );
    child.stdin.on('error', reject);
    child.stdin.end(source);
  });
  return `${name}: syntax OK`;
}
