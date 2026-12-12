import { CODING_PROMPT_LIMIT } from './coding-session';

export interface FileMention {
  readonly start: number;
  readonly end: number;
  readonly query: string;
}

export function fileMentionAt(draft: string, start: number, end: number): FileMention | null {
  if (start !== end) return null;
  const token = /(?:^|\s)@([a-z\d_./-]*)$/iu.exec(draft.slice(0, start));
  if (!token) return null;
  const suffix = /^[a-z\d_./-]*/iu.exec(draft.slice(end))?.[0] ?? '';
  return { start: start - token[1].length - 1, end: end + suffix.length, query: token[1].toLowerCase() };
}

export function matchingFileMentions(paths: readonly string[], query: string): readonly string[] {
  return paths
    .map(path => {
      const normalized = path.toLowerCase();
      const basename = normalized.slice(normalized.lastIndexOf('/') + 1);
      const rank =
        basename === query || normalized === query ? 0
        : basename.startsWith(query) ? 1
        : 2;
      return { path, rank, matches: normalized.includes(query) };
    })
    .filter(item => item.matches)
    .sort((a, b) => a.rank - b.rank)
    .slice(0, 8)
    .map(item => item.path);
}

export function replaceFileMention(draft: string, mention: FileMention, path: string) {
  const tail = draft.slice(mention.end);
  const separator = !tail || !/^\s/u.test(tail) ? ' ' : '';
  const prefix = `${draft.slice(0, mention.start)}@${path}${separator}`;
  const text = prefix + tail;
  return text.length <= CODING_PROMPT_LIMIT ? { text, caret: prefix.length } : null;
}
