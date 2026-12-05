import type { FsNode } from '../../services/file-system';
import { PopoverCloseReason, PopoverComponentLoader, PopoverService, RETURNS_FOCUS } from '../../services/popover';

/** Quick Look 面板的固定宽度（CSS 像素），`showQuickLook` 据此在视口里居中；与 `quick-look.ts` 面板样式的宽度一致。 */
export const QUICK_LOOK_WIDTH = 720;

/** Quick Look 面板的固定高度（CSS 像素），`showQuickLook` 据此在视口里居中；与 `quick-look.ts` 面板样式的高度一致。 */
export const QUICK_LOOK_HEIGHT = 520;

/**
 * 浮层组件按需加载（ADESK-US-132 AC15）：Quick Look 连同 PDF 预览接线不进首屏静态闭包，
 * 第一次按空格预览时才下载；加载失败由弹出层基础设施提示。
 */
const QUICK_LOOK: PopoverComponentLoader = { load: () => import('./quick-look').then(module => module.QuickLook) };

/**
 * 打开 Quick Look 浮层：在视口中央预览 `node`（图片 / PDF / 文本 / 视频占位）。
 * `siblings` 是同一批预览的条目（例如 Finder 当前目录里的文件），方向键与工具条的上/下一项在它们之间循环切换；
 * Esc、点外面与空格关闭（前两者由弹出层基础设施处理），⌘+/⌘−/⌘0 缩放图片与 PDF。
 */
export function showQuickLook(popover: PopoverService, node: FsNode, siblings?: readonly FsNode[]): void {
  const anchor = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  popover.openComponent(
    QUICK_LOOK,
    {
      x: Math.max(8, Math.round((innerWidth - QUICK_LOOK_WIDTH) / 2)),
      y: Math.max(8, Math.round((innerHeight - QUICK_LOOK_HEIGHT) / 2)),
      origin: 'top left',
      focus: true,
      onClose: (reason: PopoverCloseReason) => {
        if (RETURNS_FOCUS.has(reason)) anchor?.focus();
      }
    },
    { node, siblings: siblings ?? [] }
  );
}
