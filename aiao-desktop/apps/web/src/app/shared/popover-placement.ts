import type { PopoverOptions } from '../services/popover';
import { clamp } from './format';

/** 定位只用到的锚点选项。 */
export type PopoverPlacementOptions = Pick<PopoverOptions, 'x' | 'y' | 'right' | 'above'>;

/**
 * 弹出层贴锚点定位：先隐藏测量，再按 x/y 放进视口。
 * `right` 让右边缘贴 x；`above`（侧栏底部这类贴底锚点）让底边贴在锚点上方 4px，像 macOS 菜单从下往上开。
 * 左右各留 6px、上下各留 4px 边距，放不下时向视口内夹紧。
 */
export function popoverPlacement(
  size: { readonly width: number; readonly height: number },
  options: PopoverPlacementOptions,
  viewport: { readonly width: number; readonly height: number }
): { readonly left: number; readonly top: number } {
  const left = clamp(options.right ? options.x - size.width : options.x, 6, viewport.width - size.width - 6);
  const y = options.above ? options.y - size.height - 4 : options.y;
  return { left, top: clamp(y, 4, viewport.height - size.height - 8) };
}
