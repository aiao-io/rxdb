import { describe, expect, it } from 'vitest';

import { fitPreviewScale, rotatePreviewSize } from './preview-geometry';

describe('Preview geometry', () => {
  it('fits a portrait page by height and a landscape page by width', () => {
    const viewport = { width: 600, height: 500 };
    expect(fitPreviewScale({ width: 600, height: 800 }, viewport, 2.5)).toBe(0.625);
    expect(fitPreviewScale({ width: 1000, height: 400 }, viewport, 2.5)).toBe(0.6);
  });

  it('fits small images without enlarging them', () => {
    expect(fitPreviewScale({ width: 200, height: 100 }, { width: 800, height: 600 }, 1)).toBe(1);
  });

  it('limits enlargement on a small PDF page', () => {
    expect(fitPreviewScale({ width: 100, height: 100 }, { width: 800, height: 600 }, 2.5)).toBe(2.5);
  });

  it('swaps the layout dimensions for either quarter turn', () => {
    const size = { width: 800, height: 600 };
    expect(rotatePreviewSize(size, 90)).toEqual({ width: 600, height: 800 });
    expect(rotatePreviewSize(size, 270)).toEqual({ width: 600, height: 800 });
    expect(rotatePreviewSize(size, 180)).toEqual(size);
  });
});
