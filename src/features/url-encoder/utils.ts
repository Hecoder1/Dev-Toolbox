export type UrlCodecMode = 'encodeURIComponent' | 'decodeURIComponent' | 'encodeURI' | 'decodeURI';

export interface UrlTransformResult {
  valid: boolean;
  output: string;
  error: string | null;
}

export interface QueryParamRow {
  index: number;
  key: string;
  value: string;
  encodedPair: string;
}

export interface ParsedUrlInfo {
  valid: boolean;
  isFullUrl: boolean;
  protocol: string;
  host: string;
  pathname: string;
  hash: string;
  rawQuery: string;
  formattedQuery: string;
  rebuiltUrl: string;
  params: QueryParamRow[];
  error: string | null;
}

export const SAMPLE_URL =
  'http://localhost:8080/v2/search?q=开发百宝箱&tag=offline%20first&tag=privacy&redirect=%2Fhome#results';

export function transformUrlText(input: string, mode: UrlCodecMode): UrlTransformResult {
  if (!input) {
    return { valid: true, output: '', error: null };
  }

  try {
    switch (mode) {
      case 'encodeURIComponent':
        return { valid: true, output: encodeURIComponent(input), error: null };
      case 'decodeURIComponent':
        return { valid: true, output: decodeURIComponent(input), error: null };
      case 'encodeURI':
        return { valid: true, output: encodeURI(input), error: null };
      case 'decodeURI':
        return { valid: true, output: decodeURI(input), error: null };
    }
  } catch (err) {
    return {
      valid: false,
      output: '',
      error:
        err instanceof URIError
          ? '包含非法或不完整的百分号转义序列（例如孤立的 % 或截断的 UTF-8 字节）'
          : err instanceof Error
            ? err.message
            : String(err),
    };
  }
}

function safeDecodeQueryPart(raw: string): string {
  const withSpaces = raw.replace(/\+/g, ' ');
  return decodeURIComponent(withSpaces);
}

export function parseUrlAndQuery(input: string): ParsedUrlInfo {
  const empty: ParsedUrlInfo = {
    valid: false,
    isFullUrl: false,
    protocol: '',
    host: '',
    pathname: '',
    hash: '',
    rawQuery: '',
    formattedQuery: '',
    rebuiltUrl: '',
    params: [],
    error: null,
  };

  const trimmed = input.trim();
  if (!trimmed) return empty;

  let isFullUrl = false;
  let protocol = '';
  let host = '';
  let pathname = '';
  let hash = '';
  let rawQuery = '';

  const hasScheme = /^[a-zA-Z][a-zA-Z\d+\-.]*:\/\//.test(trimmed);

  if (hasScheme) {
    try {
      const parsed = new URL(trimmed);
      isFullUrl = true;
      protocol = parsed.protocol;
      host = parsed.host;
      pathname = parsed.pathname;
      hash = parsed.hash;
      rawQuery = parsed.search.startsWith('?') ? parsed.search.slice(1) : parsed.search;
    } catch {
      return { ...empty, error: 'URL 格式无效，请检查协议、主机名或特殊字符' };
    }
  } else {
    const hashIdx = trimmed.indexOf('#');
    const withoutHash = hashIdx >= 0 ? trimmed.slice(0, hashIdx) : trimmed;
    hash = hashIdx >= 0 ? trimmed.slice(hashIdx) : '';

    const qIdx = withoutHash.indexOf('?');
    if (qIdx >= 0) {
      pathname = withoutHash.slice(0, qIdx);
      rawQuery = withoutHash.slice(qIdx + 1);
    } else if (withoutHash.includes('=')) {
      rawQuery = withoutHash;
    } else {
      pathname = withoutHash;
      rawQuery = '';
    }
  }

  const params: QueryParamRow[] = [];
  if (rawQuery) {
    const pairs = rawQuery.split('&').filter((segment) => segment.length > 0);
    for (let i = 0; i < pairs.length; i += 1) {
      const pair = pairs[i];
      const eqIdx = pair.indexOf('=');
      const rawKey = eqIdx >= 0 ? pair.slice(0, eqIdx) : pair;
      const rawVal = eqIdx >= 0 ? pair.slice(eqIdx + 1) : '';
      try {
        const key = safeDecodeQueryPart(rawKey);
        const value = safeDecodeQueryPart(rawVal);
        params.push({
          index: i + 1,
          key,
          value,
          encodedPair: `${encodeURIComponent(key)}=${encodeURIComponent(value)}`,
        });
      } catch {
        return {
          ...empty,
          error: `参数 "${pair}" 包含非法百分号编码，无法解码`,
        };
      }
    }
  }

  const formattedQuery = params.map((p) => `${p.key} = ${p.value}`).join('\n');
  const encodedQuery = params.map((p) => p.encodedPair).join('&');
  const basePart = isFullUrl ? `${protocol}//${host}${pathname}` : pathname;
  const rebuiltUrl = `${basePart}${encodedQuery ? `?${encodedQuery}` : ''}${hash}`;

  return {
    valid: true,
    isFullUrl,
    protocol,
    host,
    pathname,
    hash,
    rawQuery,
    formattedQuery,
    rebuiltUrl,
    params,
    error: null,
  };
}
