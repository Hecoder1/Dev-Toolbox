import { describe, it, expect } from 'vitest';
import { detectHighRiskRegex, executeRegex } from './utils';

describe('regex-tester utils', () => {
  it('extracts global matches, positions, numbered and named groups', () => {
    const res = executeRegex(
      '(?<key>[a-z]+)=(\\d+)',
      { g: true, i: false, m: false, s: false },
      'a=10, b=20',
    );
    expect(res.valid).toBe(true);
    expect(res.matches).toHaveLength(2);
    expect(res.matches[0].fullMatch).toBe('a=10');
    expect(res.matches[0].start).toBe(0);
    expect(res.matches[0].end).toBe(4);
    expect(res.matches[0].namedGroups).toEqual([{ name: 'key', value: 'a' }]);
    expect(res.matches[0].groups[1]).toEqual({ index: 2, value: '10' });
  });

  it('prevents infinite loop on zero-length matches with global flag', () => {
    const res = executeRegex(
      'a*',
      { g: true, i: false, m: false, s: false },
      'bbb',
    );
    expect(res.valid).toBe(true);
    expect(res.matches.length).toBeGreaterThan(0);
    expect(res.matches.length).toBeLessThanOrEqual(5);
  });

  it('supports single-line (s) and multi-line (m) flags', () => {
    const sRes = executeRegex('a.b', { g: false, i: false, m: false, s: true }, 'a\nb');
    expect(sRes.matches).toHaveLength(1);

    const mRes = executeRegex('^foo', { g: true, i: false, m: true, s: false }, 'bar\nfoo');
    expect(mRes.matches).toHaveLength(1);
    expect(mRes.matches[0].start).toBe(4);
  });

  it('reports invalid regex syntax and flags high-risk ReDoS patterns', () => {
    const bad = executeRegex('[unclosed', { g: true, i: false, m: false, s: false }, 'abc');
    expect(bad.valid).toBe(false);
    expect(bad.error).toBeTruthy();

    expect(detectHighRiskRegex('(a+)+$')).not.toBeNull();
  });
});
