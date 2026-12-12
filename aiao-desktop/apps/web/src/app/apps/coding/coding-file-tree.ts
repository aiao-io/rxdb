interface FileEntry {
  readonly path: string;
  readonly name: string;
  readonly folder: boolean;
}

export interface FileTreeRow extends FileEntry {
  readonly depth: number;
}

type FileTree = ReadonlyMap<string, readonly FileEntry[]>;

export function indexWorktreeFiles(paths: readonly string[]): FileTree {
  const root: FileEntry[] = [];
  const directories = new Map<string, FileEntry[]>([['', root]]);
  for (const path of paths) {
    const parts = path.split('/');
    const name = parts.pop() ?? path;
    let parent = '';
    let children = root;
    for (const folder of parts) {
      const key = parent + folder;
      let entries = directories.get(key);
      if (!entries) {
        entries = [];
        directories.set(key, entries);
        children.push({ path: key, name: folder, folder: true });
      }
      children = entries;
      parent = `${key}/`;
    }
    children.push({ path, name, folder: false });
  }
  for (const entries of directories.values()) {
    entries.sort((a, b) => Number(b.folder) - Number(a.folder) || a.name.localeCompare(b.name));
  }
  return directories;
}

export function visibleWorktreeRows(
  tree: FileTree,
  expanded: ReadonlySet<string>,
  parent = '',
  depth = 0
): readonly FileTreeRow[] {
  return (tree.get(parent) ?? []).flatMap(entry => {
    const row = { ...entry, depth };
    return entry.folder && expanded.has(entry.path) ?
        [row, ...visibleWorktreeRows(tree, expanded, entry.path, depth + 1)]
      : [row];
  });
}
