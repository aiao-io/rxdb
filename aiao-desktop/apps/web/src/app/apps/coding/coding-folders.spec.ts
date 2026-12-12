import { expect, test } from 'vitest';
import { folderName, folderRecents, groupFolders } from './coding-folders';

const alpha = { id: 'a'.repeat(64), name: 'alpha' };
const beta = { id: 'b'.repeat(64), name: 'team/beta' };

test('只列出网关仍授权的文件夹，最近使用顺序不重复', () => {
  const groups = groupFolders([alpha, beta], ['c'.repeat(64), beta.id, beta.id]);
  expect(groups.recent).toEqual([beta]);
  expect(groups.other).toEqual([alpha]);
});

test('文件夹偏好最多保留五个有效 ID，重选会移到首位', () => {
  const ids = ['a', 'b', 'c', 'd', 'e', 'f'].map(letter => letter.repeat(64));
  expect(folderRecents(['untrusted path', ...ids])).toEqual(ids.slice(0, 5));
  expect(folderRecents(ids, ids[3])).toEqual([ids[3], ids[0], ids[1], ids[2], ids[4]]);
  expect(folderRecents({ ids })).toEqual([]);
});

test('单项目工作目录在 Unix 和 Windows 上都显示文件夹名', () => {
  expect(folderName('/work/project/')).toBe('project');
  expect(folderName('C:\\work\\project')).toBe('project');
  expect(folderName('/')).toBe('/');
});
