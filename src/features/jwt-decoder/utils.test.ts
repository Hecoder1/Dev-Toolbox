import { describe, it, expect } from 'vitest';
import { createSampleJwt, decodeJwtToken } from './utils';

describe('jwt-decoder utils', () => {
  it('changes status at the exact expiration and not-before instants', () => {
    const token = createSampleJwt(1000);
    expect(decodeJwtToken(token, 399999).expiryStatus).toBe('not-yet-valid');
    expect(decodeJwtToken(token, 400000).expiryStatus).toBe('active');
    expect(decodeJwtToken(token, 8199999).remainingText).toBe('剩余 1秒');
    expect(decodeJwtToken(token, 8200000).expiryStatus).toBe('expired');
  });

  it('handles non-numeric claim objects and rejects excessive nesting', () => {
    const makeToken = (payload: string) => 'e30.' + Buffer.from(payload).toString('base64url') + '.';
    const odd = decodeJwtToken(makeToken('{"exp":{"toString":null}}'));
    expect(odd.expiryStatus).toBe('invalid-time');
    expect(decodeJwtToken(makeToken('{"nbf":"later"}')).expiryStatus).toBe('invalid-time');
    expect(odd.standardClaims[0].formattedValue).toBe('{"toString":null}');
    const deep = '{"x":' + '['.repeat(10000) + ']'.repeat(10000) + '}';
    expect(decodeJwtToken(makeToken(deep)).error).toContain('嵌套过深');
  });

  it('decodes a valid active JWT and extracts standard claims', () => {
    const nowSec = 1750000000;
    const token = createSampleJwt(nowSec);
    const res = decodeJwtToken(`Bearer ${token}`, nowSec * 1000);

    expect(res.valid).toBe(true);
    expect(res.algorithm).toBe('HS256');
    expect(res.tokenType).toBe('JWT');
    expect(res.expiryStatus).toBe('active');
    expect(res.expDate).not.toBeNull();
    expect(res.iatDate).not.toBeNull();
    expect(res.nbfDate).not.toBeNull();
    expect(res.standardClaims.some((c) => c.key === 'sub')).toBe(true);
  });

  it('detects expired and not-yet-valid tokens accurately', () => {
    const nowSec = 1750000000;
    const token = createSampleJwt(nowSec);

    const expired = decodeJwtToken(token, (nowSec + 9000) * 1000);
    expect(expired.valid).toBe(true);
    expect(expired.expiryStatus).toBe('expired');
    expect(expired.remainingText).toContain('已过期');

    const early = decodeJwtToken(token, (nowSec - 1200) * 1000);
    expect(early.valid).toBe(true);
    expect(early.expiryStatus).toBe('not-yet-valid');
  });

  it('handles malformed JWT inputs without crashing', () => {
    const twoParts = decodeJwtToken('abc.def');
    expect(twoParts.valid).toBe(false);
    expect(twoParts.error).toContain('3 段');

    const badBase64 = decodeJwtToken('$$$.###.sig');
    expect(badBase64.valid).toBe(false);
    expect(badBase64.error).toBeTruthy();
  });
});
