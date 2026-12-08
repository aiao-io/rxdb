import { createSdkMcpServer, tool } from '@anthropic-ai/claude-agent-sdk';
import { channel } from 'node:diagnostics_channel';
import { z } from 'zod';
import { questionPermission, waitForDecision } from './question-permission.mjs';
import { allowedScript, checkTool, checkWorkspaceScript } from './workspace-check.mjs';
import { fileTool, workspaceFile } from './workspace-file.mjs';
import { workspaceGrant } from './workspace-grant.mjs';
import { worktreeToolset } from './worktree-tools.mjs';

const permission = channel('aiao.desktop.gateway.file-permission');

/** 网关持有执行器，SDK 的工具许可本身不足以写入文件。 */
export function workspaceServer(cwd, turnSignal, ask, rules = new Set(), worktree) {
  const file = workspaceFile(cwd, turnSignal, rules);
  const question = questionPermission(ask, turnSignal);
  const create = tool(
    'create_file',
    'Create a new text file in the gateway workspace after user approval.',
    { name: z.string(), content: z.string() },
    async input => {
      try {
        await file.create(input);
        return { content: [{ type: 'text', text: `Created workspace/${input.name}` }] };
      } catch (error) {
        const text = error.code === 'EEXIST' ? 'File already exists' : 'Gateway refused file creation';
        return { isError: true, content: [{ type: 'text', text }] };
      }
    }
  );
  const check = workspaceGrant(
    checkTool,
    input => allowedScript(input?.name),
    ({ name }) => ({ name }),
    turnSignal,
    rules
  );
  const parser = tool(
    'check_script',
    'Check the syntax of a JavaScript workspace file with node --check.',
    { name: z.string() },
    async input => {
      try {
        check.consume(input);
        const text = await checkWorkspaceScript(cwd, input.name, turnSignal);
        return { content: [{ type: 'text', text }] };
      } catch (error) {
        const text =
          error.message.startsWith('SyntaxError:') ? error.message : 'Gateway could not check the workspace script';
        return { isError: true, content: [{ type: 'text', text }] };
      }
    }
  );
  const task = worktree && worktreeToolset(worktree, ask, turnSignal);
  const server = createSdkMcpServer({ name: 'workspace', tools: task?.tools ?? [create, parser] });
  server.tools = (task ? ['list_files', 'read_file', 'write_file'] : ['create_file', 'check_script']).map(name => ({
    name,
    permission_policy: 'always_ask'
  }));
  async function canUseTool(name, input, options) {
    const taskDecision = await task?.authorize(name, input, options);
    if (taskDecision) return taskDecision;
    if (task) return question(name, input, options);
    if (name !== fileTool && name !== checkTool) return question(name, input, options);
    if (name === fileTool && permission.hasSubscribers) permission.publish();
    if (options.mcpServer?.source !== 'sdk' || options.mcpServer.name !== 'workspace')
      return { behavior: 'deny', message: 'Unknown workspace server' };
    const action = name === fileTool ? file : check;
    return action.authorize(input, async proposed => {
      const { answers, refusal } = await waitForDecision(
        stop => ask([], stop, name === checkTool ? { ...proposed, operation: 'check' } : proposed),
        options.signal,
        turnSignal
      );
      return refusal ? { action: 'deny', reason: refusal } : answers;
    });
  }
  return { server, canUseTool };
}
