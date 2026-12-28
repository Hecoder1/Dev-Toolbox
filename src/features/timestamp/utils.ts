import { format, isValid, parseISO } from 'date-fns';

export type TimestampUnit = 'auto' | 'seconds' | 'milliseconds';

export interface ParsedTimestampResult {
  valid: boolean;
  error: string | null;
  detectedUnit: 'seconds' | 'milliseconds' | null;
  epochSeconds: number | null;
  epochMilliseconds: number | null;
  iso8601: string;
  utcString: string;
  localString: string;
  localDateTimeInput: string;
  relativeSummary: string;
  timezoneName: string;
  utcOffsetLabel: string;
}

export function getLocalTimeZoneInfo(date: Date = new Date()): {
  timeZone: string;
  offsetLabel: string;
} {
  let timeZone = 'Local';
  try {
    timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Local';
  } catch {
    timeZone = 'Local';
  }

  // getTimezoneOffset() is minutes behind UTC (e.g., -480 for UTC+08:00, +420 for UTC-07:00 during PDT)
  const offsetMinutes = -date.getTimezoneOffset();
  const sign = offsetMinutes >= 0 ? '+' : '-';
  const abs = Math.abs(offsetMinutes);
  const hh = String(Math.floor(abs / 60)).padStart(2, '0');
  const mm = String(abs % 60).padStart(2, '0');
  return {
    timeZone,
    offsetLabel: `UTC${sign}${hh}:${mm}`,
  };
}

export function formatUtcDateTime(date: Date): string {
  const yyyy = date.getUTCFullYear();
  const mm = String(date.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(date.getUTCDate()).padStart(2, '0');
  const hh = String(date.getUTCHours()).padStart(2, '0');
  const mi = String(date.getUTCMinutes()).padStart(2, '0');
  const ss = String(date.getUTCSeconds()).padStart(2, '0');
  const ms = String(date.getUTCMilliseconds()).padStart(3, '0');
  return `${yyyy}-${mm}-${dd} ${hh}:${mi}:${ss}.${ms} UTC`;
}

export function formatRelativeTime(targetMs: number, nowMs: number = Date.now()): string {
  const diffSec = Math.round((targetMs - nowMs) / 1000);
  const absSec = Math.abs(diffSec);
  if (absSec < 5) return '刚刚';

  const units: Array<[number, string]> = [
    [31536000, '年'],
    [2592000, '个月'],
    [86400, '天'],
    [3600, '小时'],
    [60, '分钟'],
    [1, '秒'],
  ];

  for (const [unitSec, label] of units) {
    if (absSec >= unitSec) {
      const count = Math.floor(absSec / unitSec);
      return diffSec > 0 ? `${count} ${label}后` : `${count} ${label}前`;
    }
  }
  return '刚刚';
}

export function detectTimestampUnit(rawNumber: number): 'seconds' | 'milliseconds' {
  // Values with |n| >= 1e11 (year ~5138 in seconds, or 1973-03-03 in ms) are treated as milliseconds
  return Math.abs(rawNumber) >= 1e11 ? 'milliseconds' : 'seconds';
}

export function buildDateResult(
  date: Date,
  detectedUnit: 'seconds' | 'milliseconds',
  nowMs: number = Date.now(),
): ParsedTimestampResult {
  if (!isValid(date) || Number.isNaN(date.getTime())) {
    return {
      valid: false,
      error: '日期超出有效范围或格式无效',
      detectedUnit: null,
      epochSeconds: null,
      epochMilliseconds: null,
      iso8601: '',
      utcString: '',
      localString: '',
      localDateTimeInput: '',
      relativeSummary: '',
      timezoneName: '',
      utcOffsetLabel: '',
    };
  }

  const ms = date.getTime();
  const sec = Math.floor(ms / 1000);
  const tz = getLocalTimeZoneInfo(date);

  return {
    valid: true,
    error: null,
    detectedUnit,
    epochSeconds: sec,
    epochMilliseconds: ms,
    iso8601: date.toISOString(),
    utcString: formatUtcDateTime(date),
    localString: `${format(date, 'yyyy-MM-dd HH:mm:ss.SSS')} (${tz.offsetLabel})`,
    localDateTimeInput: format(date, "yyyy-MM-dd'T'HH:mm:ss"),
    relativeSummary: formatRelativeTime(ms, nowMs),
    timezoneName: tz.timeZone,
    utcOffsetLabel: tz.offsetLabel,
  };
}

export function parseTimestampInput(
  input: string,
  unit: TimestampUnit = 'auto',
  nowMs: number = Date.now(),
): ParsedTimestampResult {
  const trimmed = input.trim();
  if (!trimmed) {
    return {
      valid: false,
      error: null,
      detectedUnit: null,
      epochSeconds: null,
      epochMilliseconds: null,
      iso8601: '',
      utcString: '',
      localString: '',
      localDateTimeInput: '',
      relativeSummary: '',
      timezoneName: '',
      utcOffsetLabel: '',
    };
  }

  if (!/^-?\d+(\.\d+)?$/.test(trimmed)) {
    return {
      valid: false,
      error: '请输入纯数字 Unix 时间戳（支持负整数、10 位秒级或 13 位毫秒级）',
      detectedUnit: null,
      epochSeconds: null,
      epochMilliseconds: null,
      iso8601: '',
      utcString: '',
      localString: '',
      localDateTimeInput: '',
      relativeSummary: '',
      timezoneName: '',
      utcOffsetLabel: '',
    };
  }

  const num = Number(trimmed);
  if (!Number.isFinite(num)) {
    return {
      valid: false,
      error: '时间戳数值超出 JavaScript 安全范围',
      detectedUnit: null,
      epochSeconds: null,
      epochMilliseconds: null,
      iso8601: '',
      utcString: '',
      localString: '',
      localDateTimeInput: '',
      relativeSummary: '',
      timezoneName: '',
      utcOffsetLabel: '',
    };
  }

  const resolvedUnit: 'seconds' | 'milliseconds' =
    unit === 'auto' ? detectTimestampUnit(num) : unit;
  const ms = resolvedUnit === 'seconds' ? Math.round(num * 1000) : Math.round(num);

  // Max safe JS Date range is ±8.64e15 ms
  if (Math.abs(ms) > 8.64e15) {
    return {
      valid: false,
      error: '时间戳超出 JavaScript Date 可表示范围 (±271,821 年)',
      detectedUnit: resolvedUnit,
      epochSeconds: null,
      epochMilliseconds: null,
      iso8601: '',
      utcString: '',
      localString: '',
      localDateTimeInput: '',
      relativeSummary: '',
      timezoneName: '',
      utcOffsetLabel: '',
    };
  }

  return buildDateResult(new Date(ms), resolvedUnit, nowMs);
}

export function parseDateStringToTimestamp(
  input: string,
  assumeTimezone: 'local' | 'utc' = 'local',
  nowMs: number = Date.now(),
): ParsedTimestampResult {
  const trimmed = input.trim();
  if (!trimmed) {
    return {
      valid: false,
      error: null,
      detectedUnit: null,
      epochSeconds: null,
      epochMilliseconds: null,
      iso8601: '',
      utcString: '',
      localString: '',
      localDateTimeInput: '',
      relativeSummary: '',
      timezoneName: '',
      utcOffsetLabel: '',
    };
  }

  // Native Date treats a date alone as UTC and silently rolls dates like Feb 30 into March.
  const calendarDate = /^\d{4}-\d{2}-\d{2}(?=$|[Tt Zz])/.exec(trimmed)?.[0];
  const hasExplicitTz = /([zZ]|[+-]\d{2}:?\d{2}|GMT|UTC)$/.test(trimmed);
  const normalized = trimmed === calendarDate ? `${trimmed}T00:00:00` : trimmed.replace(' ', 'T');
  const date = hasExplicitTz
    ? new Date(trimmed)
    : new Date(assumeTimezone === 'utc' ? `${normalized}Z` : normalized);

  if (!isValid(date) || (calendarDate && !isValid(parseISO(calendarDate)))) {
    return {
      valid: false,
      error: '无法解析日期时间，请使用 ISO 8601 或 YYYY-MM-DD HH:mm:ss 格式',
      detectedUnit: null,
      epochSeconds: null,
      epochMilliseconds: null,
      iso8601: '',
      utcString: '',
      localString: '',
      localDateTimeInput: '',
      relativeSummary: '',
      timezoneName: '',
      utcOffsetLabel: '',
    };
  }

  return buildDateResult(date, 'milliseconds', nowMs);
}
