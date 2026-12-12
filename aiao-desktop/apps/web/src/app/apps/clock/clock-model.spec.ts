import { describe, expect, it, vi } from 'vitest';

import {
  Alarm,
  WORLD_CLOCK_DIRECTORY,
  dueAlarms,
  formatAlarmTime,
  formatClockOffset,
  formatDuration,
  formatElapsed,
  isAlarmList,
  nextWorldClockPosition,
  parseAlarmTime,
  parseDurationSeconds,
  removeAlarm,
  stopwatchElapsed,
  stopwatchLap,
  timerRemaining,
  upsertAlarm,
  worldClockDetails
} from './clock-model';

describe('WORLD_CLOCK_DIRECTORY / nextWorldClockPosition', () => {
  it('目录里没有重复城市，时差是有限数字', () => {
    const names = WORLD_CLOCK_DIRECTORY.map(entry => entry.city);
    expect(new Set(names).size).toBe(names.length);
    for (const entry of WORLD_CLOCK_DIRECTORY) expect(Number.isFinite(entry.offsetHours)).toBe(true);
  });

  it('以日期和当地夏令时计算相对设备的时差', () => {
    const winter = new Date('2026-01-15T23:30:00Z');
    const summer = new Date('2026-07-15T23:30:00Z');
    const utc = worldClockDetails(winter, 'Etc/UTC', 0);
    const london = worldClockDetails(summer, 'Europe/London', 0);
    expect(worldClockDetails(winter, 'Europe/London', -4.5)).toEqual(utc);
    expect(london.dayNumber).toBe(utc.dayNumber + 182);
    expect(london.hour).toBe(0);
    expect(london.minute).toBe(30);
    expect(london.offsetMinutes).toBe(60 + summer.getTimezoneOffset());
    expect(worldClockDetails(winter, 'Asia/Kolkata', 0).offsetMinutes).toBe(330 + winter.getTimezoneOffset());
    expect(formatClockOffset(-210)).toBe('−3:30');
    expect(formatClockOffset(345)).toBe('+5:45');
    expect(formatClockOffset(0)).toBe('+0:00');
  });

  it('保留旧数据中未登记城市的相对时差', () => {
    const time = new Date(2026, 0, 15, 23, 15);
    const city = worldClockDetails(time, undefined, 2.5);
    expect(city).toMatchObject({ hour: 1, minute: 45, offsetMinutes: 150 });
    expect(city.dayNumber).toBe(worldClockDetails(time, undefined, 0).dayNumber + 1);
  });

  it('新城市排到末尾，空列表从 0 开始', () => {
    expect(nextWorldClockPosition([0, 1, 2])).toBe(3);
    expect(nextWorldClockPosition([])).toBe(0);
  });
});

describe('parseAlarmTime', () => {
  it('HH:MM 与 H:MM 都解析', () => {
    expect(parseAlarmTime('7:05')).toEqual({ hour: 7, minute: 5 });
    expect(parseAlarmTime('23:59')).toEqual({ hour: 23, minute: 59 });
  });

  it('越界与格式不符返回 null', () => {
    expect(parseAlarmTime('24:00')).toBeNull();
    expect(parseAlarmTime('12:60')).toBeNull();
    expect(parseAlarmTime('7')).toBeNull();
    expect(parseAlarmTime('7:05 PM')).toBeNull();
  });
});

describe('dueAlarms', () => {
  const alarm: Alarm = { id: 'a', hour: 7, minute: 30, enabled: true };
  const at = (day: number, hour: number, minute: number, second = 0) => new Date(2026, 10, day, hour, minute, second);

  it('上次检查（不含）到这次（含）之间到点的启用闹钟才响', () => {
    expect(dueAlarms([alarm], at(24, 7, 29, 59), at(24, 7, 30, 0))).toEqual([alarm]);
    expect(dueAlarms([alarm], at(24, 7, 30, 0), at(24, 7, 30, 1))).toEqual([]);
    expect(dueAlarms([alarm], at(24, 7, 30, 1), at(24, 7, 31, 0))).toEqual([]);
  });

  it('停用或还没到点不响', () => {
    expect(dueAlarms([{ ...alarm, enabled: false }], at(24, 7, 29, 59), at(24, 7, 30, 0))).toEqual([]);
    expect(dueAlarms([alarm], at(24, 7, 28, 0), at(24, 7, 29, 59))).toEqual([]);
  });

  it('后台节流或休眠跨过了响铃那一分钟：醒来后补响，且只响一次', () => {
    expect(dueAlarms([alarm], at(24, 7, 29, 10), at(24, 7, 31, 20))).toEqual([alarm]);
    expect(dueAlarms([alarm], at(23, 23, 0, 0), at(24, 8, 0, 0))).toEqual([alarm]);
    expect(dueAlarms([alarm], at(21, 23, 0, 0), at(24, 8, 0, 0))).toEqual([alarm]);
  });

  it('跨午夜的窗口按日期算：23:59 → 00:01 之间的 00:00 闹钟会响', () => {
    const midnight: Alarm = { id: 'm', hour: 0, minute: 0, enabled: true };
    expect(dueAlarms([midnight], at(23, 23, 59, 30), at(24, 0, 0, 30))).toEqual([midnight]);
    expect(dueAlarms([midnight], at(24, 0, 0, 30), at(24, 0, 1, 0))).toEqual([]);
  });

  it('一个窗口里多座闹钟各响各的', () => {
    const later: Alarm = { id: 'b', hour: 7, minute: 45, enabled: true };
    expect(dueAlarms([alarm, later], at(24, 7, 0, 0), at(24, 8, 0, 0))).toEqual([alarm, later]);
  });
});

describe('formatAlarmTime', () => {
  it('按 UTC 构造时刻再交给格式化函数，结果不受设备时区影响', () => {
    const format = vi.fn((date: Date, options: Intl.DateTimeFormatOptions) =>
      new Intl.DateTimeFormat('en-US', options).format(date)
    );
    expect(formatAlarmTime({ id: 'a', hour: 7, minute: 5, enabled: true }, format)).toBe('7:05 AM');
    expect(format.mock.calls[0]?.[1]).toMatchObject({ timeZone: 'UTC' });
  });
});

describe('upsertAlarm / removeAlarm / isAlarmList', () => {
  const alarms: Alarm[] = [
    { id: 'a', hour: 7, minute: 30, enabled: true },
    { id: 'b', hour: 8, minute: 0, enabled: false }
  ];

  it('同 id 替换，新 id 追加', () => {
    expect(upsertAlarm(alarms, { id: 'a', hour: 7, minute: 45, enabled: true })).toEqual([
      { id: 'a', hour: 7, minute: 45, enabled: true },
      { id: 'b', hour: 8, minute: 0, enabled: false }
    ]);
    expect(upsertAlarm(alarms, { id: 'c', hour: 9, minute: 0, enabled: true }).map(alarm => alarm.id)).toEqual([
      'a',
      'b',
      'c'
    ]);
  });

  it('移除一座闹钟，偏好校验逐项通过', () => {
    expect(removeAlarm(alarms, 'a').map(alarm => alarm.id)).toEqual(['b']);
    expect(isAlarmList(alarms)).toBe(true);
    expect(isAlarmList([{ ...alarms[0], label: 'Morning' }])).toBe(true);
    expect(isAlarmList([{ ...alarms[0], label: 12 }])).toBe(false);
    expect(isAlarmList([{ id: 'x', hour: 99, minute: 0, enabled: true }])).toBe(false);
    expect(isAlarmList('no')).toBe(false);
  });
});

describe('stopwatchElapsed / formatElapsed', () => {
  it('运行中累计这段耗时，停止时只有累计值', () => {
    expect(stopwatchElapsed(1000, 500, 4000)).toBe(3500);
    expect(stopwatchElapsed(null, 500, 4000)).toBe(500);
  });

  it('显示到百分之一秒', () => {
    expect(formatElapsed(65_419)).toBe('01:05.41');
    expect(formatElapsed(0)).toBe('00:00.00');
  });

  it('第一圈从零算起，后续圈从上一圈的总耗时算起', () => {
    const first = stopwatchLap([], 1230);
    const second = stopwatchLap([first], 3140);
    expect(first).toEqual({ number: 1, split: 1230, total: 1230 });
    expect(second).toEqual({ number: 2, split: 1910, total: 3140 });
  });
});

describe('timerRemaining / parseDurationSeconds / formatDuration', () => {
  it('剩余时间不回负，没在计时是 0', () => {
    expect(timerRemaining(5000, 4000)).toBe(1000);
    expect(timerRemaining(5000, 9000)).toBe(0);
    expect(timerRemaining(null, 4000)).toBe(0);
  });

  it('分钟（:秒）写法转成秒，非法或 0 为 null', () => {
    expect(parseDurationSeconds('5')).toBe(300);
    expect(parseDurationSeconds('1:30')).toBe(90);
    expect(parseDurationSeconds('0:45')).toBe(45);
    expect(parseDurationSeconds('2:03:04')).toBe(7384);
    expect(parseDurationSeconds('1:60:00')).toBeNull();
    expect(parseDurationSeconds('1:00:60')).toBeNull();
    expect(parseDurationSeconds('0')).toBeNull();
    expect(parseDurationSeconds('1:60')).toBeNull();
    expect(parseDurationSeconds('abc')).toBeNull();
  });

  it('显示成 M:SS，最后一秒取整向上', () => {
    expect(formatDuration(90_000)).toBe('1:30');
    expect(formatDuration(3_661_000)).toBe('1:01:01');
    expect(formatDuration(100)).toBe('0:01');
    expect(formatDuration(0)).toBe('0:00');
  });
});
