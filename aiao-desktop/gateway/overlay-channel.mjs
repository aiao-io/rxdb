import { overlayFeed } from './overlay-feed.mjs';
import { OVERLAY_MAX_BYTES } from './overlay-limits.mjs';

/** 配对连接内按 origin 与分支取元数据，只接受已提供版本的字节区间请求。 */
export function overlayChannel(capture, send) {
  const feed = capture && overlayFeed(capture.snapshot);
  const fail = error => send({ kind: 'overlay_error', error });
  let reading = false;
  return async frame => {
    if (!feed) return fail('disabled');
    if (reading) return fail('busy');
    reading = true;
    try {
      if (frame.kind === 'overlay_ack') return send({ kind: 'overlay_ack', accepted: feed.ack(frame.cursor) });
      if (frame.kind === 'overlay_pull') {
        const changes = await feed.pull(frame.repository, frame.cursor);
        return changes ? send({ kind: 'overlay_changes', ...changes }) : fail('repository_mismatch');
      }
      const { path, version, offset, length } = frame;
      if (!feed.offered(path, version)) return fail('stale_version');
      const size = feed.sizeOf(path, version);
      if (size === null || size > OVERLAY_MAX_BYTES) return fail(size === null ? 'stale_version' : 'too_large');
      const bytes = await capture.content(path, version, offset, length);
      return bytes ?
          send({ kind: 'overlay_content', path, version, offset: offset ?? 0, data: bytes.toString('base64') })
        : fail('stale_version');
    } catch {
      return fail('unavailable');
    } finally {
      reading = false;
    }
  };
}
