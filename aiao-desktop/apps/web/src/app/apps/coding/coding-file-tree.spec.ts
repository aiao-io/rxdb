import { expect, it } from 'vitest';
import { indexWorktreeFiles, visibleWorktreeRows } from './coding-file-tree';

const paths = ['src/lib/guide.md', 'z.txt', 'docs/guide.md', 'src/main.ts', 'README.md'];

it('目录去重并排在文件前，展开时保留完整路径与深度', () => {
  const tree = indexWorktreeFiles(paths);
  const expanded = new Set(['src', 'src/lib']);
  const rows = visibleWorktreeRows(tree, expanded).map(({ path, name, depth, folder }) => [path, name, depth, folder]);
  expect(rows).toEqual([
    ['docs', 'docs', 0, true],
    ['src', 'src', 0, true],
    ['src/lib', 'lib', 1, true],
    ['src/lib/guide.md', 'guide.md', 2, false],
    ['src/main.ts', 'main.ts', 1, false],
    ['README.md', 'README.md', 0, false],
    ['z.txt', 'z.txt', 0, false]
  ]);
});

it('收起父目录时隐藏后代，同名文件分别留在自己的目录中', () => {
  const tree = indexWorktreeFiles(paths);
  expect(visibleWorktreeRows(tree, new Set(['docs', 'src/lib'])).map(row => row.path)).toEqual([
    'docs',
    'docs/guide.md',
    'src',
    'README.md',
    'z.txt'
  ]);
  expect(visibleWorktreeRows(indexWorktreeFiles([]), new Set())).toEqual([]);
});
