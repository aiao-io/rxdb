import { Directive, computed, input } from '@angular/core';

/** 图标文件名，单色图标和文件夹图标使用 SVG。 */
export const desktopIconFilename = (name: string): string => {
  const extension = name.startsWith('g-') || name === 'f-folder' ? 'svg' : 'webp';
  return `${name}.${extension}`;
};

/** 图标的 CSS 图片值。 */
export const desktopIconImage = (name: string): string =>
  `url("icons/desktop/${encodeURIComponent(desktopIconFilename(name))}")`;

/** 在 `<svg>` 上显示 `public/icons/desktop` 中的同名资源。 */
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
