import { query } from '@anthropic-ai/claude-agent-sdk';
import { channel } from 'node:diagnostics_channel';
import { checkTool } from './workspace-check.mjs';
import { fileTool } from './workspace-file.mjs';
import { workspaceServer } from './workspace-server.mjs';

import { summaryOf, toolDescription } from './tool-description.mjs';

const textDelta = channel('aiao.desktop.gateway.text-delta');

function resultEvent(message) {
  const { input_tokens: input, output_tokens: output } = message.usage;
  const usage = { input, output };
  if (message.subtype !== 'success' || message.is_error) {
    return { kind: 'failed', reason: message.subtype === 'success' ? 'model_error' : message.subtype, usage };
  }
  return { kind: 'complete', text: message.result, usage };
}

async function* singlePrompt(text, closed, uuid) {
  yield {
    type: 'user',
    ...(uuid && { uuid }),
    session_id: '',
    message: { role: 'user', content: text },
    parent_tool_use_id: null
  };
  await closed;
}

function* toolEvents(message, pending) {
  if (!['assistant', 'user'].includes(message.type) || message.parent_tool_use_id != null) return;
  if (!Array.isArray(message.message.content)) return;
  for (const block of message.message.content) {
    if (
      block.type === 'tool_use' &&
      ['AskUserQuestion', fileTool, checkTool].includes(block.name) &&
      !pending.has(block.id)
    ) {
      pending.add(block.id);
      yield { kind: 'tool_use', id: block.id, name: block.name, input: summaryOf(toolDescription(block)) };
    }
    if (block.type === 'tool_result' && pending.delete(block.tool_use_id)) {
      yield {
        kind: 'tool_result',
        id: block.tool_use_id,
        failed: block.is_error === true,
        summary: summaryOf(toolDescription(block))
      };
    }
  }
}

/** 在网关指定的环境中执行单轮纯文本请求。complete.text 是最终快照，不是增量。 */
export async function* runTextTurn({ cwd, env, prompt, controller, ask, rules, conversation, promptId }) {
  if (controller.signal.aborted) {
    yield { kind: 'cancelled' };
    return;
  }
  const inputDone = Promise.withResolvers();
  const workspace = ask && workspaceServer(cwd, controller.signal, ask, rules);
  const interaction =
    ask ?
      {
        tools: ['AskUserQuestion'],
        permissionMode: 'default',
        canUseTool: workspace.canUseTool,
        maxTurns: 2
      }
    : { tools: [], permissionMode: 'dontAsk', maxTurns: 1 };
  const pendingTools = new Set();
  let thinkingIndex;
  let firstThinkingDelta;
  let session;
  try {
    session = query({
      prompt: singlePrompt(prompt, inputDone.promise, promptId),
      options: {
        cwd,
        env: { ...env, ENABLE_TOOL_SEARCH: 'false', CLAUDE_CODE_DISABLE_AUTO_MEMORY: '1' },
        abortController: controller,
        ...interaction,
        strictMcpConfig: true,
        mcpServers: workspace ? { workspace: workspace.server } : {},
        settingSources: [],
        persistSession: Boolean(conversation),
        ...(conversation?.sessionId && { sessionId: conversation.sessionId }),
        ...(conversation?.resume && { resume: conversation.resume }),
        includePartialMessages: true,
        thinking: { type: 'adaptive', display: 'summarized' },
        systemPrompt: 'Respond to the user with text. Ask a question only if a question tool is available.'
      }
    });
    for await (const message of session) {
      if (controller.signal.aborted) break;
      if (message.type === 'result') {
        yield resultEvent(message);
        return;
      }
      yield* toolEvents(message, pendingTools);
      if (message.type !== 'stream_event' || message.parent_tool_use_id !== null) continue;
      const event = message.event;
      if (event.type === 'content_block_start' && event.content_block.type === 'thinking') {
        thinkingIndex = event.index;
        firstThinkingDelta = !event.content_block.thinking;
        if (!firstThinkingDelta) yield { kind: 'thinking', text: event.content_block.thinking, start: true };
      }
      if (event.type === 'content_block_stop' && event.index === thinkingIndex) thinkingIndex = undefined;
      if (
        event.type === 'content_block_delta' &&
        event.index === thinkingIndex &&
        event.delta.type === 'thinking_delta' &&
        event.delta.thinking
      ) {
        yield { kind: 'thinking', text: event.delta.thinking, start: firstThinkingDelta };
        firstThinkingDelta = false;
      }
      if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
        if (textDelta.hasSubscribers) textDelta.publish();
        yield { kind: 'text', text: event.delta.text };
      }
    }
  } catch {
    yield controller.signal.aborted ? { kind: 'cancelled' } : { kind: 'failed', reason: 'driver_error' };
    return;
  } finally {
    inputDone.resolve();
    session?.close();
  }
  yield controller.signal.aborted ? { kind: 'cancelled' } : { kind: 'failed', reason: 'missing_result' };
}
