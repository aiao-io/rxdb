import { extensionOf } from '../../disk/disk-kinds';

export interface Book {
  readonly id: string;
  readonly title: string;
  readonly author: string;
  readonly edition: string;
}

export interface Chapter {
  readonly title: string;
  readonly paragraphs: readonly string[];
}

export type Reading =
  | { readonly kind: 'edition'; readonly book: Book; readonly chapters: readonly Chapter[]; readonly start: number }
  | { readonly kind: 'text'; readonly name: string; readonly text: string };

/** 与 `public/media/books` 里随桌面发布的封面和章节一一对应。 */
export const BOOKS: readonly Book[] = [
  {
    id: 'alice',
    title: 'Alice’s Adventures in Wonderland',
    author: 'Lewis Carroll',
    edition: 'lewis-carroll/alices-adventures-in-wonderland/john-tenniel'
  },
  {
    id: 'pride',
    title: 'Pride and Prejudice',
    author: 'Jane Austen',
    edition: 'jane-austen/pride-and-prejudice'
  },
  {
    id: 'sherlock',
    title: 'The Adventures of Sherlock Holmes',
    author: 'Arthur Conan Doyle',
    edition: 'arthur-conan-doyle/the-adventures-of-sherlock-holmes'
  },
  {
    id: 'eighty-days',
    title: 'Around the World in Eighty Days',
    author: 'Jules Verne',
    edition: 'jules-verne/around-the-world-in-eighty-days/george-makepeace-towle'
  },
  {
    id: 'secret-garden',
    title: 'The Secret Garden',
    author: 'Frances Hodgson Burnett',
    edition: 'frances-hodgson-burnett/the-secret-garden'
  },
  {
    id: 'gatsby',
    title: 'The Great Gatsby',
    author: 'F. Scott Fitzgerald',
    edition: 'f-scott-fitzgerald/the-great-gatsby'
  }
];

const normalize = (text: string): string => text.toLowerCase().replaceAll('’', "'").trim().replace(/\s+/g, ' ');

export function filterBooks(books: readonly Book[], query: string): readonly Book[] {
  const search = normalize(query);
  return books.filter(book => normalize(`${book.title} ${book.author}`).includes(search));
}

export function isChapterIndex(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0;
}

function isChapter(value: unknown): value is Chapter {
  if (typeof value !== 'object' || value === null) return false;
  if (!('title' in value) || typeof value.title !== 'string' || !value.title) return false;
  if (!('paragraphs' in value) || !Array.isArray(value.paragraphs) || !value.paragraphs.length) return false;
  return value.paragraphs.every((paragraph: unknown) => typeof paragraph === 'string' && paragraph.length > 0);
}

export async function loadBook(id: string, signal: AbortSignal): Promise<readonly Chapter[]> {
  const response = await fetch(`media/books/${id}.json`, { signal });
  if (!response.ok) throw new Error(`Could not load edition ${id} (${response.status})`);
  const chapters: unknown = await response.json();
  if (!Array.isArray(chapters) || !chapters.length || !chapters.every(isChapter)) {
    throw new Error(`Invalid chapters in edition ${id}`);
  }
  return chapters;
}

export class BookTextError extends Error {
  constructor(readonly key: 'books.format' | 'books.textLimit' | 'books.textFailed') {
    super(key);
  }
}

export async function readBookText(file: File): Promise<string> {
  if (!['txt', 'md'].includes(extensionOf(file.name))) throw new BookTextError('books.format');
  if (file.size >= 4 * 1024 * 1024) throw new BookTextError('books.textLimit');
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(await file.arrayBuffer());
  } catch {
    throw new BookTextError('books.textFailed');
  }
}
