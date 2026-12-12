import type { AppResourceState } from '../../services/desktop-window';

/** 游戏文档定义在 `window.saltlineDesktop` 上的生命周期桥接（`public/saltline.html` 开头的内联脚本）。 */
export interface SaltlineBridge {
  setVisible(visible: boolean): void;
  subscribe(listener: (state: AppResourceState, error: string | null) => void): () => void;
}

/**
 * 读 iframe 里游戏文档的桥接，判断这次 `load` 算什么：
 *
 * - `undefined`：还是插入时的初始 `about:blank`（或 iframe 已经拆掉），真正的文档还没来，不算数；
 * - `null`：文档加载完了却没有桥接，游戏起不来。入口 404、部署缺文件、脚本在定义桥接前出错；
 *   网络失败落到浏览器的错误页时文档是跨源的，读它会抛 `SecurityError`，同样算这一种；
 * - 否则就是桥接本身。
 */
export function gameBridge(view: Window | null): SaltlineBridge | null | undefined {
  try {
    if (!view || view.location.href === 'about:blank') return undefined;
    return (view as Window & { saltlineDesktop?: SaltlineBridge }).saltlineDesktop ?? null;
  } catch {
    return null;
  }
}
