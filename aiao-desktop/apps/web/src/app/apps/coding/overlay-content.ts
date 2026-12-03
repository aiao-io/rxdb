import type { OverlayRow } from './overlay-store';

/** 预览上限；与网关 `gateway/overlay-limits.mjs` 的 OVERLAY_MAX_BYTES 保持一致。 */
export const OVERLAY_PREVIEW_BYTES = 512 * 1024;
type Version = Pick<OverlayRow, 'path' | 'version' | 'size' | 'oid'>;
type Read = (offset: number, length: number) => Promise<Record<string, unknown>>;

/** 预览前核对每段的位置与版本，再对组装好的字节计算 Git blob oid。 */
export async function readOverlayContent(row: Version, read: Read): Promise<Uint8Array<ArrayBuffer>> {
  if (!row.oid || !Number.isSafeInteger(row.size) || row.size < 0 || row.size > OVERLAY_PREVIEW_BYTES)
    throw new Error('Invalid preview size');
  const header = new TextEncoder().encode(`blob ${row.size}\0`);
  const blob = new Uint8Array(header.length + row.size);
  blob.set(header);
  let offset = 0;
  do {
    const length = Math.min(65536, row.size - offset);
    const frame = await read(offset, Math.max(1, length));
    if (
      frame['kind'] !== 'overlay_content' ||
      frame['path'] !== row.path ||
      frame['version'] !== row.version ||
      frame['offset'] !== offset
    )
      throw new Error('Version changed');
    const data = frame['data'];
    if (typeof data !== 'string' || data.length !== 4 * Math.ceil(length / 3)) throw new Error('Invalid byte range');
    const binary = atob(data);
    if (binary.length !== length) throw new Error('Incomplete byte range');
    for (let i = 0; i < length; i++) blob[header.length + offset + i] = binary.charCodeAt(i);
    offset += length;
  } while (offset < row.size);
  const digest = await crypto.subtle.digest(row.oid.length === 40 ? 'SHA-1' : 'SHA-256', blob);
  const oid = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
  if (oid !== row.oid) throw new Error('Content hash mismatch');
  return blob.subarray(header.length);
}
