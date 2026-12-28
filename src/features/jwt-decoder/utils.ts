import { parseJson } from '@/lib/parseJson';

export type JwtExpiryStatus = 'active' | 'expired' | 'not-yet-valid' | 'no-expiry' | 'invalid-time';

export interface JwtStandardClaim {
  key: string;
  label: string;
  rawValue: unknown;
  formattedValue: string;
  isTimestamp: boolean;
}

export interface JwtDecodeResult {
  valid: boolean;
  error: string | null;
  header: Record<string, unknown> | null;
  payload: Record<string, unknown> | null;
  headerJson: string;
  payloadJson: string;
  signature: string;
  signatureBytes: number;
  algorithm: string | null;
  tokenType: string | null;
  expiryStatus: JwtExpiryStatus;
  expDate: Date | null;
  iatDate: Date | null;
  nbfDate: Date | null;
  remainingText: string;
  standardClaims: JwtStandardClaim[];
}

const STANDARD_CLAIM_LABELS: Record<string, { label: string; isTimestamp?: boolean }> = {
  iss: { label: '签发者 (Issuer)' },
  sub: { label: '主题 / 用户标识 (Subject)' },
  aud: { label: '受众 (Audience)' },
  exp: { label: '过期时间 (Expiration Time)', isTimestamp: true },
  nbf: { label: '生效时间 (Not Before)', isTimestamp: true },
  iat: { label: '签发时间 (Issued At)', isTimestamp: true },
  jti: { label: '唯一编号 (JWT ID)' },
};

// Build a clean demo JWT dynamically (HS256 unsigned demo payload)
export function createSampleJwt(nowSec: number = Math.floor(Date.now() / 1000)): string {
  const encodeBase64Url = (obj: Record<string, unknown>) => {
    const bytes = new TextEncoder().encode(JSON.stringify(obj));
    let binary = '';
    for (const b of bytes) binary += String.fromCharCode(b);
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  };

  const header = encodeBase64Url({ alg: 'HS256', typ: 'JWT' });
  const payload = encodeBase64Url({
    sub: 'usr_98421',
    name: 'Alex Chen',
    role: 'engineer',
    iss: 'https://auth.local.example',
    aud: 'dev-toolbox-client',
    iat: nowSec - 600,
    nbf: nowSec - 600,
    exp: nowSec + 7200,
    jti: 'tok_demo_local_01',
  });
  const demoSig = 'dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk';
  return `${header}.${payload}.${demoSig}`;
}

export function decodeBase64UrlToBytes(segment: string): Uint8Array {
  if (!/^[A-Za-z0-9\-_]+$/.test(segment)) {
    throw new Error('包含非法 Base64URL 字符');
  }
  const padded = segment
    .replace(/-/g, '+')
    .replace(/_/g, '/')
    .padEnd(Math.ceil(segment.length / 4) * 4, '=');

  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function decodeBase64UrlToUtf8(segment: string): string {
  const bytes = decodeBase64UrlToBytes(segment);
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
}

export function formatDurationCompact(deltaSeconds: number): string {
  const abs = Math.abs(Math.floor(deltaSeconds));
  const days = Math.floor(abs / 86400);
  const hours = Math.floor((abs % 86400) / 3600);
  const minutes = Math.floor((abs % 3600) / 60);
  const seconds = abs % 60;

  const parts: string[] = [];
  if (days > 0) parts.push(`${days}天`);
  if (hours > 0) parts.push(`${hours}小时`);
  if (minutes > 0) parts.push(`${minutes}分`);
  if (parts.length === 0 || (days === 0 && hours === 0)) {
    parts.push(`${seconds}秒`);
  }
  return parts.join(' ');
}

function toValidEpochDate(value: unknown): Date | null {
  if (typeof value !== 'number' || !Number.isFinite(value)) return null;
  const ms = value * 1000;
  if (Math.abs(ms) > 8.64e15) return null;
  const d = new Date(ms);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function getJwtTiming(
  { expDate, nbfDate, payload }: Pick<JwtDecodeResult, 'expDate' | 'nbfDate' | 'payload'>,
  nowMs: number,
): Pick<JwtDecodeResult, 'expiryStatus' | 'remainingText'> {
  if ((payload?.exp !== undefined && !expDate) || (payload?.nbf !== undefined && !nbfDate)) {
    return { expiryStatus: 'invalid-time', remainingText: 'exp 和 nbf 应为有效的秒级时间戳' };
  }
  if (expDate && nowMs >= expDate.getTime()) {
    const elapsed = Math.floor((nowMs - expDate.getTime()) / 1000);
    return { expiryStatus: 'expired', remainingText: `已过期 ${formatDurationCompact(elapsed)}` };
  }
  if (nbfDate && nowMs < nbfDate.getTime()) {
    const until = Math.ceil((nbfDate.getTime() - nowMs) / 1000);
    return { expiryStatus: 'not-yet-valid', remainingText: `将在 ${formatDurationCompact(until)} 后生效` };
  }
  if (expDate) {
    const remaining = Math.ceil((expDate.getTime() - nowMs) / 1000);
    return { expiryStatus: 'active', remainingText: `剩余 ${formatDurationCompact(remaining)}` };
  }
  return { expiryStatus: 'no-expiry', remainingText: '未包含 exp 字段' };
}

export function decodeJwtToken(rawInput: string, nowMs: number = Date.now()): JwtDecodeResult {
  const empty: JwtDecodeResult = {
    valid: false,
    error: null,
    header: null,
    payload: null,
    headerJson: '',
    payloadJson: '',
    signature: '',
    signatureBytes: 0,
    algorithm: null,
    tokenType: null,
    expiryStatus: 'no-expiry',
    expDate: null,
    iatDate: null,
    nbfDate: null,
    remainingText: '',
    standardClaims: [],
  };

  const cleaned = rawInput.trim().replace(/^Bearer\s+/i, '').trim();
  if (!cleaned) return empty;

  const parts = cleaned.split('.');
  if (parts.length !== 3) {
    return {
      ...empty,
      error: `JWT 必须由 3 段以 "." 分隔的 Base64URL 组成（当前检测到 ${parts.length} 段）`,
    };
  }

  const [rawHeader, rawPayload, rawSignature] = parts;
  if (!rawHeader || !rawPayload) {
    return {
      ...empty,
      error: 'JWT Header 或 Payload 段不能为空',
    };
  }

  let headerObj: Record<string, unknown>;
  try {
    const decodedHeader = decodeBase64UrlToUtf8(rawHeader);
    const parsed = parseJson(decodedHeader);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ...empty, error: 'JWT Header 必须为 JSON 对象' };
    }
    headerObj = parsed as Record<string, unknown>;
  } catch (err) {
    return {
      ...empty,
      error: `Header 解码失败：${err instanceof Error ? err.message : String(err)}`,
    };
  }

  let payloadObj: Record<string, unknown>;
  try {
    const decodedPayload = decodeBase64UrlToUtf8(rawPayload);
    const parsed = parseJson(decodedPayload);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ...empty, error: 'JWT Payload 必须为 JSON 对象' };
    }
    payloadObj = parsed as Record<string, unknown>;
  } catch (err) {
    return {
      ...empty,
      error: `Payload 解码失败：${err instanceof Error ? err.message : String(err)}`,
    };
  }

  let signatureBytes = 0;
  if (rawSignature) {
    try {
      signatureBytes = decodeBase64UrlToBytes(rawSignature).length;
    } catch {
      return { ...empty, error: 'Signature 段包含非法 Base64URL 字符' };
    }
  }

  const expDate = toValidEpochDate(payloadObj.exp);
  const iatDate = toValidEpochDate(payloadObj.iat);
  const nbfDate = toValidEpochDate(payloadObj.nbf);

  const standardClaims: JwtStandardClaim[] = [];
  for (const [key, meta] of Object.entries(STANDARD_CLAIM_LABELS)) {
    if (Object.prototype.hasOwnProperty.call(payloadObj, key)) {
      const val = payloadObj[key];
      let formattedValue = '';
      if (val && typeof val === 'object') {
        formattedValue = JSON.stringify(val);
      } else if (meta.isTimestamp) {
        const d = toValidEpochDate(val);
        formattedValue = d ? `${d.toLocaleString()} (${d.toISOString()})` : String(val);
      } else {
        formattedValue = String(val);
      }
      standardClaims.push({
        key,
        label: meta.label,
        rawValue: val,
        formattedValue,
        isTimestamp: Boolean(meta.isTimestamp),
      });
    }
  }

  return {
    valid: true,
    error: null,
    header: headerObj,
    payload: payloadObj,
    headerJson: JSON.stringify(headerObj, null, 2),
    payloadJson: JSON.stringify(payloadObj, null, 2),
    signature: rawSignature,
    signatureBytes,
    algorithm: typeof headerObj.alg === 'string' ? headerObj.alg : null,
    tokenType: typeof headerObj.typ === 'string' ? headerObj.typ : null,
    ...getJwtTiming({ expDate, nbfDate, payload: payloadObj }, nowMs),
    expDate,
    iatDate,
    nbfDate,
    standardClaims,
  };
}
