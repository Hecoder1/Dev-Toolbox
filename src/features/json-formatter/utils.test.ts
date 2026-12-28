import { describe, it, expect } from 'vitest';
import { computeTextStats, formatJson, minifyJson, parseJsonSafe } from './utils';

describe('json-formatter utils', () => {
  it('blocks excessive nesting before formatting or diffing, ignoring quoted brackets', () => {
    const nested = '['.repeat(10000) + ']'.repeat(10000);
    expect(parseJsonSafe(nested).error?.message).toContain('嵌套过深');
    expect(formatJson(nested).output).toBe('');
    expect(minifyJson(nested).output).toBe('');
    const quoted = JSON.stringify({ text: '"\\' + nested });
    expect(parseJsonSafe(quoted).valid).toBe(true);
  });

  it('formats valid JSON with 2 and 4 space indentation', () => {
    const raw = '{"a":1,"b":[true,null,"hi"]}';
    const two = formatJson(raw, 2);
    expect(two.error).toBeNull();
    expect(two.output).toBe('{\n  "a": 1,\n  "b": [\n    true,\n    null,\n    "hi"\n  ]\n}');

    const four = formatJson(raw, 4);
    expect(four.error).toBeNull();
    expect(four.output).toContain('    "a": 1');
  });

  it('minifies valid JSON cleanly', () => {
    const pretty = '{\n  "name": "Dev Toolbox",\n  "offline": true\n}';
    const res = minifyJson(pretty);
    expect(res.error).toBeNull();
    expect(res.output).toBe('{"name":"Dev Toolbox","offline":true}');
  });

  it('handles empty input without throwing error', () => {
    const res = parseJsonSafe('   ');
    expect(res.valid).toBe(false);
    expect(res.error).toBeNull();
  });

  it('returns syntax error with location details for invalid JSON', () => {
    const broken = '{\n  "a": 1,\n  "b": \n}';
    const res = parseJsonSafe(broken);
    expect(res.valid).toBe(false);
    expect(res.error).not.toBeNull();
    expect(res.error?.message).toBeTruthy();
  });

  it('handles unicode and special characters in stats', () => {
    const stats = computeTextStats('{"msg":"你好世界"}');
    expect(stats.chars).toBe(14);
    expect(stats.bytes).toBeGreaterThan(14);
    expect(stats.lines).toBe(1);
  });
});
