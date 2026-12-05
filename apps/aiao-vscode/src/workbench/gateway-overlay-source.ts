import type { WorkbenchRemoteBatch, WorkbenchRemoteSnapshot, WorkbenchRemoteSource } from './remote-worktree.js';

/** 与网关宿主页的握手消息；只用于 overlay 宿主页，不复用终端运行时协议。 */
const OVERLAY_HOST_READY = 'aiao-overlay-host:ready';
const OVERLAY_HOST_CONNECT = 'aiao-overlay-host:connect';
const HOST_READY_TIMEOUT_MS = 20_000;

/** 工作台拿到的绑定：由桌面经 Orbit 推送，载荷已按来源校验。 */
export interface GatewayOverlayBinding {
  readonly hostPageUrl: string;
  readonly ticket: string;
  readonly ticketOrigin: string;
  readonly projectId: string;
}

/** 已通过一次性票据认证，直到宿主页通知连接中断或主动关闭。 */
export interface GatewayOverlaySource extends WorkbenchRemoteSource {
  readonly closed: Promise<void>;
  dispose(): void;
}

type PortFrame = Record<string, unknown>;

/** 宿主页私有端口的工作台侧接口；测试直接注入替身，真实实现走 iframe 握手。 */
export interface OverlayHostPort {
  readonly post: (frame: PortFrame, transfer?: Transferable[]) => void;
  readonly request: (id: number, frame: PortFrame) => Promise<PortFrame>;
  readonly on: (type: string, handler: (frame: PortFrame) => void) => () => void;
  readonly close: () => void;
}

interface HostBatch {
  readonly cursor: string;
  readonly files: Record<string, Uint8Array>;
  readonly removedPaths: readonly string[];
  readonly rejected: readonly { path: string; reason: string }[];
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

function readBatch(value: unknown): HostBatch {
  if (!isRecord(value)) throw new Error('Invalid overlay batch');
  const { cursor, files, removedPaths, rejected } = value;
  if (typeof cursor !== 'string' || !isRecord(files)) throw new Error('Invalid overlay batch');
  const entries = Object.entries(files).map(([path, bytes]) => {
    if (!(bytes instanceof Uint8Array)) throw new Error('Invalid overlay file bytes');
    return [path, bytes];
  });
  if (!Array.isArray(removedPaths) || !removedPaths.every((path: unknown) => typeof path === 'string'))
    throw new Error('Invalid overlay batch');
  const rows = rejected ?? [];
  if (
    !Array.isArray(rows) ||
    !rows.every(row => isRecord(row) && typeof row['path'] === 'string' && typeof row['reason'] === 'string')
  )
    throw new Error('Invalid overlay batch');
  return {
    cursor,
    files: Object.fromEntries(entries),
    removedPaths,
    rejected: rows.map(row => ({ path: row['path'] as string, reason: row['reason'] as string }))
  };
}

/** 经宿主页端口驱动真实 overlay 协议；票据来源与工作台不符时不加载。 */
export function createGatewayOverlaySource(
  port: OverlayHostPort,
  binding: GatewayOverlayBinding,
  workbenchOrigin: string
): Promise<GatewayOverlaySource> {
  if (binding.ticketOrigin !== workbenchOrigin) return Promise.reject(new Error('票据来源与工作台不符'));
  const authenticating = new Promise<Pick<WorkbenchRemoteSnapshot, 'sourceId' | 'repository'>>(
    (resolveAuth, rejectAuth) => {
      const offReady = port.on('ready', ready => {
        const { repository, sourceId } = ready;
        if (
          !isRecord(repository) ||
          typeof repository['origin'] !== 'string' ||
          typeof repository['branch'] !== 'string' ||
          typeof sourceId !== 'string'
        )
          return;
        offReady();
        offFault();
        resolveAuth({ sourceId, repository: { origin: repository['origin'], branch: repository['branch'] } });
      });
      const offFault = port.on('fault', fault => {
        offReady();
        offFault();
        rejectAuth(new Error(String(fault['message'] ?? 'overlay 宿主拒绝票据')));
      });
    }
  );
  port.post({ type: 'auth', ticket: binding.ticket });
  return authenticating.then(async identity => {
    const closed = Promise.withResolvers<void>();
    const offClosed = port.on('fault', () => closed.resolve());
    let sequence = 1;
    const call = async (method: 'snapshot' | 'pull', cursor?: string): Promise<HostBatch> => {
      const id = sequence++;
      const reply = await port.request(id, { type: 'call', id, method, ...(cursor ? { cursor } : {}) });
      return readBatch(reply['batch']);
    };
    const batchOf = (batch: HostBatch): WorkbenchRemoteBatch => ({
      cursor: batch.cursor,
      files: batch.files,
      removedPaths: batch.removedPaths,
      rejected: batch.rejected
    });
    return {
      closed: closed.promise,
      async snapshot(projectId, signal): Promise<WorkbenchRemoteSnapshot | null> {
        if (projectId !== binding.projectId) return null;
        const batch = await call('snapshot');
        if (signal.aborted) return null;
        return { ...identity, ...batchOf(batch) };
      },
      watch(projectId, cursor, deliver, signal): Promise<void> {
        if (projectId !== binding.projectId || signal.aborted) return Promise.resolve();
        return new Promise<void>((resolveWatch, rejectWatch) => {
          const id = sequence++;
          let offChange: () => void = () => undefined;
          let offFault: () => void = () => undefined;
          const abort = (): void => {
            cleanup();
            port.post({ type: 'unwatch', id });
            resolveWatch();
          };
          const cleanup = (): void => {
            offChange();
            offFault();
            signal.removeEventListener('abort', abort);
          };
          offChange = port.on('change', change => {
            if (change['id'] !== id) return;
            void Promise.resolve()
              .then(() => deliver(batchOf(readBatch(change['batch']))))
              .catch(rejectWatch);
          });
          offFault = port.on('fault', fault => {
            cleanup();
            rejectWatch(new Error(String(fault['message'] ?? 'overlay 连接中断')));
          });
          signal.addEventListener('abort', abort, { once: true });
          port.post({ type: 'watch', id, cursor });
        });
      },
      dispose() {
        offClosed();
        closed.resolve();
        port.post({ type: 'teardown' });
        port.close();
      }
    };
  });
}

function openHostPort(document: Document, hostPageUrl: string): Promise<OverlayHostPort> {
  const view = document.defaultView;
  if (!view) return Promise.reject(new Error('工作台文档没有窗口，无法加载 overlay 宿主页'));
  const frame = document.createElement('iframe');
  frame.name = `aiao-overlay-host-${crypto.randomUUID()}`;
  frame.title = '远程变更回显宿主';
  frame.setAttribute('aria-hidden', 'true');
  frame.tabIndex = -1;
  frame.style.cssText = 'position:absolute;width:0;height:0;border:0;visibility:hidden';
  frame.src = hostPageUrl;
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      view.removeEventListener('message', onMessage);
      frame.remove();
      reject(new Error('overlay 宿主页没有响应'));
    }, HOST_READY_TIMEOUT_MS);
    function onMessage(event: MessageEvent): void {
      const target = frame.contentWindow;
      if (!target || event.source !== target) return;
      const data = event.data as { type?: unknown } | null;
      if (!data || data.type !== OVERLAY_HOST_READY) return;
      clearTimeout(timer);
      view?.removeEventListener('message', onMessage);
      const channel = new MessageChannel();
      const port = channel.port1;
      const pending = new Map<number, { resolve(value: PortFrame): void; reject(cause: Error): void }>();
      const listeners = new Map<string, Set<(frame: PortFrame) => void>>();
      port.onmessage = ({ data: incoming }: MessageEvent) => {
        if (!isRecord(incoming)) return;
        if (incoming['type'] === 'result' || incoming['type'] === 'error') {
          const id = incoming['id'];
          if (typeof id !== 'number') return;
          const entry = pending.get(id);
          if (!entry) return;
          pending.delete(id);
          if (incoming['type'] === 'result') entry.resolve(incoming);
          else entry.reject(new Error(String(incoming['message'] ?? 'overlay 请求失败')));
          return;
        }
        for (const handler of listeners.get(String(incoming['type'])) ?? []) handler(incoming);
      };
      target.postMessage({ type: OVERLAY_HOST_CONNECT }, new URL(hostPageUrl).origin, [channel.port2]);
      resolve({
        post(frame, transfer = []) {
          port.postMessage(frame, transfer);
        },
        request(id, frame) {
          const outcome = new Promise<PortFrame>((resolveNext, rejectNext) => {
            pending.set(id, { resolve: resolveNext, reject: rejectNext });
          });
          port.postMessage(frame);
          return outcome;
        },
        on(type, handler) {
          const set = listeners.get(type) ?? new Set<(frame: PortFrame) => void>();
          set.add(handler);
          listeners.set(type, set);
          return () => {
            set.delete(handler);
            if (!set.size) listeners.delete(type);
          };
        },
        close() {
          port.close();
          frame.remove();
          for (const entry of pending.values()) entry.reject(new Error('overlay 宿主页已关闭'));
          pending.clear();
          listeners.clear();
        }
      });
    }
    view.addEventListener('message', onMessage);
    document.body.append(frame);
  });
}

/**
 * 真实 overlay 回显源：加载网关宿主页（iframe + MessagePort 握手），凭一次性票据认证。
 * 绑定来源与票据都来自桌面（Orbit 推送），这里只做形状与来源核对。
 */
export function openGatewayOverlaySource(
  document: Document,
  binding: GatewayOverlayBinding
): Promise<GatewayOverlaySource> {
  const view = document.defaultView;
  if (!view) return Promise.reject(new Error('工作台文档没有窗口，无法加载 overlay 宿主页'));
  return openHostPort(document, binding.hostPageUrl).then(port =>
    createGatewayOverlaySource(port, binding, view.location.origin).catch(error => {
      port.close();
      throw error;
    })
  );
}
