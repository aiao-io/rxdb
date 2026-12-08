import { getSessionMessages, listSessions, renameSession } from '@anthropic-ai/claude-agent-sdk';
import { parentPort, workerData } from 'node:worker_threads';
import { completedReceipts, interruptedTurns } from './delivery-journal.mjs';

import { toolDescription } from './tool-description.mjs';

const { dir, request } = workerData;
const pageSize = 20;
const offset = request.offset ?? 0;
if (!Number.isSafeInteger(offset) || offset < 0) throw new Error('Invalid page offset');
const options = { dir, offset, limit: pageSize };

function beforePage(rows, before) {
  const end = before === 'latest' ? rows.length : Math.min(before, rows.length);
  const start = Math.max(0, end - pageSize);
  return { offset: start, rows: rows.slice(start, end) };
}

function publicRow({ type, message }, calls, placed) {
  const content = message?.content;
  const row = { role: type, text: typeof content === 'string' ? content : '' };
  if (!Array.isArray(content)) return row;
  function mark(marker) {
    (row.order ??= []).push({ ...marker, at: row.text.length });
  }
  for (const block of content) {
    if (type === 'assistant' && block.type === 'thinking' && block.thinking) {
      const thinking = (row.thinking ??= []);
      mark({ kind: 'thinking', index: thinking.length });
      thinking.push(block.thinking);
      continue;
    }
    if (block.type === 'tool_result' && calls?.has(block.tool_use_id)) continue;
    if (block.type === 'tool_use' && calls?.has(block.id)) {
      if (placed.has(block.id)) continue;
      placed.add(block.id);
      mark({ kind: 'tool', id: block.id });
      (row.tools ??= []).push(calls.get(block.id));
      continue;
    }
    if (type === 'assistant' && block.type === 'text' && block.text) {
      if (row.text) mark({ kind: 'text' });
      row.text += block.text;
      continue;
    }
    const text = block.type === 'text' ? block.text : toolDescription(block);
    if (text) row.text += row.text ? `\n${text}` : text;
  }
  return row;
}

function replay(messages, interrupted, receipts) {
  const turns = new Map(interrupted.map(turn => [turn.id, turn]));
  const rows = [];
  let turn;
  let receipt;
  let calls;
  const placed = new Set();
  let delivered = '';
  let thinkingCount = 0;
  function finish() {
    const missingTools = calls && [...calls.values()].filter(call => !placed.has(call.id));
    if (receipt) {
      const { context, environment, outcome, usage } = receipt;
      if (rows.at(-1)?.role !== 'assistant' || missingTools?.length)
        rows.push({ role: 'assistant', text: '', ...(missingTools?.length && { tools: missingTools }) });
      Object.assign(rows.at(-1), {
        outcome,
        ...(context && { context }),
        ...(environment && { environment }),
        ...(usage && { usage })
      });
    }
    if (!turn) return;
    const tail = turn.text.startsWith(delivered) ? turn.text.slice(delivered.length) : turn.text;
    rows.push(replayOutcome(turn, tail, turn.thinking?.slice(thinkingCount), missingTools));
  }
  for (const message of messages) {
    const userPrompt =
      message.type === 'user' && !message.message?.content?.some?.(block => block.type === 'tool_result');
    if (userPrompt) {
      finish();
      receipt = receipts.get(message.uuid);
      turn = turns.get(message.uuid);
      turns.delete(message.uuid);
      calls = new Map((receipt?.tools ?? turn?.tools ?? []).map(call => [call.id, call]));
      placed.clear();
      delivered = '';
      thinkingCount = 0;
    }
    const row = publicRow(message, calls, placed);
    if (turn && message.type === 'assistant' && Array.isArray(message.message?.content)) {
      delivered += message.message.content
        .filter(block => block.type === 'text')
        .map(block => block.text)
        .join('');
      if (row.thinking)
        row.thinking = row.thinking.map(summary => {
          const journal = turn.thinking?.[thinkingCount++];
          return journal?.startsWith(summary) ? journal : summary;
        });
    }
    if (row.text || row.thinking || row.tools || userPrompt) rows.push(row);
  }
  finish();
  for (const missing of turns.values()) {
    rows.push({ role: 'user', text: missing.prompt }, replayOutcome(missing, missing.text, missing.thinking));
  }
  return rows;
}

function replayOutcome(turn, text, thinking, tools = turn.tools) {
  return {
    role: 'assistant',
    text,
    ...(tools?.length && { tools }),
    ...(turn.usage && { usage: turn.usage }),
    ...(turn.environment && { environment: turn.environment }),
    ...(turn.reason && { reason: turn.reason }),
    ...(thinking?.length && { thinking }),
    ...(turn.outcome ? { outcome: turn.outcome } : { interrupted: true })
  };
}

if (request.kind === 'has_transcript') {
  const messages = await getSessionMessages(request.id, { dir, limit: 1 });
  parentPort.postMessage(messages.length > 0);
} else if (request.kind === 'rename') {
  await renameSession(request.id, request.title, { dir });
  parentPort.postMessage(request.title);
} else if (request.kind === 'list' || request.kind === 'search') {
  const sessions = await listSessions({
    ...options,
    offset: 0,
    limit: request.kind === 'search' ? undefined : offset + 20,
    includeWorktrees: false,
    includeProgrammatic: true
  });
  const entries = new Map(
    sessions.map(s => [
      s.sessionId,
      { id: s.sessionId, title: s.customTitle ?? s.firstPrompt ?? s.summary, at: s.lastModified, canResume: true }
    ])
  );
  for (const turn of interruptedTurns(dir, null, request.activeId)) {
    const previous = entries.get(turn.session);
    entries.set(turn.session, {
      id: turn.session,
      title: previous?.title ?? turn.prompt,
      at: Math.max(previous?.at ?? 0, turn.started),
      canResume: previous?.canResume ?? false
    });
  }
  const ordered = [...entries.values()].sort((a, b) => b.at - a.at);
  const publicEntry = ({ id, title, at, canResume }) => ({
    id,
    title,
    ...(request.withResume && { canResume, updatedAt: at })
  });
  if (request.kind === 'search') {
    const matches = ordered.filter(row => row.title.normalize('NFC').toLowerCase().includes(request.query));
    const rows = matches.slice(offset, offset + pageSize).map(publicEntry);
    parentPort.postMessage({ rows, more: matches.length > offset + 20 });
  } else {
    parentPort.postMessage(ordered.slice(offset, offset + pageSize).map(publicEntry));
  }
} else {
  if (request.kind !== 'messages' || !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/u.test(request.id)) {
    throw new Error('Invalid session request');
  }
  const { before } = request;
  if (before !== undefined && before !== 'latest' && (!Number.isSafeInteger(before) || before < 1))
    throw new Error('Invalid history cursor');
  const turns = interruptedTurns(dir, request.id, request.activeId);
  const receipts = completedReceipts(dir, request.id);
  if (before !== undefined || turns.length || receipts.size) {
    const messages = await getSessionMessages(request.id, { dir });
    const rows = replay(messages, turns, receipts);
    parentPort.postMessage(
      before === undefined ?
        rows.slice(offset, offset + pageSize)
      : { ...beforePage(rows, before), canResume: messages.length > 0 }
    );
  } else {
    parentPort.postMessage((await getSessionMessages(request.id, options)).map(message => publicRow(message)));
  }
}
