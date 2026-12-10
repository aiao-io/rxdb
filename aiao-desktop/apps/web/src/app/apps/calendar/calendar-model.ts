import { CalendarEvent } from '../../services/calendar-store';
import { DAYS, MONS, MONS3 } from '../../shared/format';

/** `[年, 月(0 起), 日]`，和日历存储里的事件日期同形。 */
export type EventDate = readonly [number, number, number];

/** 日历窗口的四种视图。 */
export type CalendarView = 'day' | 'week' | 'month' | 'year';

/**
 * 时间轴的起止整点：整天都画出来，和 Calendar.app 一样。
 * 只画 7 点到 9 点的话，凌晨的航班会被压在格子顶端，好像凌晨不存在。
 */
export const FIRST_HOUR = 0;
/** 时间轴画到的最后一个整点。 */
export const LAST_HOUR = 23;
/** 时间轴上每个小时行的像素高度。 */
export const HOUR_ROW = 42;
/** 时间轴画出的全部整点。 */
export const HOURS: readonly number[] = Array.from(
  { length: LAST_HOUR - FIRST_HOUR + 1 },
  (_, index) => FIRST_HOUR + index
);

/** 月视图里的一格；`out` 表示属于相邻月份的补位格。 */
export interface MonthCell {
  readonly y: number;
  readonly m: number;
  readonly d: number;
  readonly out: boolean;
}

/** 时间轴上排好位置的事件：`x`、`w` 是占整列宽度的百分比。 */
export interface PlacedEvent {
  readonly event: CalendarEvent;
  readonly x: number;
  readonly w: number;
}

/** 时间轴左侧的整点标签，例如 `12 AM`、`3 PM`；注入 `formatDate` 后按当前区域格式（zh 下为 24 小时制）。 */
export const hourLabel = (
  hour: number,
  formatDate?: (date: Date, options?: Intl.DateTimeFormatOptions) => string
): string =>
  formatDate?.(new Date(2026, 0, 1, hour), { hour: 'numeric' }) ?? `${hour % 12 || 12} ${hour < 12 ? 'AM' : 'PM'}`;

/** 事件编辑器里的日期文字，例如 `Jul 27, 2026`；注入 `formatDate` 后按当前区域格式。 */
export const dateLabel = (
  date: EventDate,
  formatDate?: (value: Date, options?: Intl.DateTimeFormatOptions) => string
): string =>
  formatDate?.(new Date(date[0], date[1], date[2]), { month: 'short', day: 'numeric', year: 'numeric' }) ??
  `${MONS3[date[1]]} ${date[2]}, ${date[0]}`;

/** 一个月的格子：前后补相邻月份的日期，凑满整周且至少五行。 */
export function monthCells(y: number, m: number): MonthCell[] {
  const first = new Date(y, m, 1).getDay();
  const dim = new Date(y, m + 1, 0).getDate();
  const pdim = new Date(y, m, 0).getDate();
  const cells: MonthCell[] = [];
  for (let i = 0; i < first; i++) {
    cells.push({ d: pdim - first + 1 + i, out: true, y: m === 0 ? y - 1 : y, m: (m + 11) % 12 });
  }
  for (let d = 1; d <= dim; d++) cells.push({ d, out: false, y, m });
  const next = (): void => {
    cells.push({ d: cells.length - first - dim + 1, out: true, y: m === 11 ? y + 1 : y, m: (m + 1) % 12 });
  };
  while (cells.length % 7) next();
  while (cells.length < 35) next();
  return cells;
}

/** 某天所在那一周（周日起）的七天。 */
export function weekOf(y: number, m: number, day: number): Date[] {
  const base = new Date(y, m, day || 1);
  const start = new Date(base);
  start.setDate(base.getDate() - base.getDay());
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(start);
    date.setDate(start.getDate() + index);
    return date;
  });
}

/**
 * 时间轴排版：纵向位置由开始时刻与时长决定，重叠的事件把整列平分。
 * 列数是这一天里用到的总列数，所以只要有一处重叠，当天所有事件都会变窄——
 * 这是原版的排法，保持不变。全天事件不进时间轴，由上方的横条另外画。
 */
export function layoutDay(events: readonly CalendarEvent[]): PlacedEvent[] {
  const timed = events.filter((event): event is CalendarEvent & { s: number } => event.s !== null);
  const columns: (CalendarEvent & { s: number })[][] = [];
  const slots = timed.map(event => {
    const end = event.s + (event.dur || 60);
    const free = (other: { s: number; dur: number }): boolean =>
      event.s >= other.s + (other.dur || 60) || end <= other.s;
    let slot = columns.findIndex(column => column.every(free));
    if (slot < 0) slot = columns.push([]) - 1;
    columns[slot].push(event);
    return slot;
  });
  const width = 100 / Math.max(1, columns.length);
  return timed.map((event, index) => ({ event, x: slots[index] * width, w: width }));
}

/** 接受常用 12/24 小时写法；非法输入返回空值，由编辑器明确反馈。 */
export function parseClock(text: string): number | null {
  const match = /^\s*(\d{1,2})(?::(\d{2}))?\s*(am?|pm?)?\s*$/i.exec(text);
  if (!match) return null;
  let hour = Number(match[1]);
  const minute = Number(match[2] ?? 0);
  if (minute > 59 || hour > 23 || (match[3] && (hour < 1 || hour > 12))) return null;
  if (match[3]) hour = (hour % 12) + (/p/i.test(match[3]) ? 12 : 0);
  return hour * 60 + minute;
}

/** locale 的 1～12 月全名与缩写（小写），用于解析月份名。 */
const monthNamesOf = (locale: string): { full: string[]; short: string[] } => {
  const full = Array.from({ length: 12 }, (_, i) =>
    new Intl.DateTimeFormat(locale, { month: 'long' }).format(new Date(2026, i, 1)).toLowerCase()
  );
  const short = Array.from({ length: 12 }, (_, i) =>
    new Intl.DateTimeFormat(locale, { month: 'short' }).format(new Date(2026, i, 1)).toLowerCase()
  );
  return { full, short };
};

/** 日期按明确的年月日解析，避免时区偏移、无效日期滚入下月或静默替换。支持中文数字月份（`11月3日`）与月份名（按 `locale`）。 */
export function parseDate(text: string, locale = 'en'): EventDate | null {
  const iso = /^\s*(\d{4})-(\d{1,2})-(\d{1,2})\s*$/.exec(text);
  const numeric = /^\s*(\d{1,2})\/(\d{1,2})\/(\d{4})\s*$/.exec(text);
  const named = /^\s*([a-z]+)\s+(\d{1,2}),?\s+(\d{4})\s*$/i.exec(text);
  const chinese = /^\s*(\d{4})?\s*年?\s*(\d{1,2})\s*月\s*(\d{1,2})\s*日?\s*$/.exec(text);
  if (chinese) {
    const year = Number(chinese[1] ?? new Date().getFullYear());
    const month = Number(chinese[2]) - 1;
    const day = Number(chinese[3]);
    if (!Number.isInteger(year) || year < 1000 || year > 9999 || month < 0 || month > 11) return null;
    const date = new Date(year, month, day);
    return date.getFullYear() === year && date.getMonth() === month && date.getDate() === day ?
        [year, month, day]
      : null;
  }
  const year = Number(iso?.[1] ?? numeric?.[3] ?? named?.[3]);
  let month: number;
  if (named) {
    const word = named[1].toLowerCase();
    const names = monthNamesOf(locale);
    month = names.full.findIndex(name => name === word);
    if (month < 0) month = names.short.findIndex(name => name === word);
    if (month < 0) month = MONS.findIndex((name, i) => name.toLowerCase() === word || MONS3[i].toLowerCase() === word);
  } else {
    month = Number(iso?.[2] ?? numeric?.[1]) - 1;
  }
  const day = Number(iso?.[3] ?? numeric?.[2] ?? named?.[2]);
  if (!Number.isInteger(year) || year < 1000 || year > 9999 || month < 0 || month > 11) return null;
  const date = new Date(year, month, day);
  return date.getFullYear() === year && date.getMonth() === month && date.getDate() === day ? [year, month, day] : null;
}

/** 标题栏里的大标题：随视图变成年、月、周范围或某一天；注入 `formatDate` 后按当前区域格式。 */
export function viewTitle(
  view: CalendarView,
  y: number,
  m: number,
  day: number,
  formatDate?: (value: Date, options?: Intl.DateTimeFormatOptions) => string
): string {
  if (view === 'year') return String(y);
  if (view === 'month') return formatDate?.(new Date(y, m, 1), { month: 'long', year: 'numeric' }) ?? `${MONS[m]} ${y}`;
  if (view === 'day') {
    const date = new Date(y, m, day || 1);
    return (
      formatDate?.(date, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }) ??
      `${DAYS[date.getDay()]}, ${MONS[m]} ${date.getDate()}, ${y}`
    );
  }
  const days = weekOf(y, m, day);
  const [a, b] = [days[0], days[6]];
  const range = formatDate?.(a, { month: 'short', day: 'numeric' }) ?? `${MONS3[a.getMonth()]} ${a.getDate()}`;
  const end =
    formatDate?.(b, a.getMonth() === b.getMonth() ? { day: 'numeric' } : { month: 'short', day: 'numeric' }) ??
    (a.getMonth() === b.getMonth() ? `${b.getDate()}` : `${MONS3[b.getMonth()]} ${b.getDate()}`);
  return `${range} – ${end}, ${b.getFullYear()}`;
}

/** 侧栏迷你月历的一格：补位格没有文字也没有日期（`d` 为 0），点它不会跳转。 */
export interface MiniCell {
  readonly y: number;
  readonly m: number;
  readonly d: number;
  readonly text: string;
  readonly out: boolean;
  readonly today: boolean;
}

/** 侧栏的迷你月历：月初前的空位加上当月每一天。 */
export function miniMonth(
  y: number,
  m: number,
  now: Date,
  formatDate?: (value: Date, options?: Intl.DateTimeFormatOptions) => string
): { label: string; cells: MiniCell[] } {
  const first = new Date(y, m, 1).getDay();
  const dim = new Date(y, m + 1, 0).getDate();
  const cells: MiniCell[] = Array.from({ length: first }, () => ({ y, m, d: 0, text: '', out: true, today: false }));
  for (let d = 1; d <= dim; d++) {
    const today = d === now.getDate() && m === now.getMonth() && y === now.getFullYear();
    cells.push({ y, m, d, text: String(d), out: false, today });
  }
  return { label: formatDate?.(new Date(y, m, 1), { month: 'long', year: 'numeric' }) ?? `${MONS[m]} ${y}`, cells };
}

/** 月视图里方向键移动选中的格子：左右 ±1 天、上下 ±7 天，跨月由 `Date` 自动进位。 */
export function pickStep(current: EventDate, key: 'ArrowLeft' | 'ArrowRight' | 'ArrowUp' | 'ArrowDown'): EventDate {
  const base = new Date(current[0], current[1], current[2]);
  const delta =
    key === 'ArrowLeft' ? -1
    : key === 'ArrowRight' ? 1
    : key === 'ArrowUp' ? -7
    : 7;
  base.setDate(base.getDate() + delta);
  return [base.getFullYear(), base.getMonth(), base.getDate()];
}

/** 日期格的键 `年-月-日`（月从 0 起），与 `pickStep(...).join('-')` 同形。 */
export const dateKey = (cell: { readonly y: number; readonly m: number; readonly d: number }): string =>
  `${cell.y}-${cell.m}-${cell.d}`;

/**
 * 月历（月视图网格、侧栏迷你月历）的 roving tabindex 停靠格：整张月历只有这一格可 Tab 到，方向键移动它。
 * 依次取：选中的格子、窗口显示的那一天、当月第一天；补位格（相邻月份、月初前的空位）不停靠。
 */
export function rovingDateKey(cells: readonly (MonthCell | MiniCell)[], picked: string | null, day: number): string {
  const days = cells.filter(cell => !cell.out && cell.d > 0);
  const active = days.find(cell => dateKey(cell) === picked) ?? days.find(cell => cell.d === day) ?? days[0];
  return active ? dateKey(active) : '';
}

/** 截到整分的时刻：日历里「现在」相关的显示按分钟变化，时钟每秒跳动不触发重算。 */
export const minuteOf = (date: Date): Date =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate(), date.getHours(), date.getMinutes());

/** 日、周视图里「现在」红线的纵向位置（像素）。 */
export const nowLineTop = (now: Date): number =>
  ((now.getHours() * 60 + now.getMinutes()) / 60 - FIRST_HOUR) * HOUR_ROW;

/** 时间轴上拖动事件条的纵向位移换算成 15 分钟一档的分钟数（向上拖动是负数）。 */
export const timeDragMinutes = (dy: number): number => Math.round(((dy / HOUR_ROW) * 60) / 15) * 15;
