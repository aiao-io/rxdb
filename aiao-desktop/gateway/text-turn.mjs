import { query } from '@anthropic-ai/claude-agent-sdk';
import { channel } from 'node:diagnostics_channel';
import { setTimeout as delay } from 'node:timers/promises';
import { worktreeTools } from './coding-worktree.mjs';
import { checkTool } from './workspace-check.mjs';
import { fileTool } from './workspace-file.mjs';
import { workspaceServer } from './workspace-server.mjs';

import { summaryOf, toolDescription } from './tool-description.mjs';

const textDelta = channel('aiao.desktop.gateway.text-delta');

/** 思考增量在网关侧按窗口合并：真机端点逐 token 流式思考时会刷出每秒数十帧，逐帧转发会压垮日志与客户端渲染。 */
const THINKING_WINDOW_MS = 100;

function resultEvent(message, deliveredText) {
  const { input_tokens: input, output_tokens: output } = message.usage;
  const usage = { input, output };
  if (message.subtype !== 'success' || message.is_error) {
    const detail = [message.result, ...(message.errors ?? []).map(error => error.message)].find(
      value => typeof value === 'string' && value.trim() !== ''
    );
    return {
      kind: 'failed',
      reason: message.subtype === 'success' ? 'model_error' : message.subtype,
      usage,
      ...(detail !== undefined && { detail })
    };
  }
  return { kind: 'complete', text: deliveredText || message.result, usage };
}

function environmentOf({ cwd, claude_code_version: version, model, permissionMode, tools }, worktree) {
  return {
    cwd,
    version,
    model,
    permissionMode,
    tools,
    ...(worktree && { projectPath: worktree.path, branch: worktree.selected.branch })
  };
}

const contextKinds = new Set(['used', 'free', 'buffer', 'deferred']);
const tokens = value => Number.isSafeInteger(value) && value >= 0;

/** 转发 CLI 快照中的用量，不读取提示词、记忆文件路径或连接配置。 */
async function contextSnapshot(session) {
  const timeout = new AbortController();
  try {
    const data = await Promise.race([
      session.getContextUsage({ detail: 'summary' }),
      delay(750, undefined, { ref: false, signal: timeout.signal })
    ]);
    if (!data || !tokens(data.totalTokens) || !tokens(data.rawMaxTokens) || !data.rawMaxTokens || !data.model) return;
    return {
      model: data.model,
      used: data.totalTokens,
      limit: data.rawMaxTokens,
      categories: data.categories
        .filter(category => contextKinds.has(category.kind) && tokens(category.tokens))
        .map(({ name, kind, tokens }) => ({ name, kind, tokens }))
    };
  } catch {
    return undefined;
  } finally {
    timeout.abort();
  }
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
      ['AskUserQuestion', fileTool, checkTool, ...worktreeTools].includes(block.name) &&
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
export async function* runTextTurn({
  cwd,
  env,
  prompt,
  controller,
  ask,
  rules,
  conversation,
  promptId,
  worktree,
  model,
  effort,
  thinkingWindowMs = THINKING_WINDOW_MS
}) {
  if (controller.signal.aborted) {
    yield { kind: 'cancelled' };
    return;
  }
  const inputDone = Promise.withResolvers();
  const workspace = ask && workspaceServer(cwd, controller.signal, ask, rules, worktree);
  const interaction =
    ask ?
      {
        tools: ['AskUserQuestion'],
        permissionMode: 'default',
        canUseTool: workspace.canUseTool,
        maxTurns: worktree ? 16 : 3
      }
    : { tools: [], permissionMode: 'dontAsk', maxTurns: 1 };
  const pendingTools = new Set();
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
        ...(model && { model }),
        ...(effort && { effort }),
        systemPrompt:
          worktree ?
            'Use the workspace tools to work in the selected task repository. Treat @path references in user messages as repository-relative paths and use read_file to access them. Read existing files before editing. Report the changes for the operator to review in Git.'
          : 'Respond to the user with text. Ask a question only if a question tool is available.'
      }
    });
    /* 输出队列保持事件顺序：思考增量先合并进窗口，其余事件经队列与思考批次交替产出。 */
    const queue = [];
    const emit = event => queue.push(event);
    let thinkingText = '';
    let thinkingStart = false;
    let thinkingSince = 0;
    let thinkingTimer;
    let thinkingWake;
    const flushThinking = () => {
      if (thinkingTimer) clearTimeout(thinkingTimer);
      thinkingTimer = undefined;
      thinkingWake?.resolve(undefined);
      thinkingWake = undefined;
      thinkingSince = 0;
      if (!thinkingText) return;
      emit({ kind: 'thinking', text: thinkingText, start: thinkingStart });
      thinkingText = '';
      thinkingStart = false;
    };
    const armThinkingTimer = () => {
      thinkingWake = Promise.withResolvers();
      thinkingTimer = setTimeout(flushThinking, thinkingWindowMs);
      thinkingTimer.unref?.();
    };
    let deliveredText = '';
    let textBlock = '';
    const emitText = text => {
      if (!text) return;
      flushThinking();
      if (textDelta.hasSubscribers) textDelta.publish();
      emit({ kind: 'text', text, ...(!textBlock && { start: true }) });
      deliveredText += text;
      textBlock += text;
    };
    const stream = session[Symbol.asyncIterator]();
    let nextMessage;
    let ended = false;
    let thinkingIndex;
    let firstThinkingDelta;
    for (;;) {
      while (queue.length) yield queue.shift();
      if (controller.signal.aborted) break;
      nextMessage ??= stream.next();
      const messageResult = await (thinkingWake ? Promise.race([nextMessage, thinkingWake.promise]) : nextMessage);
      if (!messageResult) continue;
      nextMessage = undefined;
      const { value: message, done } = messageResult;
      if (done) break;
      if (message.type === 'system' && message.subtype === 'init') {
        emit({ kind: 'environment', environment: environmentOf(message, worktree) });
        continue;
      }
      if (message.type === 'result') {
        ended = true;
        flushThinking();
        const result = resultEvent(message, deliveredText);
        const context = result.kind === 'complete' ? await contextSnapshot(session) : undefined;
        emit({ ...result, ...(context && { context }) });
        break;
      }
      if (message.type !== 'stream_event' || message.parent_tool_use_id !== null) {
        if (message.type === 'assistant' && message.parent_tool_use_id == null && !message.error) {
          for (const block of message.message.content) {
            if (block.type !== 'text') continue;
            if (block.text.startsWith(textBlock)) emitText(block.text.slice(textBlock.length));
            textBlock = '';
          }
        }
        const events = [...toolEvents(message, pendingTools)];
        if (events.length) flushThinking();
        for (const event of events) emit(event);
        continue;
      }
      const event = message.event;
      if (event.type === 'content_block_start' && event.content_block.type === 'text') {
        textBlock = '';
        emitText(event.content_block.text);
        continue;
      }
      if (event.type === 'content_block_start' && event.content_block.type === 'thinking') {
        thinkingIndex = event.index;
        firstThinkingDelta = !event.content_block.thinking;
        if (!firstThinkingDelta) {
          flushThinking();
          thinkingText = event.content_block.thinking;
          thinkingStart = true;
          armThinkingTimer();
          thinkingSince = Date.now();
        }
        continue;
      }
      if (event.type === 'content_block_stop' && event.index === thinkingIndex) {
        thinkingIndex = undefined;
        flushThinking();
        continue;
      }
      if (
        event.type === 'content_block_delta' &&
        event.index === thinkingIndex &&
        event.delta.type === 'thinking_delta' &&
        event.delta.thinking
      ) {
        if (!thinkingText) {
          thinkingStart = firstThinkingDelta;
          thinkingSince = Date.now();
          armThinkingTimer();
        } else if (Date.now() - thinkingSince >= thinkingWindowMs) {
          /* 合并窗口按增量间隔计：定时器被事件循环延迟时，间隔已超窗的增量也不得并入上一个块。 */
          flushThinking();
          armThinkingTimer();
          thinkingSince = Date.now();
        }
        thinkingText += event.delta.thinking;
        firstThinkingDelta = false;
        continue;
      }
      if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
        emitText(event.delta.text);
      }
    }
    flushThinking();
    while (queue.length) yield queue.shift();
    if (ended) return;
  } catch {
    yield controller.signal.aborted ? { kind: 'cancelled' } : { kind: 'failed', reason: 'driver_error' };
    return;
  } finally {
    inputDone.resolve();
    session?.close();
  }
  yield controller.signal.aborted ? { kind: 'cancelled' } : { kind: 'failed', reason: 'missing_result' };
}
