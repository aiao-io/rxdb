import { describe, expect, it } from 'vitest';

import { SaltlineBridge, gameBridge } from './saltline-bridge';

/** 只带 location 与桥接的替身窗口：单测在 Node 下跑，没有真的 iframe。 */
const view = (href: string, saltlineDesktop?: SaltlineBridge): Window =>
  ({ location: { href }, saltlineDesktop }) as unknown as Window;

const bridge: SaltlineBridge = { setVisible: () => undefined, subscribe: () => () => undefined };

describe('读游戏文档的桥接', () => {
  it('初始的 about:blank 与拆掉的 iframe 不算一次加载', () => {
    expect(gameBridge(view('about:blank'))).toBeUndefined();
    expect(gameBridge(null)).toBeUndefined();
  });

  it('游戏文档定义了桥接就返回它', () => {
    expect(gameBridge(view('https://desktop.example/saltline.html', bridge))).toBe(bridge);
  });

  it('文档加载完却没有桥接（404、缺文件、脚本早期出错）算失败', () => {
    expect(gameBridge(view('https://desktop.example/saltline.html'))).toBeNull();
  });

  it('加载失败落到跨源的错误页，读文档抛 SecurityError，同样算失败', () => {
    const crossOrigin = {
      get location(): Location {
        throw new DOMException('Blocked a frame from accessing a cross-origin frame.', 'SecurityError');
      }
    } as unknown as Window;
    expect(gameBridge(crossOrigin)).toBeNull();
  });
});
