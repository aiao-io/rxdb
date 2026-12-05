import { open, unlink } from 'node:fs/promises';
import { join } from 'node:path';
import { workspaceGrant } from './workspace-grant.mjs';
import { allowedFileName, privateWorkspace } from './workspace-path.mjs';

export const fileTool = 'mcp__workspace__create_file';

function permitted(input) {
  return allowedFileName(input?.name) && typeof input.content === 'string' && Buffer.byteLength(input.content) <= 8192;
}

/** 每轮独占的许可绑定文件名及完整内容。工作目录由操作者持有，远程只能新建普通文件。 */
export function workspaceFile(cwd, signal, rules = new Set()) {
  const { authorize, consume } = workspaceGrant(
    fileTool,
    permitted,
    ({ name, content }) => ({ name, content }),
    signal,
    rules
  );
  async function create(input) {
    consume(input);
    const directory = await privateWorkspace(cwd);
    signal.throwIfAborted();
    const path = join(directory, input.name);
    const file = await open(path, 'wx', 0o600);
    try {
      signal.throwIfAborted();
      await file.writeFile(input.content, { signal });
      signal.throwIfAborted();
    } catch (error) {
      await unlink(path);
      throw error;
    } finally {
      await file.close();
    }
  }
  return { authorize, create };
}
