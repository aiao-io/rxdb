/** 一个标签：当前地址加自己的前进后退栈；`pinned` 标签固定在最左侧，只显示站点图标、没有关闭钮。 */
export interface SafariTab {
  readonly url: string;
  readonly history: readonly string[];
  readonly index: number;
  readonly pinned: boolean;
}

/** 每个标签一个新对象：模板按对象身份区分标签，共用同一个对象会撞键。 */
export const blankTab = (): SafariTab => ({ url: '', history: [''], index: 0, pinned: false });

/**
 * 把 `from` 处的标签挪到 `to` 处（在它之前插入）。固定标签只能在固定区里移动，
 * 普通标签不能越过固定区；`from === to` 或下标越界时原样返回。其余标签保持对象身份。
 */
export function moveTab(tabs: readonly SafariTab[], from: number, to: number): readonly SafariTab[] {
  if (from < 0 || from >= tabs.length || from === to) return tabs;
  const tab = tabs[from];
  const pinnedCount = tabs.reduce((count, item) => count + (item.pinned ? 1 : 0), 0);
  const lo = tab.pinned ? 0 : pinnedCount;
  const hi = tab.pinned ? pinnedCount : tabs.length;
  const clamped = Math.max(lo, Math.min(to, hi));
  const at = from < clamped ? clamped - 1 : clamped;
  if (from === at) return tabs;
  const rest = tabs.filter((_, index) => index !== from);
  return [...rest.slice(0, at), tab, ...rest.slice(at)];
}

/**
 * 关掉 `closed` 处的标签后，激活标签（原下标 `current`）的新下标；剩下 `remaining` 个标签。
 * 关在它左边：整体左移一位，仍是同一个标签；关的就是它：右边那个顶上来，它是最后一个时退到新的末尾；关在右边：不动。
 */
export function indexAfterClose(current: number, closed: number, remaining: number): number {
  const shifted = closed < current ? current - 1 : current;
  return Math.max(0, Math.min(shifted, remaining - 1));
}

/** 标签条的方向键（WAI-ARIA tabs）：←/→ 循环到相邻标签，Home/End 到两端；其他键返回 `null`。 */
export function tabKeyTarget(key: string, index: number, count: number): number | null {
  switch (key) {
    case 'ArrowLeft':
      return (index - 1 + count) % count;
    case 'ArrowRight':
      return (index + 1) % count;
    case 'Home':
      return 0;
    case 'End':
      return count - 1;
    default:
      return null;
  }
}

/**
 * 切换 `at` 处标签的固定状态：固定标签整体排到最前（组内保持原有顺序），其余标签保持对象身份；
 * 状态相同或下标越界时原样返回。
 */
export function setTabPinned(tabs: readonly SafariTab[], at: number, pinned: boolean): readonly SafariTab[] {
  if (at < 0 || at >= tabs.length || tabs[at].pinned === pinned) return tabs;
  const patched = tabs.map((tab, index) => (index === at ? { ...tab, pinned } : tab));
  return [...patched.filter(tab => tab.pinned), ...patched.filter(tab => !tab.pinned)];
}
