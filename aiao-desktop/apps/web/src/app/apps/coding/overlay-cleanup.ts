import type { GitFile } from '../../services/git/git-protocol';
import type { OverlayRow } from './overlay-store';

type Candidate = Pick<OverlayRow, 'path' | 'version' | 'change' | 'oid'> & { remoteMissing: boolean };

/** 删除行须有本地、远程提交映射。普通文件逐字节核对已提交的 Git blob。 */
export async function committedOverlayVersions<T extends Candidate>(
  rows: readonly T[],
  head: { files: readonly GitFile[]; upstream: string | null; deletedPaths?: readonly string[] },
  remoteHead: string
): Promise<T[]> {
  const files = new Map(head.files.map(file => [file.path, file.bytes]));
  const resolved: T[] = [];
  for (const row of rows) {
    const bytes = files.get(row.path);
    if (row.change === 'deleted') {
      const confirmed = row.remoteMissing ? head.upstream === remoteHead : head.deletedPaths?.includes(row.path);
      if (!bytes && confirmed) resolved.push(row);
      continue;
    }
    if (!bytes || !row.oid) continue;
    const header = new TextEncoder().encode(`blob ${bytes.length}\0`);
    const data = new Uint8Array(header.length + bytes.length);
    data.set(header);
    data.set(bytes, header.length);
    const digest = await crypto.subtle.digest(row.oid.length === 40 ? 'SHA-1' : 'SHA-256', data);
    const actual = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
    if (row.oid === actual) resolved.push(row);
  }
  return resolved;
}
