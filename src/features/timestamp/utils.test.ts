import { describe, it, expect } from 'vitest';
import {
  detectTimestampUnit,
  parseDateStringToTimestamp,
  parseTimestampInput,
} from './utils';

describe('timestamp utils', () => {
  it('uses the selected timezone at midnight and honors explicit offsets', () => {
    expect(parseDateStringToTimestamp('2024-02-29', 'local').epochMilliseconds)
      .toBe(new Date(2024, 1, 29).getTime());
    expect(parseDateStringToTimestamp('2024-02-29', 'utc').iso8601)
      .toBe('2024-02-29T00:00:00.000Z');
    expect(parseDateStringToTimestamp('2024-02-29T08:00:00+08:00', 'local').iso8601)
      .toBe('2024-02-29T00:00:00.000Z');
  });

  it.each(['2025-02-29', '2024-02-30T12:00:00Z', '2026-04-31 14:00:00'])(
    'rejects impossible calendar dates instead of rolling forward: %s',
    (input) => expect(parseDateStringToTimestamp(input).valid).toBe(false),
  );

  it('auto-detects seconds vs milliseconds accurately', () => {
    expect(detectTimestampUnit(1700000000)).toBe('seconds');
    expect(detectTimestampUnit(1700000000000)).toBe('milliseconds');
    expect(detectTimestampUnit(0)).toBe('seconds');
  });

  it('converts unix seconds and milliseconds to ISO 8601 & UTC', () => {
    const sec = parseTimestampInput('1700000000', 'auto', 1700000000000);
    expect(sec.valid).toBe(true);
    expect(sec.detectedUnit).toBe('seconds');
    expect(sec.iso8601).toBe('2023-11-14T22:13:20.000Z');
    expect(sec.epochMilliseconds).toBe(1700000000000);

    const ms = parseTimestampInput('1700000000123', 'auto', 1700000000123);
    expect(ms.valid).toBe(true);
    expect(ms.detectedUnit).toBe('milliseconds');
    expect(ms.iso8601).toBe('2023-11-14T22:13:20.123Z');
    expect(ms.epochSeconds).toBe(1700000000);
  });

  it('parses UTC and ISO date strings back into timestamps', () => {
    const res = parseDateStringToTimestamp('2025-01-01 00:00:00', 'utc', 1735689600000);
    expect(res.valid).toBe(true);
    expect(res.epochSeconds).toBe(1735689600);
    expect(res.epochMilliseconds).toBe(1735689600000);
  });

  it('handles negative timestamps and invalid strings safely', () => {
    const neg = parseTimestampInput('-86400', 'seconds', 0);
    expect(neg.valid).toBe(true);
    expect(neg.iso8601).toBe('1969-12-31T00:00:00.000Z');

    const bad = parseTimestampInput('not-a-timestamp');
    expect(bad.valid).toBe(false);
    expect(bad.error).toBeTruthy();
  });
});
