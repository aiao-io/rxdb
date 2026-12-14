import { randomUUID } from 'node:crypto';

/** 写操作确认卡的等待上限，与提问、文件授权的 60 秒口径一致；超时视为拒绝。 */
export const FILES_CONFIRM_MS = 60_000;

const REQUEST_ID = /^[\w-]{1,64}$/u;
const PROGRESS_STEP = 1024 * 1024;

const codeOf = error => (typeof error?.code === 'string' && /^[a-z_]+$/u.test(error.code) ? error.code : 'unavailable');

/**
 * 配对连接里的远程文件通道（ADESK-US-219，D-35）：帧前缀 `files_`，与 `shell_` 同构。
 * 读族（索引、详情、读取）不经确认；写族先发 `files_confirm`，桌面以 `files_decision` 回答，超时视为拒绝。
 * 同一连接一次只处理一个读取和一个写操作，免得大帧堆满发送缓冲。
 */
export function filesChannel(index, send, { confirmMs = FILES_CONFIRM_MS } = {}) {
  const confirmations = new Map();
  let unsubscribe;
  let reading = false;
  let writing;
  let closed = false;
  const fail = (requestId, error) => send({ kind: 'files_error', requestId: requestId ?? null, error });

  function watchIndex() {
    unsubscribe ??= index.subscribe(cursor => send({ kind: 'files_changed', cursor }));
  }

  async function listIndex({ requestId, since, limit }) {
    if ((since !== undefined && typeof since !== 'string') || (limit !== undefined && !(limit >= 1 && limit <= 1000)))
      return fail(requestId, 'invalid');
    watchIndex();
    send({ kind: 'files_index', requestId, ...(await index.changes(since, limit)) });
  }

  async function readFile({ requestId, root, path, version, offset = 0, length }) {
    if (reading) return fail(requestId, 'busy');
    reading = true;
    try {
      const chunk = await index.read(root, path, version, offset, length);
      send({
        kind: 'files_read',
        requestId,
        offset,
        eof: chunk.eof,
        size: chunk.size,
        data: chunk.bytes.toString('base64')
      });
    } finally {
      reading = false;
    }
  }

  function confirm(requestId, card) {
    const id = randomUUID();
    const { promise, resolve } = Promise.withResolvers();
    const timer = setTimeout(() => resolve('expired'), confirmMs);
    timer.unref?.();
    confirmations.set(id, { requestId, resolve });
    send({ kind: 'files_confirm', id, requestId, ...card });
    return promise.finally(() => {
      clearTimeout(timer);
      confirmations.delete(id);
    });
  }

  async function copy({ requestId, root, path, version, destination }) {
    if (writing) return fail(requestId, 'busy');
    if (typeof destination !== 'string') return fail(requestId, 'invalid');
    const controller = new AbortController();
    writing = { requestId, controller };
    try {
      const source = await index.stat(root, path);
      if (source.version !== version) return fail(requestId, 'conflict');
      await index.directory(root, destination);
      const decision = await confirm(requestId, { operation: 'copy', root, path, destination, size: source.size });
      if (decision !== 'allow') return fail(requestId, decision);
      let reported = 0;
      const copied = await index.copy(root, path, version, destination, {
        signal: controller.signal,
        progress: ({ done, total }) => {
          if (done !== total && done - reported < PROGRESS_STEP) return;
          reported = done;
          send({ kind: 'files_progress', requestId, done, total });
        }
      });
      send({ kind: 'files_copied', requestId, path: copied.path });
    } finally {
      writing = undefined;
    }
  }

  function decide({ id, allow }) {
    confirmations.get(id)?.resolve(allow === true ? 'allow' : 'denied');
  }

  function cancel({ requestId }) {
    for (const pending of confirmations.values()) if (pending.requestId === requestId) pending.resolve('cancelled');
    if (writing?.requestId === requestId) writing.controller.abort();
  }

  const handlers = { files_index: listIndex, files_stat: stat, files_read: readFile, files_copy: copy };

  async function stat({ requestId, root, path }) {
    send({ kind: 'files_stat', requestId, entry: await index.stat(root, path) });
  }

  return {
    /** 是 `files_` 帧就处理并返回 true；其余交还给其他通道。 */
    command(frame) {
      if (typeof frame.kind !== 'string' || !frame.kind.startsWith('files_')) return false;
      if (closed) return true;
      if (frame.kind === 'files_decision') return (decide(frame), true);
      if (frame.kind === 'files_cancel') return (cancel(frame), true);
      const { requestId } = frame;
      if (typeof requestId !== 'string' || !REQUEST_ID.test(requestId)) return (fail(null, 'invalid'), true);
      const handler = handlers[frame.kind];
      if (!handler) return (fail(requestId, 'unsupported'), true);
      void handler(frame).catch(error => fail(requestId, codeOf(error)));
      return true;
    },
    close() {
      closed = true;
      unsubscribe?.();
      for (const pending of confirmations.values()) pending.resolve('cancelled');
      writing?.controller.abort();
    }
  };
}
