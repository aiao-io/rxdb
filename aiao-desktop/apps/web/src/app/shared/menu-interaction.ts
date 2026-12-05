import type { MenuCommand } from '../services/menu';

/** 子菜单大致宽度：只用来决定往右还是往左展开，不参与精确布局。 */
const FLYOUT_WIDTH = 200;

/** 悬停多久才展开子菜单（与 macOS 的悬停延迟一致）：指针路过子菜单项时不会一闪而过。 */
export const SUBMENU_HOVER_DELAY = 180;

/**
 * 悬停展开子菜单的时序闸：进入子菜单项延迟片刻才展开，延迟结束前离开就取消；
 * 取消（普通项悬停、宿主 pointerleave、销毁）都走 `cancel`。
 */
export class HoverOpen {
  private timer: ReturnType<typeof setTimeout> | null = null;
  private target: MenuCommand | null = null;

  constructor(
    private readonly open: (command: MenuCommand, row: HTMLElement) => void,
    private readonly delay = SUBMENU_HOVER_DELAY
  ) {}

  enter(command: MenuCommand, row: HTMLElement): void {
    this.cancel();
    this.target = command;
    this.timer = setTimeout(() => {
      this.timer = null;
      this.target = null;
      this.open(command, row);
    }, this.delay);
  }

  /** 指针在延迟结束前离开这一行：取消这次展开；已经在等别的行则不动。 */
  leave(command: MenuCommand): void {
    if (this.target === command) this.cancel();
  }

  cancel(): void {
    if (this.timer !== null) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    this.target = null;
  }
}

/**
 * 方向键、Home、End 在 `count` 个可用项里要去的下标；不是导航键时为 `null`。
 * 焦点不在任何项上（`at` 为 -1）时，向下去第一项，向上去最后一项。
 */
export function nextIndex(key: string, at: number, count: number): number | null {
  if (key === 'Home') return 0;
  if (key === 'End') return count - 1;
  if (key === 'ArrowDown') return (at + 1) % count;
  if (key === 'ArrowUp') return at < 0 ? count - 1 : (at - 1 + count) % count;
  return null;
}

/**
 * 子菜单相对菜单面板的位置：默认贴在被展开项的右侧；右边放不下时改为左对齐展开。
 * `top` 夹在视口里，避免靠近屏幕底部时展开到屏幕外。
 */
export function submenuPlacement(
  host: { readonly clientWidth: number; readonly top: number },
  row: {
    readonly offsetLeft: number;
    readonly offsetTop: number;
    readonly offsetWidth: number;
    readonly right: number;
  },
  height: number,
  viewport: { readonly width: number; readonly height: number }
): { readonly left: number | null; readonly right: number | null; readonly top: number } {
  const top = Math.max(0, Math.min(row.offsetTop - 5, viewport.height - host.top - height - 8));
  if (row.right + FLYOUT_WIDTH > viewport.width - 8)
    return { left: null, right: Math.max(4, host.clientWidth - row.offsetLeft - 4), top };
  return { left: row.offsetLeft + row.offsetWidth - 4, right: null, top };
}
