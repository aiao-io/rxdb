import { tool } from '@anthropic-ai/claude-agent-sdk';
import { z } from 'zod';
import { allowedWorktreePath, maxWorktreeBytes, worktreeTools } from './coding-worktree.mjs';
import { waitForDecision } from './question-permission.mjs';
import { workspaceGrant } from './workspace-grant.mjs';

const result = text => ({ content: [{ type: 'text', text }] });
const refused = { ...result('The gateway could not access that path or apply the approved edit.'), isError: true };
const [listFiles, readFile, writeFile] = worktreeTools;

export function worktreeToolset(worktree, ask, signal) {
  const versions = new Map();
  const write = workspaceGrant(
    writeFile,
    input =>
      allowedWorktreePath(input?.name) &&
      typeof input.content === 'string' &&
      Buffer.byteLength(input.content) <= maxWorktreeBytes &&
      !input.content.includes('\0'),
    ({ name, content }) => ({ name, content }),
    signal,
    new Set()
  );
  const tools = [
    tool('list_files', 'List the tracked file paths in the task worktree.', {}, async () => {
      try {
        return result((await worktree.list(signal)).join('\n').slice(0, 24000));
      } catch {
        return refused;
      }
    }),
    tool(
      'read_file',
      'Read a UTF-8 file (up to 8192 bytes) in the task worktree and return its edit version.',
      { name: z.string() },
      async ({ name }) => {
        try {
          return result(JSON.stringify(await worktree.read(name, signal)));
        } catch {
          return refused;
        }
      }
    ),
    tool(
      'write_file',
      'After user approval, write the full UTF-8 file (up to 8192 bytes) in the task worktree. Use the version from read_file to edit, or null to create in an existing directory.',
      {
        name: z.string(),
        content: z.string(),
        version: z
          .string()
          .regex(/^[a-f0-9]{64}$/u)
          .nullable()
      },
      async input => {
        try {
          write.consume(input);
          const version = versions.get(input.name);
          versions.delete(input.name);
          await worktree.write({ ...input, version }, signal);
          return result(`Wrote ${input.name} in the task worktree.`);
        } catch {
          return refused;
        }
      }
    )
  ];
  async function authorize(name, input, options) {
    if (!worktreeTools.includes(name)) return undefined;
    if (options.mcpServer?.source !== 'sdk' || options.mcpServer.name !== 'workspace')
      return { behavior: 'deny', message: 'Unknown workspace server' };
    if (name === listFiles || name === readFile) return { behavior: 'allow', updatedInput: input };
    if (input.version !== null && !(typeof input.version === 'string' && /^[a-f0-9]{64}$/u.test(input.version)))
      return { behavior: 'deny', message: 'The file edit requires a version from read_file' };
    const version = input.version;
    const decision = await write.authorize(input, async proposed => {
      let previous;
      try {
        previous = await worktree.review(proposed.name, version, AbortSignal.any([options.signal, signal]));
      } catch {
        return {
          action: 'deny',
          reason: 'The target changed or is unavailable. Read the current file before writing.'
        };
      }
      const { answers, refusal } = await waitForDecision(
        stop => ask([], stop, { ...proposed, previous, operation: 'worktree' }),
        options.signal,
        signal
      );
      if (refusal) return { action: 'deny', reason: refusal };
      if (answers?.action !== 'allow') return answers;
      return { action: 'allow', name: proposed.name, content: answers.content };
    });
    if (decision.behavior !== 'allow') return decision;
    versions.set(decision.updatedInput.name, version);
    return { ...decision, updatedInput: { ...decision.updatedInput, version } };
  }
  return { authorize, tools };
}
