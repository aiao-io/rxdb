import { OVERLAY_CHUNK_BYTES, OVERLAY_MAX_BYTES } from './overlay-limits.mjs';

/** 宿主页轮询增量游标的间隔；与桌面编码窗口的 overlay 刷新同档。 */
export const OVERLAY_HOST_POLL_MS = 250;

const staleVersion = Symbol('stale_version');

/**
 * 网关宿主页侧的 overlay 端口协议：为工作台（父文档）提供快照、增量与按版本字节读取。
 * 连接只接受一次性宿主票据；票据换取的会话随租约撤销一起失效。
 */
export function serveOverlayHostPort({ port, parentOrigin, connect }) {
  let closed = false;
  let auth;
  let wire;
  let queued = Promise.resolve();
  const watchers = new Map();
  const fault = message => {
    if (!closed && port.onmessage) port.postMessage({ type: 'fault', message });
    closed = true;
    for (const timer of watchers.values()) clearInterval(timer);
    watchers.clear();
    wire?.close();
    port.onmessage = null;
  };

  async function authenticate(ticket) {
    if (typeof ticket !== 'string' || !ticket || closed) throw new Error('Invalid ticket');
    wire = await connect(ticket);
    const ready = await wire.ready;
    if (!ready || ready.workbenchOrigin !== parentOrigin)
      throw new Error(`Ticket origin mismatch: granted ${ready?.workbenchOrigin} vs parent ${parentOrigin}`);
    wire.onClose?.(() => fault('Overlay connection lost'));
    auth = ready;
    return { repository: ready.repository, sourceId: `overlay:${ready.repository.origin}:${ready.repository.branch}` };
  }

  async function pull(cursor) {
    const frame = await wire.request({ kind: 'overlay_pull', repository: auth.repository, ...(cursor && { cursor }) });
    if (frame.kind !== 'overlay_changes') throw new Error('Overlay unavailable');
    const { identity, rows, cursor: next } = frame;
    if (!identity || identity.origin !== auth.repository.origin || identity.branch !== auth.repository.branch)
      throw new Error('Repository changed');
    return { rows, cursor: next };
  }

  async function readBytes(path, version, size) {
    const chunks = [];
    let offset = 0;
    do {
      const length = Math.min(OVERLAY_CHUNK_BYTES, size - offset);
      /* 网关不受理长度为 0 的区间：空文件按首段 1 字节请求、收到 0 字节，与桌面 overlay-content.ts 同口径。 */
      const frame = await wire.request({ kind: 'overlay_read', path, version, offset, length: Math.max(1, length) });
      if (frame?.kind === 'overlay_error' && frame.error === 'stale_version') throw staleVersion;
      if (
        frame.kind !== 'overlay_content' ||
        frame.path !== path ||
        frame.version !== version ||
        frame.offset !== offset ||
        typeof frame.data !== 'string'
      )
        throw new Error('Version changed');
      /* 宿主页跑在浏览器：base64 解码与拼接只用 Web API，不用 Node 的 Buffer。 */
      const binary = atob(frame.data);
      const bytes = new Uint8Array(binary.length);
      for (let index = 0; index < binary.length; index++) bytes[index] = binary.charCodeAt(index);
      if (bytes.length !== length) throw new Error('Incomplete byte range');
      chunks.push(bytes);
      offset += length;
    } while (offset < size);
    const total = chunks.reduce((sum, chunk) => sum + chunk.length, 0);
    const joined = new Uint8Array(total);
    let written = 0;
    for (const chunk of chunks) {
      joined.set(chunk, written);
      written += chunk.length;
    }
    return joined;
  }

  async function assemble(rows) {
    const files = {};
    // 批次退出回显的路径不是删文件指令；只有实测删除行能进入 removedPaths。
    const removedPaths = [];
    const rejected = [];
    for (const row of rows) {
      if (row.change === 'deleted' || row.oid === null) removedPaths.push(row.path);
      else if (row.size > OVERLAY_MAX_BYTES) rejected.push({ path: row.path, reason: 'too_large' });
      else files[row.path] = new Uint8Array(await readBytes(row.path, row.version, row.size));
    }
    return { files, removedPaths: [...new Set(removedPaths)], rejected };
  }

  async function readBatch(cursor) {
    const changes = await pull(cursor);
    const batch = await assemble(changes.rows);
    const ack = await wire.request({ kind: 'overlay_ack', cursor: changes.cursor });
    if (ack.kind !== 'overlay_ack' || ack.accepted !== true) throw new Error('Overlay cursor rejected');
    return { cursor: changes.cursor, ...batch };
  }

  async function captureBatch(cursor) {
    try {
      return await readBatch(cursor);
    } catch (error) {
      if (error !== staleVersion) throw error;
      return readBatch(cursor);
    }
  }

  function enqueue(task) {
    const result = queued.then(task);
    queued = result.then(
      () => undefined,
      () => undefined
    );
    return result;
  }

  function unwatch(id) {
    const timer = watchers.get(id);
    if (!timer) return;
    clearInterval(timer);
    watchers.delete(id);
  }

  const hasChanges = batch =>
    Object.keys(batch.files).length > 0 || batch.removedPaths.length > 0 || batch.rejected.length > 0;

  function watch(id, cursor) {
    unwatch(id);
    let pending = false;
    const active = () => !closed && watchers.get(id) === timer;
    const timer = setInterval(() => {
      if (!active() || pending) return;
      pending = true;
      void enqueue(() => (active() ? captureBatch(cursor) : undefined))
        .then(batch => {
          if (!active() || !batch) return;
          cursor = batch.cursor;
          if (hasChanges(batch)) port.postMessage({ type: 'change', id, batch });
        })
        .catch(error => {
          if (active() && error !== staleVersion) fault('Overlay connection lost');
        })
        .finally(() => {
          pending = false;
        });
    }, OVERLAY_HOST_POLL_MS);
    watchers.set(id, timer);
  }

  port.onmessage = ({ data }) => {
    if (closed) return;
    const reply = (message, transfer) => {
      if (closed) return;
      try {
        port.postMessage(message, transfer ?? []);
      } catch {
        /* 转移失败时退回结构化克隆；连克隆都失败才判连接故障。 */
        try {
          port.postMessage(message);
        } catch {
          fault('Overlay connection lost');
        }
      }
    };
    const fail = (id, message) => reply({ type: 'error', id, message });
    if (!auth) {
      if (data?.type !== 'auth') return fail(data?.id, 'Not authenticated');
      void authenticate(data.ticket)
        .then(identity => reply({ type: 'ready', ...identity }))
        .catch(cause => fault(`Ticket rejected: ${cause instanceof Error ? cause.message : String(cause)}`));
      return;
    }
    switch (data?.type) {
      case 'call': {
        if (!Number.isSafeInteger(data.id) || !['snapshot', 'pull'].includes(data.method))
          return fail(data.id, 'Invalid call');
        void enqueue(() => (closed ? undefined : captureBatch(data.method === 'snapshot' ? undefined : data.cursor)))
          .then(batch => {
            if (batch) reply({ type: 'result', id: data.id, batch }, Object.values(batch.files));
          })
          .catch(() => fail(data.id, 'Overlay unavailable'));
        return;
      }
      case 'watch':
        if (!Number.isSafeInteger(data.id) || typeof data.cursor !== 'string') return fail(data.id, 'Invalid watch');
        watch(data.id, data.cursor);
        return;
      case 'unwatch':
        unwatch(data.id);
        return;
      case 'teardown':
        fault('teardown');
        return;
      default:
        return fail(data.id, 'Invalid frame');
    }
  };

  return {
    dispose: () => fault('disposed'),
    get ready() {
      return auth ? { repository: auth.repository } : null;
    }
  };
}
