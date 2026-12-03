import { randomUUID } from 'node:crypto';
import { addAbortListener } from 'node:events';
import { beginDelivery } from './delivery-journal.mjs';
import { readHistory } from './history-reader.mjs';
import { overlayChannel } from './overlay-channel.mjs';
import { runTextTurn } from './text-turn.mjs';

const disconnected = Symbol('disconnected');

/** 单条已授权连接只有一个执行中的回合。问题凭证仅对发出它的回合有效。 */
export function turnChannel({ cwd, env, readRepository, capture, mintHostTicket }, send) {
  const overlay = overlayChannel(capture, send);
  const fileRules = new Map();
  const resumable = new Set();
  let active;
  let question;
  let closedQuestion;
  let running;

  function ask(questions, signal, file) {
    if (signal.aborted || question) return Promise.resolve(null);
    const pending = { ...Promise.withResolvers(), id: randomUUID() };
    question = pending;
    const turnId = active.id;
    const listener = addAbortListener(signal, () => {
      if (question !== pending) return;
      question = undefined;
      closedQuestion = { turnId, questionId: pending.id };
      pending.resolve(null);
      send({ kind: 'question_closed', ...closedQuestion });
    });
    send({ kind: 'question', turnId, questionId: pending.id, questions, ...(file && { file }) });
    return pending.promise.finally(() => {
      listener[Symbol.dispose]();
      if (question === pending) question = undefined;
    });
  }

  async function run(turn, text) {
    let terminal;
    let delivery;
    try {
      delivery = beginDelivery(cwd, turn, text);
      const stream = runTextTurn({
        cwd,
        env,
        prompt: text,
        promptId: turn.id,
        controller: turn.controller,
        ask,
        rules: turn.rules,
        conversation: turn.conversation
      });
      for await (const event of stream) {
        const frame = { ...event, turnId: turn.id };
        if (event.kind === 'tool_use' || event.kind === 'tool_result') delivery.tool(event);
        if (event.kind === 'text') delivery.append(event.text);
        if (event.kind === 'thinking') delivery.appendThinking(event.text, event.start);
        if (['complete', 'failed', 'cancelled'].includes(event.kind)) terminal = frame;
        else send(frame);
      }
      if (terminal?.kind === 'complete') delivery.complete(terminal);
      else if (terminal && turn.controller.signal.reason !== disconnected) delivery.finish(terminal.kind, terminal);
    } catch {
      turn.controller.abort();
      terminal = { kind: 'failed', turnId: turn.id, reason: 'driver_error' };
    } finally {
      delivery?.close();
      if (turn.rules.size) fileRules.set(turn.sessionId, turn.rules);
      if (active === turn) active = undefined;
    }
    if (terminal?.kind === 'complete') {
      resumable.add(turn.sessionId);
      send({ ...terminal, sessionId: turn.sessionId });
    } else if (terminal) send(terminal);
  }

  function prompt(text, resume) {
    if (active) return send({ kind: 'error', reason: 'turn_active' });
    if (typeof text !== 'string' || !text.trim() || text.length > 8192)
      return send({ kind: 'error', reason: 'invalid_prompt' });
    if (resume !== undefined && !resumable.has(resume)) return send({ kind: 'error', reason: 'unknown_session' });
    const sessionId = resume ?? randomUUID();
    const rules = fileRules.get(sessionId) ?? new Set();
    active = {
      rules,
      id: randomUUID(),
      controller: new AbortController(),
      sessionId,
      conversation: resume ? { resume } : { sessionId }
    };
    send({ kind: 'started', turnId: active.id, sessionId });
    running = run(active, text);
  }

  let loadingHistory = false;
  async function history(frame) {
    if (loadingHistory) return;
    loadingHistory = true;
    try {
      const page = frame.kind === 'sessions' ? 'list' : 'messages';
      if (page === 'messages' && !resumable.has(frame.id)) throw new Error('Unknown session');
      const rows = await readHistory(
        { cwd, env },
        { kind: page, id: frame.id, offset: frame.offset, activeId: active?.id }
      );
      if (page === 'list') for (const row of rows) resumable.add(row.id);
      send({ kind: frame.kind, id: frame.id, rows, offset: frame.offset ?? 0 });
    } catch {
      send({ kind: 'history_error' });
    } finally {
      loadingHistory = false;
    }
  }

  let inspecting = false;
  async function repository() {
    if (!readRepository) return send({ kind: 'repository', error: 'disabled' });
    if (inspecting) return;
    inspecting = true;
    try {
      const identity = await readRepository();
      send({ kind: 'repository', identity });
    } catch {
      send({ kind: 'repository', error: 'unavailable' });
    } finally {
      inspecting = false;
    }
  }

  function command(frame) {
    if (['overlay_pull', 'overlay_read', 'overlay_ack'].includes(frame.kind)) return overlay(frame);
    if (frame.kind === 'host_ticket') {
      const ticket = typeof mintHostTicket === 'function' ? mintHostTicket(frame.origin) : null;
      return ticket ? send({ kind: 'host_ticket', ...ticket }) : send({ kind: 'host_ticket', error: 'unavailable' });
    }
    if (frame.kind === 'repository') return repository();
    if (frame.kind === 'sessions' || frame.kind === 'messages') return history(frame);
    if (frame.kind === 'prompt') return prompt(frame.text, frame.resume);
    if (
      frame.kind === 'answer' &&
      closedQuestion &&
      frame.turnId === closedQuestion.turnId &&
      frame.questionId === closedQuestion.questionId
    )
      return;
    if (!active || frame.turnId !== active.id) return send({ kind: 'error', reason: 'unknown_turn' });
    if (frame.kind === 'cancel') return active.controller.abort();
    if (frame.kind !== 'answer' || !question || question.id !== frame.questionId)
      return send({ kind: 'error', reason: 'unknown_question' });
    const answers = frame.answers;
    if (answers !== null && (typeof answers !== 'object' || Array.isArray(answers)))
      return send({ kind: 'error', reason: 'invalid_answers' });
    question.resolve(answers);
    question = undefined;
  }

  return {
    command,
    cancel: () => {
      active?.controller.abort(disconnected);
      return running;
    }
  };
}
