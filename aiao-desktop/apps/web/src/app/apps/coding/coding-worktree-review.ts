export interface WorktreeChange {
  readonly path: string;
  readonly kind: 'added' | 'modified' | 'deleted';
}

export interface WorktreeChanges {
  readonly head: string;
  readonly files: readonly WorktreeChange[];
  readonly hasMore: boolean;
}

export interface WorktreeDiff {
  readonly previous: string | null;
  readonly current: string | null;
}

export interface WorktreeFiles {
  readonly head: string;
  readonly paths: readonly string[];
  readonly hasMore: boolean;
}

export type WorktreeReviewKind = 'worktree_changes' | 'worktree_change' | 'worktree_files' | 'worktree_file';

export function isWorktreeReviewKind(kind: unknown): kind is WorktreeReviewKind {
  return (
    kind === 'worktree_changes' || kind === 'worktree_change' || kind === 'worktree_files' || kind === 'worktree_file'
  );
}

function record(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

function isHead(head: unknown): head is string {
  return typeof head === 'string' && /^(?:[a-f\d]{40}|[a-f\d]{64})$/u.test(head);
}

function isChange(value: unknown): value is WorktreeChange {
  return (
    record(value) &&
    typeof value['path'] === 'string' &&
    value['path'].length > 0 &&
    value['path'].length <= 240 &&
    (value['kind'] === 'added' || value['kind'] === 'modified' || value['kind'] === 'deleted')
  );
}

export function readWorktreeChanges(value: unknown): WorktreeChanges {
  if (record(value)) {
    const { head, files, hasMore } = value;
    if (
      isHead(head) &&
      Array.isArray(files) &&
      files.length <= 100 &&
      files.every(isChange) &&
      new Set(files.map(file => file.path)).size === files.length &&
      typeof hasMore === 'boolean'
    ) {
      return { head, files, hasMore };
    }
  }
  throw new Error('Invalid worktree changes');
}

export function readWorktreeFiles(value: unknown): WorktreeFiles {
  if (record(value)) {
    const { head, paths, hasMore } = value;
    if (
      isHead(head) &&
      Array.isArray(paths) &&
      paths.length <= 1999 &&
      paths.every(
        (path: unknown): path is string => typeof path === 'string' && path.length > 0 && path.length <= 240
      ) &&
      new Set(paths).size === paths.length &&
      typeof hasMore === 'boolean'
    )
      return { head, paths, hasMore };
  }
  throw new Error('Invalid worktree files');
}

export function readWorktreeFile(value: unknown): string {
  const content = record(value) ? value['content'] : undefined;
  if (typeof content === 'string' && content.length <= 8192) return content;
  throw new Error('Invalid worktree file');
}

function isDiffText(text: unknown): text is string | null {
  return text === null || (typeof text === 'string' && text.length <= 8192);
}

export function readWorktreeDiff(value: unknown): WorktreeDiff {
  if (record(value)) {
    const { previous, current } = value;
    if (isDiffText(previous) && isDiffText(current) && (previous !== null || current !== null)) {
      return { previous, current };
    }
  }
  throw new Error('Invalid worktree diff');
}
