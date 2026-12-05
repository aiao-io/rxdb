/** 城市按 IANA 时区显示。offsetHours 沿用旧库字段。 */
export const WORLD_CLOCK_DIRECTORY = [
  { city: 'Cupertino', offsetHours: -12.5, timeZone: 'America/Los_Angeles', latitude: 37.32, longitude: -122.03 },
  { city: 'Kolkata', offsetHours: 0, timeZone: 'Asia/Kolkata', latitude: 22.57, longitude: 88.36 },
  { city: 'London', offsetHours: -4.5, timeZone: 'Europe/London', latitude: 51.51, longitude: -0.13 },
  { city: 'Tokyo', offsetHours: 3.5, timeZone: 'Asia/Tokyo', latitude: 35.68, longitude: 139.69 },
  { city: 'New York', offsetHours: -9.5, timeZone: 'America/New_York', latitude: 40.71, longitude: -74.01 },
  { city: 'Paris', offsetHours: -3.5, timeZone: 'Europe/Paris', latitude: 48.86, longitude: 2.35 },
  { city: 'Sydney', offsetHours: 4.5, timeZone: 'Australia/Sydney', latitude: -33.87, longitude: 151.21 },
  { city: 'Singapore', offsetHours: 2.5, timeZone: 'Asia/Singapore', latitude: 1.35, longitude: 103.82 },
  { city: 'Beijing', offsetHours: 2.5, timeZone: 'Asia/Shanghai', latitude: 39.9, longitude: 116.41 },
  { city: 'Shanghai', offsetHours: 2.5, timeZone: 'Asia/Shanghai', latitude: 31.23, longitude: 121.47 },
  { city: 'Hong Kong', offsetHours: 2.5, timeZone: 'Asia/Hong_Kong', latitude: 22.32, longitude: 114.17 }
] as const;

const MINUTE = 60_000;
const DAY = 86_400_000;

/** 城市钟面、日历日编号及相对于设备的实际时差（含夏令时）。旧城市仍按它保存的相对时差显示。 */
export function worldClockDetails(now: Date, timeZone: string | undefined, offsetHours: number) {
  const time = timeZone ? now : new Date(now.getTime() + offsetHours * 60 * MINUTE);
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    hourCycle: 'h23'
  }).formatToParts(time);
  const part = (type: Intl.DateTimeFormatPartTypes): number => Number(parts.find(entry => entry.type === type)?.value);
  const dayStart = Date.UTC(part('year'), part('month') - 1, part('day'));
  const hour = part('hour');
  const minute = part('minute');
  const localMinute = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours(), now.getMinutes());
  return {
    time,
    hour,
    minute,
    dayNumber: dayStart / DAY,
    offsetMinutes: (dayStart - localMinute) / MINUTE + hour * 60 + minute
  };
}

/** 新世界时钟城市排到末尾；空列表从 0 开始。 */
export const nextWorldClockPosition = (positions: readonly number[]): number =>
  positions.length ? Math.max(...positions) + 1 : 0;

/** 一座闹钟：几点几分，是否启用。 */
export interface Alarm {
  readonly id: string;
  readonly hour: number;
  readonly minute: number;
  readonly enabled: boolean;
  readonly label?: string;
}

/** `HH:MM`（或 `H:MM`）解析成闹钟时刻；越界或格式不符为 `null`。 */
export const parseAlarmTime = (value: string): { hour: number; minute: number } | null => {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (hour > 23 || minute > 59) return null;
  return { hour, minute };
};

/** 某一分钟的键：同一分钟内只响一次。 */
export const minuteKey = (date: Date): string =>
  `${date.getFullYear()}-${date.getMonth()}-${date.getDate()} ${date.getHours()}:${date.getMinutes()}`;

/** 这一秒该不该响：启用、时刻吻合、这一分钟还没响过。 */
export const shouldRing = (alarm: Alarm, now: Date, lastRung: string | undefined): boolean => {
  if (!alarm.enabled) return false;
  if (now.getHours() !== alarm.hour || now.getMinutes() !== alarm.minute) return false;
  return lastRung !== minuteKey(now);
};

/** 新增或覆盖一座闹钟：同 id 替换，不同 id 追加。 */
export const upsertAlarm = (alarms: readonly Alarm[], next: Alarm): readonly Alarm[] => {
  const index = alarms.findIndex(alarm => alarm.id === next.id);
  if (index < 0) return [...alarms, next];
  return alarms.map(alarm => (alarm.id === next.id ? next : alarm));
};

/** 移除一座闹钟。 */
export const removeAlarm = (alarms: readonly Alarm[], id: string): readonly Alarm[] =>
  alarms.filter(alarm => alarm.id !== id);

/** 偏好里存着的闹钟列表要逐项校验。 */
export const isAlarm = (value: unknown): value is Alarm => {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
  const alarm = value as Record<string, unknown>;
  return (
    typeof alarm['id'] === 'string' &&
    typeof alarm['hour'] === 'number' &&
    Number.isInteger(alarm['hour']) &&
    alarm['hour'] >= 0 &&
    alarm['hour'] <= 23 &&
    typeof alarm['minute'] === 'number' &&
    Number.isInteger(alarm['minute']) &&
    alarm['minute'] >= 0 &&
    alarm['minute'] <= 59 &&
    typeof alarm['enabled'] === 'boolean' &&
    (alarm['label'] === undefined || typeof alarm['label'] === 'string')
  );
};

export const isAlarmList = (value: unknown): value is readonly Alarm[] => Array.isArray(value) && value.every(isAlarm);

/** 秒表读数：累计值加上这段还没停的耗时。 */
export const stopwatchElapsed = (startedAt: number | null, accumulated: number, now: number): number =>
  accumulated + (startedAt === null ? 0 : Math.max(0, now - startedAt));

export interface StopwatchLap {
  readonly number: number;
  readonly split: number;
  readonly total: number;
}

/** 最新圈排在最前，分段耗时从上一圈起算。 */
export const stopwatchLap = (laps: readonly StopwatchLap[], elapsed: number): StopwatchLap => ({
  number: laps.length + 1,
  split: elapsed - (laps[0]?.total ?? 0),
  total: elapsed
});

/** 秒表显示：`MM:SS.cc`。 */
export const formatElapsed = (ms: number): string => {
  const total = Math.floor(ms / 1000);
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  const centiseconds = Math.floor((ms % 1000) / 10);
  return `${pad(minutes)}:${pad(seconds)}.${pad(centiseconds)}`;
};

/** 计时器剩余时间；没在计时是 0。 */
export const timerRemaining = (endsAt: number | null, now: number): number =>
  endsAt === null ? 0 : Math.max(0, endsAt - now);

const pad = (value: number): string => String(value).padStart(2, '0');

/** 以 `±H:MM` 表示城市相对设备的时差。 */
export const formatClockOffset = (minutes: number): string => {
  const absolute = Math.abs(minutes);
  return `${minutes < 0 ? '−' : '+'}${Math.floor(absolute / 60)}:${pad(absolute % 60)}`;
};

/** 支持 `5`、`1:30`、`2:05:00`；非法或 0 为 `null`。 */
export const parseDurationSeconds = (value: string): number | null => {
  const match = /^(\d{1,3})(?::([0-5]?\d)(?::([0-5]?\d))?)?$/.exec(value.trim());
  if (!match) return null;
  const parts = match
    .slice(1)
    .filter(part => part !== undefined)
    .map(Number);
  const total = parts.length === 1 ? parts[0] * 60 : parts.reduce((sum, part) => sum * 60 + part);
  return total || null;
};

/** 计时器到一小时改用 `H:MM:SS`，最后一秒显示 0:01。 */
export const formatDuration = (ms: number): string => {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return minutes >= 60 ?
      `${Math.floor(minutes / 60)}:${pad(minutes % 60)}:${pad(seconds)}`
    : `${minutes}:${pad(seconds)}`;
};
