import { describe, expect, it } from 'vitest';

import {
  EventDate,
  HOUR_ROW,
  dateKey,
  miniMonth,
  minuteOf,
  monthCells,
  nowLineTop,
  pickStep,
  rovingDateKey,
  timeDragMinutes
} from './calendar-model';

describe('rovingDateKey：月历只有一格可 Tab 停靠', () => {
  const cells = monthCells(2026, 10);

  it('优先选中的格子，键与 pickStep 的结果同形', () => {
    expect(rovingDateKey(cells, pickStep([2026, 10, 14], 'ArrowRight').join('-'), 3)).toBe('2026-10-15');
  });

  it('选中的格子不在这个月（翻月之后）就用窗口显示的那一天', () => {
    expect(rovingDateKey(cells, '2026-9-5', 20)).toBe('2026-10-20');
  });

  it('那一天这个月没有（31 号翻到 11 月）就停在当月第一天；补位格从不停靠', () => {
    expect(rovingDateKey(cells, null, 31)).toBe('2026-10-1');
    expect(rovingDateKey(cells, dateKey(cells[0]!), 31)).toBe('2026-10-1');
  });

  it('迷你月历同样适用，月初前的空位不停靠', () => {
    const { cells: mini } = miniMonth(2026, 10, new Date(2026, 10, 15));
    expect(rovingDateKey(mini, null, 0)).toBe('2026-10-1');
    expect(rovingDateKey(mini, null, 9)).toBe('2026-10-9');
  });
});

describe('「现在」红线', () => {
  it('截到整分：同一分钟内的时刻相等，跨分钟才变', () => {
    expect(minuteOf(new Date(2026, 10, 24, 9, 5, 59, 999)).getTime()).toBe(new Date(2026, 10, 24, 9, 5).getTime());
  });

  it('按当前时刻定位：上午 9 点与下午 5 点半的位置不同', () => {
    expect(nowLineTop(new Date(2026, 10, 24, 9, 0))).toBe(9 * HOUR_ROW);
    expect(nowLineTop(new Date(2026, 10, 24, 17, 30))).toBe(17.5 * HOUR_ROW);
  });
});

describe('pickStep', () => {
  it('左右移动一天，跨月与跨年自动进位', () => {
    expect(pickStep([2026, 10, 30], 'ArrowRight')).toEqual([2026, 11, 1]);
    expect(pickStep([2026, 0, 1], 'ArrowLeft')).toEqual([2025, 11, 31]);
    expect(pickStep([2026, 10, 15], 'ArrowRight')).toEqual([2026, 10, 16]);
  });

  it('上下移动一周', () => {
    expect(pickStep([2026, 10, 15], 'ArrowUp')).toEqual([2026, 10, 8]);
    expect(pickStep([2026, 10, 28], 'ArrowDown')).toEqual([2026, 11, 5]);
  });

  it('与 monthCells 的格子日期同形，可以互相喂值', () => {
    const cell: EventDate = [2026, 10, 15];
    const stepped = pickStep(cell, 'ArrowDown');
    expect(monthCells(stepped[0], stepped[1]).some(c => !c.out && c.d === stepped[2])).toBe(true);
  });
});

describe('timeDragMinutes', () => {
  it('把纵向位移换算成 15 分钟一档', () => {
    expect(timeDragMinutes(0)).toBe(0);
    expect(timeDragMinutes(42)).toBe(60);
    expect(timeDragMinutes(-42)).toBe(-60);
    expect(timeDragMinutes(10)).toBe(15);
    expect(timeDragMinutes(-8)).toBe(-15);
  });
});

describe('miniMonth', () => {
  const now = new Date(2026, 10, 15);

  it('月初前的空位没有日期，当月每一天带着自己的年月日', () => {
    const { cells } = miniMonth(2026, 10, now);
    expect(cells.length).toBeGreaterThanOrEqual(28);
    expect(cells.filter(cell => cell.d === 0).length).toBe(new Date(2026, 10, 1).getDay());
    for (let d = 1; d <= 30; d++) {
      const cell = cells.find(item => item.d === d);
      expect(cell).toMatchObject({ y: 2026, m: 10, d, out: false });
    }
  });

  it('今天与空位标记保持原有语义', () => {
    const { cells } = miniMonth(2026, 10, now);
    expect(cells.find(cell => cell.d === 15)?.today).toBe(true);
    expect(cells.find(cell => cell.d === 1)?.today).toBe(false);
    expect(cells.filter(cell => cell.out).every(cell => cell.d === 0 && cell.text === '')).toBe(true);
  });
});
