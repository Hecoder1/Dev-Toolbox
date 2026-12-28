import { describe, it, expect } from 'vitest';
import { parseUrlAndQuery, transformUrlText } from './utils';

describe('url-encoder utils', () => {
  it('encodes and decodes Chinese characters and reserved URI symbols accurately', () => {
    const raw = 'http://localhost:8080/搜索?name=开发 工具&x=1/2';
    const encComp = transformUrlText(raw, 'encodeURIComponent');
    expect(encComp.valid).toBe(true);
    expect(encComp.output).toContain('%E6%90%9C%E7%B4%A2');

    const decComp = transformUrlText(encComp.output, 'decodeURIComponent');
    expect(decComp.valid).toBe(true);
    expect(decComp.output).toBe(raw);

    const encUri = transformUrlText(raw, 'encodeURI');
    expect(encUri.valid).toBe(true);
    expect(encUri.output).toContain('http://localhost:8080/');
    expect(transformUrlText(encUri.output, 'decodeURI').output).toBe(raw);
  });

  it('catches malformed percent encoding safely', () => {
    const bad = transformUrlText('%E0%A4%A', 'decodeURIComponent');
    expect(bad.valid).toBe(false);
    expect(bad.error).toBeTruthy();
  });

  it('parses full URL and duplicate query parameters into structured rows', () => {
    const parsed = parseUrlAndQuery(
      'http://localhost:8080/items?q=%E4%B8%AD%E6%96%87&tag=a&tag=b#top',
    );
    expect(parsed.valid).toBe(true);
    expect(parsed.host).toBe('localhost:8080');
    expect(parsed.pathname).toBe('/items');
    expect(parsed.hash).toBe('#top');
    expect(parsed.params).toHaveLength(3);
    expect(parsed.params[0]).toMatchObject({ key: 'q', value: '中文' });
    expect(parsed.params[1]).toMatchObject({ key: 'tag', value: 'a' });
    expect(parsed.params[2]).toMatchObject({ key: 'tag', value: 'b' });
  });
});
