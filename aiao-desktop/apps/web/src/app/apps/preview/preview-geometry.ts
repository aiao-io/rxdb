export interface PreviewSize {
  readonly width: number;
  readonly height: number;
}

/** 取宽高都能放进视口的最大比例。 */
export function fitPreviewScale(size: PreviewSize, viewport: PreviewSize, limit: number): number {
  return Math.min(viewport.width / size.width, viewport.height / size.height, limit);
}

/** 获取按 90 度步进旋转后的占位尺寸。 */
export function rotatePreviewSize(size: PreviewSize, degrees: number): PreviewSize {
  return degrees % 180 === 0 ? size : { width: size.height, height: size.width };
}
