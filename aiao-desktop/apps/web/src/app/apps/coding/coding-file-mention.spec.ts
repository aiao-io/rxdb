import { expect, it } from 'vitest';
import { fileMentionAt, matchingFileMentions, replaceFileMention } from './coding-file-mention';
import { CODING_PROMPT_LIMIT } from './coding-session';

it('识别光标处的路径，忽略邮箱与选区', () => {
  expect(fileMentionAt('修改 @src/app.ts 再运行', 9, 9)).toEqual({ start: 3, end: 14, query: 'src/a' });
  expect(fileMentionAt('test@example.com', 16, 16)).toBeNull();
  expect(fileMentionAt('修改 @src', 4, 7)).toBeNull();
  expect(fileMentionAt('下一行\n@', 5, 5)).toEqual({ start: 4, end: 5, query: '' });
});

it('按文件名优先匹配工作树路径', () => {
  expect(matchingFileMentions(['src/', 'assets/editor.md', 'docs/edit', 'test/a-edit.txt'], 'edit')).toEqual([
    'docs/edit',
    'assets/editor.md',
    'test/a-edit.txt'
  ]);
  expect(
    matchingFileMentions(
      Array.from({ length: 12 }, (_, i) => `${i}.ts`),
      ''
    )
  ).toHaveLength(8);
});

it('在光标处补全整个引用并保留前后正文与长度上限', () => {
  const draft = '修改 @src/app.ts 再运行';
  const mention = fileMentionAt(draft, 9, 9)!;
  expect(replaceFileMention(draft, mention, 'src/main.ts')).toEqual({ text: '修改 @src/main.ts 再运行', caret: 15 });
  expect(replaceFileMention('@ed', { start: 0, end: 3, query: 'ed' }, 'edit.txt')).toEqual({
    text: '@edit.txt ',
    caret: 10
  });
  expect(
    replaceFileMention(
      'x'.repeat(CODING_PROMPT_LIMIT - 2) + ' @',
      { start: CODING_PROMPT_LIMIT - 1, end: CODING_PROMPT_LIMIT, query: '' },
      'edit.txt'
    )
  ).toBeNull();
});
