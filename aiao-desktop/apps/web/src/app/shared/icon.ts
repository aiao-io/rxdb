import { Directive, computed, input } from '@angular/core';

/** 图标的 CSS 图片值：`g-` 是单色 SVG，其余是彩色 WebP（`public/icons/desktop`）。 */
export const desktopIconImage = (name: string): string => {
  const extension = name.startsWith('g-') ? 'svg' : 'webp';
  return `url("icons/desktop/${encodeURIComponent(name)}.${extension}")`;
};

/** 在 `<svg>` 上显示 `public/icons/desktop` 中的同名资源。`g-` 是单色 SVG，其余是彩色 WebP。 */
@Directive({
  selector: '[appIcon]',
  host: {
    'aria-hidden': 'true',
    '[attr.data-icon]': 'appIcon()',
    '[style.--desktop-icon-image]': 'image()'
  }
})
export class Icon {
  protected readonly image = computed(() => desktopIconImage(this.appIcon()));
  readonly appIcon = input.required<string>();
}
