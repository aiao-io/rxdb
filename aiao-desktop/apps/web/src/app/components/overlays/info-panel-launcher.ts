import type { FsNode } from '../../services/file-system';
import { PopoverCloseReason, PopoverComponentLoader, PopoverService, RETURNS_FOCUS } from '../../services/popover';

/**
 * 面板组件按需加载（ADESK-US-132 AC15）：「显示简介」面板不进首屏静态闭包，第一次打开时才下载；
 * 加载失败由弹出层基础设施提示。
 */
const INFO_PANEL: PopoverComponentLoader = { load: () => import('./info-panel').then(module => module.InfoPanel) };

/**
 * 打开「显示简介」面板（ADESK-US-212）；没有给坐标时放在窗口中央偏上。
 * 键盘打开的（菜单栏 ⌘I、条目上按菜单键选 Get Info）焦点进入面板，关闭时回到打开前聚焦的元素。
 */
export function showInfoPanel(
  popover: PopoverService,
  node: FsNode,
  point?: Readonly<{ x: number; y: number }>,
  keyboard = false
): void {
  const anchor = keyboard && document.activeElement instanceof HTMLElement ? document.activeElement : null;
  popover.openComponent(
    INFO_PANEL,
    {
      x: point?.x ?? Math.max(8, Math.round(innerWidth / 2 - 170)),
      y: point?.y ?? Math.round(innerHeight / 2.6),
      origin: 'top left',
      ...(keyboard ?
        {
          focus: true,
          onClose: (reason: PopoverCloseReason) => {
            if (RETURNS_FOCUS.has(reason)) anchor?.focus();
          }
        }
      : {})
    },
    { node }
  );
}
