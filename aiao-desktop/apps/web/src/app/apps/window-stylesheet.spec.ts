// @vitest-environment happy-dom
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { windowStylesheet } from './window-stylesheet';

const head = document.createElement('head');
const links = () => head.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]');

beforeEach(() => {
  vi.spyOn(document, 'baseURI', 'get').mockReturnValue('https://desktop.example.test/');
  vi.spyOn(document.head, 'prepend').mockImplementation((...nodes) => head.prepend(...nodes));
});

afterEach(() => {
  head.replaceChildren();
  vi.restoreAllMocks();
});

it('复用加载中的请求和已加载的样式', async () => {
  const load = windowStylesheet('terminal.css');
  const first = load();
  expect(load()).toBe(first);
  expect(links()).toHaveLength(1);
  const [link] = links();
  expect(link.href).toBe(new URL('terminal.css', document.baseURI).href);
  link.dispatchEvent(new Event('load'));
  await first;
  expect(load()).toBe(first);
  expect(links()).toHaveLength(1);
});

it('移除失败的样式链接，下次打开时重新加载', async () => {
  const load = windowStylesheet('terminal.css');
  const failed = load();
  const [original] = links();
  original.dispatchEvent(new Event('error'));
  await expect(failed).rejects.toThrow('Could not load terminal.css');
  expect(links()).toHaveLength(0);

  const retry = load();
  expect(retry).not.toBe(failed);
  expect(links()).toHaveLength(1);
  const [replacement] = links();
  expect(replacement).not.toBe(original);
  replacement.dispatchEvent(new Event('load'));
  await expect(retry).resolves.toBeUndefined();
});
