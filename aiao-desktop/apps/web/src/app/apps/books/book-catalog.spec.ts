import { describe, expect, it, vi } from 'vitest';

import { BOOKS, filterBooks, isChapterIndex, loadBook, readBookText } from './book-catalog';

describe('图书', () => {
  it('按书名或作者筛选，忽略大小写及直、弯引号的差异', () => {
    expect(filterBooks(BOOKS, "  ALICE'S   ADVENTURES  ").map(book => book.id)).toEqual(['alice']);
    expect(filterBooks(BOOKS, 'austen').map(book => book.id)).toEqual(['pride']);
    expect(filterBooks(BOOKS.slice(0, 1), 'austen')).toEqual([]);
    expect(filterBooks(BOOKS, '')).toEqual(BOOKS);
  });

  it('只接受非负整数作为保存的章节索引', () => {
    expect([0, 12, -1, 1.5, NaN, '2', null].map(isChapterIndex)).toEqual([
      true,
      true,
      false,
      false,
      false,
      false,
      false
    ]);
  });

  it('从应用自身的资源目录加载章节并传递取消信号', async () => {
    const chapters = [{ title: 'I', paragraphs: ['正文'] }];
    const fetch = vi.fn().mockResolvedValue(Response.json(chapters));
    vi.stubGlobal('fetch', fetch);
    const { signal } = new AbortController();
    await expect(loadBook('alice', signal)).resolves.toEqual(chapters);
    expect(fetch).toHaveBeenCalledWith('media/books/alice.json', { signal });
  });

  it.each([
    new Response(null, { status: 404 }),
    Response.json([]),
    Response.json([{ title: 'I', paragraphs: [null] }]),
    Response.json([{ title: 'I', paragraphs: [] }]),
    Response.json([{ paragraphs: ['正文'] }]),
    new Response('<!doctype html>')
  ])('拒绝缺失或无效的正文', async response => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response));
    await expect(loadBook('alice', new AbortController().signal)).rejects.toThrow();
  });

  it('以 UTF-8 读取本机文本，保留字面内容', async () => {
    const text = '读到这里\n<script>literal</script>';
    await expect(readBookText(new File([text], '阅读.MD'))).resolves.toBe(text);
  });

  it.each([
    [new File(['text'], 'book.epub'), 'books.format'],
    [new File([new Uint8Array(4 * 1024 * 1024)], 'large.txt'), 'books.textLimit'],
    [new File([Uint8Array.of(255)], 'bad.txt'), 'books.textFailed']
  ])('为不支持的本机文件报告具体错误', async (file, key) => {
    await expect(readBookText(file)).rejects.toMatchObject({ key });
  });
});
