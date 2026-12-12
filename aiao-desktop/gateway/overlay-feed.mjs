import { randomUUID } from 'node:crypto';

/** 每条连接只保存已确认和待确认的两份路径版本表，重连后从完整快照恢复。 */
export function overlayFeed(read) {
  let committed;
  let pending;
  async function pull(repository, cursor) {
    const { identity, rows } = await read();
    if (!identity || identity.origin !== repository?.origin || identity.branch !== repository?.branch) {
      pending = committed = undefined;
      return null;
    }
    const scope = JSON.stringify([identity.origin, identity.branch]);
    const baseline = committed?.scope === scope && cursor === committed.cursor ? committed.versions : null;
    const versions = new Map(rows.map(row => [row.path, { version: row.version, size: row.size ?? 0 }]));
    const changed = baseline ? rows.filter(row => baseline.get(row.path)?.version !== row.version) : rows;
    const removed = baseline ? [...baseline.keys()].filter(path => !versions.has(path)) : [];
    pending = { scope, cursor: randomUUID(), versions };
    return { identity, full: !baseline, cursor: pending.cursor, rows: changed, removed };
  }
  function ack(cursor) {
    if (committed && committed.cursor === cursor) return true;
    if (!pending || pending.cursor !== cursor) return false;
    committed = pending;
    pending = undefined;
    return true;
  }
  function offered(path, version) {
    return typeof version === 'string' && (pending ?? committed)?.versions.get(path)?.version === version;
  }
  function sizeOf(path, version) {
    const row = (pending ?? committed)?.versions.get(path);
    return row?.version === version ? row.size : null;
  }
  return { pull, ack, offered, sizeOf };
}
