import type { JsonValue } from '@/features/json-formatter/utils';

export type DiffKind = 'added' | 'removed' | 'modified' | 'unchanged';

export interface JsonDiffItem {
  path: string;
  kind: DiffKind;
  leftValue?: JsonValue;
  rightValue?: JsonValue;
  leftType: string;
  rightType: string;
}

export interface JsonDiffSummary {
  added: number;
  removed: number;
  modified: number;
  unchanged: number;
  total: number;
}

export interface JsonDiffResult {
  items: JsonDiffItem[];
  summary: JsonDiffSummary;
}

export const SAMPLE_DIFF_LEFT = `{
  "app": "Dev Toolbox",
  "version": "1.0.0",
  "offline": true,
  "features": ["json", "diff", "timestamp"],
  "limits": {
    "maxFileMb": 10,
    "timeout": null
  },
  "legacyMode": true
}`;

export const SAMPLE_DIFF_RIGHT = `{
  "app": "Dev Toolbox",
  "version": "1.1.0",
  "offline": true,
  "features": ["json", "diff", "timestamp", "jwt"],
  "limits": {
    "maxFileMb": "20MB",
    "timeout": 3000
  },
  "pwaEnabled": true
}`;

export function getJsonType(value: JsonValue | undefined): string {
  if (value === undefined) return 'undefined';
  if (value === null) return 'null';
  if (Array.isArray(value)) return 'array';
  return typeof value;
}

function isPlainObject(value: JsonValue): value is { [key: string]: JsonValue } {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function formatChildPath(base: string, key: string): string {
  return /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(key)
    ? `${base}.${key}`
    : `${base}[${JSON.stringify(key)}]`;
}

function walkDiff(
  left: JsonValue | undefined,
  right: JsonValue | undefined,
  path: string,
  acc: JsonDiffItem[],
): void {
  const leftType = getJsonType(left);
  const rightType = getJsonType(right);

  if (left === undefined && right !== undefined) {
    acc.push({ path, kind: 'added', rightValue: right, leftType, rightType });
    return;
  }

  if (left !== undefined && right === undefined) {
    acc.push({ path, kind: 'removed', leftValue: left, leftType, rightType });
    return;
  }

  // Both defined
  if (left === null || right === null || leftType !== rightType) {
    if (left === right) {
      acc.push({ path, kind: 'unchanged', leftValue: left, rightValue: right, leftType, rightType });
    } else {
      acc.push({ path, kind: 'modified', leftValue: left, rightValue: right, leftType, rightType });
    }
    return;
  }

  // Arrays
  if (Array.isArray(left) && Array.isArray(right)) {
    const maxLen = Math.max(left.length, right.length);
    if (maxLen === 0) {
      acc.push({ path, kind: 'unchanged', leftValue: left, rightValue: right, leftType, rightType });
      return;
    }
    for (let i = 0; i < maxLen; i += 1) {
      const lVal = i < left.length ? left[i] : undefined;
      const rVal = i < right.length ? right[i] : undefined;
      walkDiff(lVal, rVal, `${path}[${i}]`, acc);
    }
    return;
  }

  // Objects
  if (isPlainObject(left!) && isPlainObject(right!)) {
    const keys = Array.from(new Set([...Object.keys(left), ...Object.keys(right)]));
    if (keys.length === 0) {
      acc.push({ path, kind: 'unchanged', leftValue: left, rightValue: right, leftType, rightType });
      return;
    }
    for (const key of keys) {
      const hasLeft = Object.prototype.hasOwnProperty.call(left, key);
      const hasRight = Object.prototype.hasOwnProperty.call(right, key);
      walkDiff(
        hasLeft ? left[key] : undefined,
        hasRight ? right[key] : undefined,
        formatChildPath(path, key),
        acc,
      );
    }
    return;
  }

  // Primitives (string, number, boolean)
  if (Object.is(left, right)) {
    acc.push({ path, kind: 'unchanged', leftValue: left, rightValue: right, leftType, rightType });
  } else {
    acc.push({ path, kind: 'modified', leftValue: left, rightValue: right, leftType, rightType });
  }
}

export function diffJsonValues(left: JsonValue, right: JsonValue): JsonDiffResult {
  const items: JsonDiffItem[] = [];
  walkDiff(left, right, '$', items);

  const summary: JsonDiffSummary = {
    added: 0,
    removed: 0,
    modified: 0,
    unchanged: 0,
    total: items.length,
  };

  for (const item of items) {
    summary[item.kind] += 1;
  }

  return { items, summary };
}

export function formatDiffValue(value: JsonValue | undefined): string {
  if (value === undefined) return '—';
  if (typeof value === 'string') return JSON.stringify(value);
  if (value === null || typeof value !== 'object') return String(value);
  return JSON.stringify(value, null, 2);
}

export function serializeDiffReport(result: JsonDiffResult, onlyDiffs: boolean): string {
  const rows = onlyDiffs
    ? result.items.filter((item) => item.kind !== 'unchanged')
    : result.items;

  return JSON.stringify(
    {
      summary: result.summary,
      changes: rows.map((item) => ({
        path: item.path,
        status: item.kind,
        ...(item.leftValue !== undefined ? { before: item.leftValue } : {}),
        ...(item.rightValue !== undefined ? { after: item.rightValue } : {}),
      })),
    },
    null,
    2,
  );
}
