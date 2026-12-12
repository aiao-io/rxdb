import type { GatewayOverlayBinding, GatewayOverlaySource } from './gateway-overlay-source.js';

const sameTarget = (left: GatewayOverlayBinding, right: GatewayOverlayBinding): boolean =>
  left.projectId === right.projectId &&
  left.hostPageUrl === right.hostPageUrl &&
  left.ticketOrigin === right.ticketOrigin;

/** 一次性票据的有效期只限制握手，不限制已经由网关租约认证的回显连接。 */
export function createGatewayOverlayLease(
  connect: (binding: GatewayOverlayBinding) => Promise<GatewayOverlaySource>,
  setSource: (source: GatewayOverlaySource | undefined) => void
) {
  let pending: GatewayOverlayBinding | undefined;
  let installed: { binding: GatewayOverlayBinding; source: GatewayOverlaySource } | undefined;
  let attempted: string | undefined;
  let opening = false;
  let disposed = false;

  function clear(): void {
    if (!installed) return;
    const { source } = installed;
    installed = undefined;
    setSource(undefined);
    source.dispose();
  }

  async function reconcile(): Promise<void> {
    const binding = pending;
    if (!binding || disposed || opening || attempted === binding.ticket) return;
    if (installed && sameTarget(installed.binding, binding)) return;
    opening = true;
    attempted = binding.ticket;
    clear();
    try {
      const source = await connect(binding).catch(() => undefined);
      if (!source) return;
      if (disposed || !pending || !sameTarget(binding, pending)) return source.dispose();
      installed = { binding, source };
      setSource(source);
      void source.closed.then(() => {
        if (installed?.source !== source) return;
        clear();
        void reconcile();
      });
    } finally {
      opening = false;
      if (pending?.ticket !== binding.ticket) void reconcile();
    }
  }

  return {
    bind(binding: GatewayOverlayBinding): void {
      pending = binding;
      void reconcile();
    },
    dispose(): void {
      disposed = true;
      pending = undefined;
      clear();
    }
  };
}
