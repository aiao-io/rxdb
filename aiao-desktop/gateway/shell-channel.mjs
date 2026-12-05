import { randomUUID } from 'node:crypto';
import { addAbortListener } from 'node:events';

const CHUNK_BYTES = 4096;
const REPLAY_BYTES = 16 * CHUNK_BYTES;
const REPLAY_FRAMES = 128;
const RECOVERY_MS = 30_000;
const COMMANDS = new Set(['shell_open', 'shell_input', 'shell_resize', 'shell_close', 'shell_resume']);
const terminalSize = ({ rows, columns }) =>
  [rows, columns].every(value => Number.isInteger(value) && value > 0 && value <= 1000) ? { rows, columns } : null;

/** 网关内的终端与当前配对同寿命。意外断线后允许同一配对短暂追赶输出。 */
export function shellChannel(runtime) {
  let active;

  function discard(state) {
    if (active !== state) return;
    active = undefined;
    clearTimeout(state.expiry);
    state.revoked[Symbol.dispose]();
  }

  function expire(state) {
    state.expiry ??= setTimeout(() => void cancel(state), RECOVERY_MS).unref();
  }

  function finish(state, result) {
    if (active !== state) return;
    state.result = { ...result, sessionId: state.id };
    state.link?.send(state.result);
    if (state.closing || !state.started) discard(state);
    else expire(state);
  }

  function remember(state, bytes) {
    const data = bytes.toString('base64');
    const event = { kind: 'shell_output', sessionId: state.id, sequence: ++state.sequence, data };
    state.replay.push({ event, size: bytes.length });
    state.bytes += bytes.length;
    while (state.bytes > REPLAY_BYTES || state.replay.length > REPLAY_FRAMES) {
      state.bytes -= state.replay.shift().size;
    }
    state.link?.send(event);
  }

  async function attach(state, size) {
    try {
      const shell = await runtime.open(size);
      state.shell = shell;
      void shell.finished.then(
        ({ exitCode }) => finish(state, { kind: 'shell_closed', exitCode }),
        () => finish(state, { kind: 'shell_error', reason: 'unavailable' })
      );
      if (state.closing) return;
      state.started = true;
      state.link.send({ kind: 'shell_started', sessionId: state.id });
      shell.output.on('data', bytes => {
        for (let offset = 0; offset < bytes.length && !state.closing; offset += CHUNK_BYTES) {
          remember(state, bytes.subarray(offset, offset + CHUNK_BYTES));
        }
      });
    } catch {
      finish(state, { kind: 'shell_error', reason: 'unavailable' });
    }
  }

  function cancel(state, keepLink = false) {
    if (!state) return Promise.resolve();
    if (!keepLink) state.link = undefined;
    if (state.result) {
      discard(state);
      return Promise.resolve();
    }
    state.closing ??= state.ready
      .then(() => state.shell?.close())
      .catch(() => {
        finish(state, { kind: 'shell_error', reason: 'unavailable' });
      });
    return state.closing;
  }

  function open(link, size) {
    if (active?.result) discard(active);
    const state = { id: randomUUID(), link, sequence: 0, replay: [], bytes: 0 };
    state.revoked = addAbortListener(link.lease, () => void cancel(state));
    active = state;
    state.ready = attach(state, size);
  }

  function resume(link, frame) {
    const state = active;
    const { sessionId, sequence } = frame;
    if (!state?.started || state.closing || state.link || state.id !== sessionId) {
      return link.error('unknown_shell', sessionId);
    }
    const floor = (state.replay[0]?.event.sequence ?? 1) - 1;
    if (!Number.isSafeInteger(sequence) || sequence < floor || sequence > state.sequence) {
      link.error('output_lost', state.id);
      return void cancel(state);
    }
    clearTimeout(state.expiry);
    state.expiry = undefined;
    state.link = link;
    link.send({ kind: 'shell_resumed', sessionId: state.id });
    for (const { event } of state.replay) if (event.sequence > sequence) link.send(event);
    if (!state.result) return;
    link.send(state.result);
    expire(state);
  }

  async function resize(state, frame) {
    const size = terminalSize(frame);
    if (!size) return state.link.error('invalid_size', state.id);
    state.pendingSize = size;
    if (state.resizing) return;
    state.resizing = true;
    try {
      while (state.pendingSize && !state.closing && !state.result) {
        const pending = state.pendingSize;
        state.pendingSize = undefined;
        await state.shell.resize(pending);
        if (!state.closing && !state.result)
          state.link?.send({ kind: 'shell_resized', sessionId: state.id, ...pending });
      }
    } catch {
      if (!state.closing && !state.result) state.link?.error('unavailable', state.id);
    } finally {
      state.resizing = false;
    }
  }

  function input(state, data) {
    if (typeof data !== 'string' || !data || Buffer.byteLength(data) > CHUNK_BYTES) {
      return state.link.error('invalid_input', state.id);
    }
    if (state.shell.write(data)) return;
    state.link.error('input_backpressure', state.id);
    void cancel(state, true);
  }

  function command(link, frame) {
    const state = active;
    if (frame.kind === 'shell_open') {
      if (!runtime) return link.error('disabled');
      if (state && !state.result) return link.error('shell_active');
      const size = terminalSize(frame);
      return size ? open(link, size) : link.error('invalid_size');
    }
    if (frame.kind === 'shell_resume') return resume(link, frame);
    if (state?.link !== link || state.closing || state.result) return link.error('unknown_shell');
    if (frame.kind === 'shell_close' && (frame.sessionId === state.id || frame.sessionId === undefined)) {
      return void cancel(state, true);
    }
    if (!state.shell || frame.sessionId !== state.id) return link.error('unknown_shell');
    if (frame.kind === 'shell_resize') return void resize(state, frame);
    input(state, frame.data);
  }

  return {
    connect(send, lease) {
      const link = {
        send,
        lease,
        error(reason, sessionId) {
          send({ kind: 'shell_error', reason, ...(typeof sessionId === 'string' && { sessionId }) });
        }
      };
      return {
        command(frame) {
          if (!COMMANDS.has(frame.kind)) return false;
          command(link, frame);
          return true;
        },
        async disconnect(unexpected) {
          const state = active;
          if (state?.link !== link) return;
          if (!unexpected || lease.aborted || !state.started || state.closing) return cancel(state);
          state.link = undefined;
          expire(state);
        }
      };
    },
    close: () => cancel(active)
  };
}
