import { describe, expect, it } from 'vitest';

import { popoverPlacement } from './popover-placement';

const size = { width: 240, height: 300 };
const viewport = { width: 1440, height: 900 };

describe('popoverPlacement 弹出层贴锚点定位', () => {
  it('默认把左上角放在 x/y，再夹进视口', () => {
    expect(popoverPlacement(size, { x: 100, y: 200 }, viewport)).toEqual({ left: 100, top: 200 });
    expect(popoverPlacement(size, { x: 1300, y: 200 }, viewport)).toEqual({ left: 1194, top: 200 });
    expect(popoverPlacement(size, { x: 100, y: 700 }, viewport)).toEqual({ left: 100, top: 592 });
  });

  it('right 对齐时右边缘放在 x', () => {
    expect(popoverPlacement(size, { x: 500, y: 100, right: true }, viewport)).toEqual({ left: 260, top: 100 });
  });

  it('above 时底边贴在锚点上方 4px，再夹进视口', () => {
    expect(popoverPlacement(size, { x: 100, y: 800, above: true }, viewport)).toEqual({ left: 100, top: 496 });
    expect(popoverPlacement(size, { x: 100, y: 200, above: true }, viewport)).toEqual({ left: 100, top: 4 });
  });

  it('right 与 above 可以同时用', () => {
    expect(popoverPlacement(size, { x: 500, y: 800, right: true, above: true }, viewport)).toEqual({
      left: 260,
      top: 496
    });
  });
});
