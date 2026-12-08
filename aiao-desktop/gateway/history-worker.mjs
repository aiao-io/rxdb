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

function blockText(block) {
  if (block.type === 'text') return block.text;
  return toolDescription(block);
}

function publicRow({ type, message }) {
  const content = message.content;
  const text = typeof content === 'string' ? content : content.map(blockText).filter(Boolean).join('\n');
  const thinking =
    type === 'assistant' && Array.isArray(content) ?
      content.filter(block => block.type === 'thinking' && block.thinking).map(block => block.thinking)
    : [];
  return { role: type, text, ...(thinking.length && { thinking }) };
}

function replay(messages, interrupted, receipts) {
  const turns = new Map(interrupted.map(turn => [turn.id, turn]));
  const rows = [];
  let turn;
  let receipt;
  let delivered = '';
  let thinkingCount = 0;
  function finish() {
    if (receipt && rows.at(-1)?.role === 'assistant') Object.assign(rows.at(-1), receipt);
    if (!turn) return;
    const tail = turn.text.startsWith(delivered) ? turn.text.slice(delivered.length) : turn.text;
    rows.push(replayOutcome(turn, tail, turn.thinking?.slice(thinkingCount)));
  }
  for (const message of messages) {
    const row = publicRow(message);
    const userPrompt =
      message.type === 'user' && !message.message.content?.some?.(block => block.type === 'tool_result');
    if (userPrompt) {
      finish();
      receipt = receipts.get(message.uuid);
      turn = turns.get(message.uuid);
      turns.delete(message.uuid);
      delivered = '';
      thinkingCount = 0;
    }
    if (turn && message.type === 'assistant' && Array.isArray(message.message.content)) {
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
    rows.push(row);
  }
  finish();
  for (const missing of turns.values()) {
    rows.push({ role: 'user', text: missing.prompt }, replayOutcome(missing, missing.text, missing.thinking));
  }
  return rows;
}

function replayOutcome(turn, text, thinking) {
  return {
    role: 'assistant',
    text,
    ...(turn.tools && { tools: turn.tools }),
    ...(turn.usage && { usage: turn.usage }),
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
  const publicEntry = ({ id, title, canResume }) => ({ id, title, ...(request.withResume && { canResume }) });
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
    parentPort.postMessage((await getSessionMessages(request.id, options)).map(publicRow));
  }
}
