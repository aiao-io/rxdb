import { randomUUID } from 'node:crypto';
import { addAbortListener } from 'node:events';
import { beginDelivery } from './delivery-journal.mjs';
import { readHistory } from './history-reader.mjs';
import { CODING_EFFORT_LEVELS, DEFAULT_CODING_MODELS } from './operator-config.mjs';
import { overlayChannel } from './overlay-channel.mjs';
import { runTextTurn } from './text-turn.mjs';

const disconnected = Symbol('disconnected');
const worktreeCommands = new Map([
  ['worktree_changes', 'changes'],
  ['worktree_change', 'change'],
  ['worktree_files', 'files'],
  ['worktree_file', 'file']
]);

/** 单条已授权连接只有一个执行中的回合。问题凭证仅对发出它的回合有效。 */
export function turnChannel(
  {
    cwd,
    env,
    worktree,
    readRepository,
    capture,
    mintHostTicket,
    models = DEFAULT_CODING_MODELS,
    efforts = CODING_EFFORT_LEVELS
  },
  send
) {
  const overlay = overlayChannel(capture, send);
  const fileRules = new Map();
  const worktreeReads = new AbortController();
  const knownSessions = new Set();
  const resumable = new Set();
  const chosen = { model: null, effort: null };
  let active;
  let question;
  let closedQuestion;
  let running;
  let syncingWorktree;

  /** 当前模型与强度选择连同白名单一起回显；`settings_changed` 帧也用它做快照。 */
  function settings() {
    return { models, efforts, model: chosen.model, effort: chosen.effort };
  }

  /** 只接受白名单内的选择，逐字段生效；无效字段保留原值并回显当前快照。 */
  function updateSettings(frame) {
    const { model, effort } = frame;
    if (model === null || models.includes(model)) chosen.model = model;
    if (effort === null || efforts.includes(effort)) chosen.effort = effort;
    send({ kind: 'settings_changed', ...settings() });
  }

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
        worktree,
        prompt: text,
        promptId: turn.id,
        controller: turn.controller,
        ask,
        rules: turn.rules,
        conversation: turn.conversation,
        model: chosen.model,
        effort: chosen.effort
      });
      for await (const event of stream) {
        const frame = { ...event, turnId: turn.id };
        if (event.kind === 'tool_use' || event.kind === 'tool_result') delivery.tool(event);
        if (event.kind === 'text') delivery.append(event.text);
        if (event.kind === 'thinking') delivery.appendThinking(event.text, event.start);
        if (event.kind === 'text' || event.kind === 'thinking') delivery.flush();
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
    }
    const sessionId = turn.sessionId;
    let canResume = terminal?.kind === 'complete' || resumable.has(sessionId);
    if (terminal && !canResume && turn.controller.signal.reason !== disconnected) {
      canResume = await readHistory({ cwd, env }, { kind: 'has_transcript', id: sessionId }).catch(() => false);
    }
    if (active === turn) active = undefined;
    if (canResume) resumable.add(sessionId);
    if (terminal) {
      knownSessions.add(sessionId);
      send({ ...terminal, sessionId, canResume });
    }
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

  function rememberSessions(rows) {
    return rows.map(({ id, title, canResume }) => {
      knownSessions.add(id);
      if (canResume) resumable.add(id);
      return { id, title };
    });
  }

  let loadingHistory = false;
  async function history(frame) {
    if (loadingHistory) return;
    loadingHistory = true;
    try {
      const page = frame.kind === 'sessions' ? 'list' : 'messages';
      if (page === 'messages' && !knownSessions.has(frame.id)) throw new Error('Unknown session');
      const before = page === 'messages' ? frame.before : undefined;
      const result = await readHistory(
        { cwd, env },
        { kind: page, id: frame.id, offset: frame.offset, before, activeId: active?.id, withResume: true }
      );
      if (before !== undefined) {
        if (result.canResume) resumable.add(frame.id);
        else resumable.delete(frame.id);
        return send({ kind: frame.kind, id: frame.id, before, ...result });
      }
      const rows = page === 'list' ? rememberSessions(result) : result;
      send({ kind: frame.kind, id: frame.id, rows, offset: frame.offset ?? 0 });
    } catch {
      send({ kind: 'history_error' });
    } finally {
      loadingHistory = false;
    }
  }

  async function rename(frame) {
    const { id, requestId } = frame;
    if (typeof requestId !== 'string' || !requestId || requestId.length > 64) return;
    const unavailable = () => send({ kind: 'session_renamed', id, requestId, error: 'unavailable' });
    const title = typeof frame.title === 'string' ? frame.title.trim() : '';
    if (
      active ||
      loadingHistory ||
      !resumable.has(id) ||
      !title ||
      title.length > 120 ||
      /[\p{Cc}\p{Zl}\p{Zp}]/u.test(title)
    )
      return unavailable();
    loadingHistory = true;
    try {
      const saved = await readHistory({ cwd, env }, { kind: 'rename', id, title });
      send({ kind: 'session_renamed', id, requestId, title: saved });
    } catch {
      unavailable();
    } finally {
      loadingHistory = false;
    }
  }

  let searching = false;
  async function searchSessions(frame) {
    const { requestId, offset = 0 } = frame;
    if (typeof requestId !== 'string' || !requestId || requestId.length > 64) return;
    const unavailable = () => send({ kind: 'session_search_results', requestId, error: 'unavailable' });
    const query = typeof frame.query === 'string' ? frame.query.trim().normalize('NFC').toLowerCase() : '';
    if (searching || !query || query.length > 240 || !Number.isSafeInteger(offset) || offset < 0) return unavailable();
    searching = true;
    try {
      const result = await readHistory(
        { cwd, env },
        { kind: 'search', query, offset, activeId: active?.id, withResume: true }
      );
      send({ kind: 'session_search_results', requestId, ...result, rows: rememberSessions(result.rows) });
    } catch {
      unavailable();
    } finally {
      searching = false;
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

  const workspaceRequests = new Set();
  async function worktreeReview(frame, method) {
    const { kind, requestId, path, head } = frame;
    if (typeof requestId !== 'string' || !/^[a-f\d-]{36}$/u.test(requestId)) return;
    const error = () => send({ kind, requestId, error: 'unavailable' });
    if (!worktree || workspaceRequests.has(method)) return error();
    workspaceRequests.add(method);
    try {
      const data = await worktree[method](path, head, worktreeReads.signal);
      send({ kind, requestId, data });
    } catch {
      error();
    } finally {
      workspaceRequests.delete(method);
    }
  }

  function syncWorktree(frame) {
    const { requestId } = frame;
    if (typeof requestId !== 'string' || !/^[a-f\d-]{36}$/u.test(requestId)) return;
    const reply = result => send({ kind: 'worktree_sync', requestId, ...result });
    if (!worktree?.sync) return reply({ error: 'unavailable' });
    if (active || syncingWorktree) return reply({ error: 'busy' });
    const reasons = ['dirty', 'diverged', 'workspace_changed', 'upstream_changed', 'busy'];
    syncingWorktree = worktree
      .sync(frame, worktreeReads.signal)
      .then(
        data => reply({ data }),
        error => reply({ error: reasons.includes(error.message) ? error.message : 'unavailable' })
      )
      .finally(() => {
        syncingWorktree = undefined;
      });
  }

  function command(frame) {
    if (['overlay_pull', 'overlay_read', 'overlay_ack'].includes(frame.kind)) return overlay(frame);
    if (frame.kind === 'settings') return updateSettings(frame);
    if (frame.kind === 'host_ticket') {
      const ticket = typeof mintHostTicket === 'function' ? mintHostTicket(frame.origin) : null;
      return ticket ? send({ kind: 'host_ticket', ...ticket }) : send({ kind: 'host_ticket', error: 'unavailable' });
    }
    if (frame.kind === 'repository') return repository();
    if (frame.kind === 'worktree_sync') return syncWorktree(frame);
    const method = worktreeCommands.get(frame.kind);
    if (method) return worktreeReview(frame, method);
    if (frame.kind === 'session_rename') return rename(frame);
    if (frame.kind === 'session_search') return searchSessions(frame);
    if (frame.kind === 'sessions' || frame.kind === 'messages') return history(frame);
    if (frame.kind === 'prompt') {
      if (syncingWorktree) return send({ kind: 'error', reason: 'turn_active' });
      return prompt(frame.text, frame.resume);
    }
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
    canSwitch: () => !active && !syncingWorktree,
    settings,
    cancel: () => {
      worktreeReads.abort(disconnected);
      active?.controller.abort(disconnected);
      return syncingWorktree ? Promise.all([running, syncingWorktree]) : running;
    }
  };
}
