import { describe, it, expect } from 'vitest';
import { diffJsonValues, serializeDiffReport } from './utils';

describe('json-diff utils', () => {
  it('identifies added, removed, modified, and unchanged fields', () => {
    const left = { a: 1, b: 'old', c: true };
    const right = { a: 1, b: 'new', d: 42 };
    const res = diffJsonValues(left, right);

    expect(res.summary.unchanged).toBe(1);
    expect(res.summary.modified).toBe(1);
    expect(res.summary.removed).toBe(1);
    expect(res.summary.added).toBe(1);

    const byPath = Object.fromEntries(res.items.map((i) => [i.path, i]));
    expect(byPath['$.a'].kind).toBe('unchanged');
    expect(byPath['$.b'].kind).toBe('modified');
    expect(byPath['$.c'].kind).toBe('removed');
    expect(byPath['$.d'].kind).toBe('added');
  });

  it('handles nested objects, arrays, null, and type changes', () => {
    const left = {
      list: [1, { x: null }],
      val: 10,
      emptyObj: {},
    };
    const right = {
      list: [1, { x: 'now-string' }, 3],
      val: '10',
      emptyObj: {},
    };

    const res = diffJsonValues(left, right);
    const byPath = Object.fromEntries(res.items.map((i) => [i.path, i]));

    expect(byPath['$.list[0]'].kind).toBe('unchanged');
    expect(byPath['$.list[1].x'].kind).toBe('modified');
    expect(byPath['$.list[1].x'].leftType).toBe('null');
    expect(byPath['$.list[1].x'].rightType).toBe('string');
    expect(byPath['$.list[2]'].kind).toBe('added');
    expect(byPath['$.val'].kind).toBe('modified');
    expect(byPath['$.emptyObj'].kind).toBe('unchanged');
  });

  it('serializes only diffs when requested', () => {
    const res = diffJsonValues({ a: 1, b: 2 }, { a: 1, b: 3 });
    const report = JSON.parse(serializeDiffReport(res, true));
    expect(report.changes).toHaveLength(1);
    expect(report.changes[0].path).toBe('$.b');
  });
});
