import { randomBytes } from 'node:crypto';

/** 宿主票据的短期有效期；只够工作台在换发后立刻完成一次宿主页接入。 */
export const HOST_TICKET_TTL_MS = 60_000;

const originOf = value => {
  if (typeof value !== 'string') return null;
  try {
    const url = new URL(value);
    if (!['https:', 'http:'].includes(url.protocol) || url.origin !== value) return null;
    return value;
  } catch {
    return null;
  }
};

/**
 * 一次性宿主票据：桌面经编码窗口换发、宿主页用后即焚，配对租约终止即全部作废。
 * 票据只承载工作台来源，不承载仓库或路径，内容一律走连接会话协商。
 */
export function createHostTickets(now = Date.now) {
  const tickets = new Map();
  const sweep = () => {
    const expired = now();
    for (const [token, ticket] of tickets)
      if (ticket.expiresAt <= expired || ticket.lease.aborted) tickets.delete(token);
  };
  return {
    mint(lease, origin, context) {
      const allowed = originOf(origin);
      if (!allowed || lease.aborted) return null;
      sweep();
      const token = randomBytes(32).toString('base64url');
      const record = { origin: allowed, expiresAt: now() + HOST_TICKET_TTL_MS, lease, context };
      tickets.set(token, record);
      return { token, expiresAt: record.expiresAt };
    },
    consume(token) {
      sweep();
      const ticket = tickets.get(token);
      tickets.delete(token);
      return ticket ?
          { origin: ticket.origin, lease: ticket.lease, ...(ticket.context && { context: ticket.context }) }
        : null;
    },
    /** 网关关闭或配对撤销时清空，宿主页旧连接随租约一起失效。 */
    clear() {
      tickets.clear();
    }
  };
}
