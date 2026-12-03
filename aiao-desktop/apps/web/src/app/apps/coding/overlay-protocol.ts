import type { OverlayRow } from './overlay-store';

const record = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === 'object' && !Array.isArray(value);
const oid = (value: unknown): value is string =>
  typeof value === 'string' && /^(?:[a-f\d]{40}|[a-f\d]{64})$/u.test(value);
const pathName = (value: unknown): value is string =>
  typeof value === 'string' && value.split('/').every(part => /^[a-z\d][a-z\d_.-]{0,119}$/iu.test(part));
const uuid = (value: unknown): value is string =>
  typeof value === 'string' && /^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/u.test(value);

function metadata(value: unknown, baseCommit: string): OverlayRow {
  if (!record(value)) throw new Error('Invalid overlay row');
  const { path, change, version, capturedAt, size } = value;
  if (
    !pathName(path) ||
    !uuid(version) ||
    !Number.isSafeInteger(capturedAt) ||
    typeof capturedAt !== 'number' ||
    !Number.isSafeInteger(size) ||
    typeof size !== 'number' ||
    size < 0 ||
    value['baseCommit'] !== baseCommit
  )
    throw new Error('Invalid overlay metadata');
  if (change !== 'added' && change !== 'modified' && change !== 'deleted') throw new Error('Invalid change');
  const hash = value['oid'];
  if (change === 'deleted' && hash === null && size === 0)
    return { path, change, version, capturedAt, size, baseCommit, oid: null };
  if (change === 'deleted' || !oid(hash)) throw new Error('Invalid blob identifier');
  return { path, change, version, capturedAt, size, baseCommit, oid: hash };
}

export function overlayChanges(frame: Record<string, unknown>, expected: { origin: string; branch: string }) {
  const { identity, rows, removed, cursor, full } = frame;
  if (
    !record(identity) ||
    identity['origin'] !== expected.origin ||
    identity['branch'] !== expected.branch ||
    !oid(identity['baseCommit']) ||
    !Array.isArray(rows) ||
    !Array.isArray(removed) ||
    !removed.every(pathName) ||
    !uuid(cursor) ||
    typeof full !== 'boolean'
  )
    throw new Error('Invalid overlay snapshot');
  const baseCommit = identity['baseCommit'];
  const changes = rows.map((row: unknown) => metadata(row, baseCommit));
  const paths = [...changes.map(row => row.path), ...removed];
  if (new Set(paths).size !== paths.length || (full && removed.length)) throw new Error('Conflicting overlay paths');
  return { rows: changes, removed, cursor, full, baseCommit };
}
