export interface RegexFlagsState {
  g: boolean;
  i: boolean;
  m: boolean;
  s: boolean;
}

export interface RegexMatchItem {
  id: number;
  fullMatch: string;
  start: number;
  end: number;
  groups: Array<{ index: number; value: string | undefined }>;
  namedGroups: Array<{ name: string; value: string | undefined }>;
}

export interface RegexSegment {
  text: string;
  isMatch: boolean;
  matchId?: number;
}

export interface RegexExecutionResult {
  valid: boolean;
  error: string | null;
  warning: string | null;
  matches: RegexMatchItem[];
  segments: RegexSegment[];
  truncated: boolean;
  durationMs: number;
}

export interface RegexPreset {
  id: string;
  name: string;
  pattern: string;
  flags: RegexFlagsState;
  sampleText: string;
}

export const REGEX_PRESETS: RegexPreset[] = [
  {
    id: 'email',
    name: '邮箱地址',
    pattern: '(?<user>[a-zA-Z0-9._%+-]+)@(?<domain>[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,})',
    flags: { g: true, i: true, m: false, s: false },
    sampleText: '联系我们: dev@toolbox.local, support.team+01@devbox.test 或无效邮箱 foo@bar',
  },
  {
    id: 'url',
    name: 'HTTP(S) 路径',
    pattern: '(?<scheme>https?):\\/\\/(?<host>[\\w.-]+)(?::(?<port>\\d+))?(?<path>\\/[^\\s]*)?',
    flags: { g: true, i: true, m: false, s: false },
    sampleText:
      '本地文档: http://localhost:8080/v2/guide?lang=zh\n开发服务: http://localhost:5173/dashboard',
  },
  {
    id: 'ipv4',
    name: 'IPv4 地址',
    pattern: '\\b(?:(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]?\\d)\\.){3}(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]?\\d)\\b',
    flags: { g: true, i: false, m: false, s: false },
    sampleText: '节点 IP: 192.168.1.10, 10.0.0.255, 无效地址 999.10.2.1 与 127.0.0.1',
  },
  {
    id: 'cn-phone',
    name: '中国大陆手机号',
    pattern: '(?<!\\d)1[3-9]\\d{9}(?!\\d)',
    flags: { g: true, i: false, m: false, s: false },
    sampleText: '示例号码: 13800138000, 带国家码: +86 13800138000, 非手机号 12345678901',
  },
  {
    id: 'iso-date',
    name: 'ISO 日期 (YYYY-MM-DD)',
    pattern: '(?<year>\\d{4})-(?<month>0[1-9]|1[0-2])-(?<day>0[1-9]|[12]\\d|3[01])',
    flags: { g: true, i: false, m: false, s: false },
    sampleText: '发布记录: 2026-12-27 (v1.0.0), 2026-01-15 (beta), 无效日期 2026-13-40',
  },
  {
    id: 'semver',
    name: '语义化版本 SemVer',
    pattern: 'v?(?<major>0|[1-9]\\d*)\\.(?<minor>0|[1-9]\\d*)\\.(?<patch>0|[1-9]\\d*)(?:-(?<pre>[0-9A-Za-z.-]+))?',
    flags: { g: true, i: false, m: false, s: false },
    sampleText: '依赖版本: v1.0.0, 2.14.3-rc.1, 0.21.1',
  },
];

const MAX_MATCHES = 500;
const MAX_TEXT_LENGTH_FOR_RISKY = 2000;
const MAX_EXEC_MS = 120;

export function detectHighRiskRegex(pattern: string): string | null {
  const nestedQuantifier = /\((?:[^()\\]|\\.)*[+*](?:[^()\\]|\\.)*\)\s*(?:[+*]|\{\s*\d+\s*,)/;
  const overlappingAlt = /\((?:[^()\\]|\\.)*\|(?:[^()\\]|\\.)*\)\s*(?:[+*]|\{\s*\d{2,})/;
  if (nestedQuantifier.test(pattern)) {
    return '检测到嵌套量词（如 (a+)+），存在指数级回溯 (ReDoS) 风险。为防止浏览器卡死，已启用安全保护。';
  }
  if (overlappingAlt.test(pattern)) {
    return '检测到带重复量词的分组分支，长文本下可能触发高耗时回溯。';
  }
  return null;
}

export function buildFlagsString(flags: RegexFlagsState): string {
  return `${flags.g ? 'g' : ''}${flags.i ? 'i' : ''}${flags.m ? 'm' : ''}${flags.s ? 's' : ''}`;
}

export function executeRegex(
  pattern: string,
  flags: RegexFlagsState,
  text: string,
): RegexExecutionResult {
  const startTime = performance.now();

  if (!pattern) {
    return {
      valid: true,
      error: null,
      warning: null,
      matches: [],
      segments: text ? [{ text, isMatch: false }] : [],
      truncated: false,
      durationMs: 0,
    };
  }

  const riskWarning = detectHighRiskRegex(pattern);
  if (riskWarning && text.length > MAX_TEXT_LENGTH_FOR_RISKY) {
    return {
      valid: false,
      error: `已拦截高风险正则对超长文本（>${MAX_TEXT_LENGTH_FOR_RISKY} 字符）的执行，请简化量词或缩短测试文本。`,
      warning: riskWarning,
      matches: [],
      segments: text ? [{ text, isMatch: false }] : [],
      truncated: false,
      durationMs: performance.now() - startTime,
    };
  }

  const flagStr = buildFlagsString(flags);
  let regex: RegExp;
  try {
    regex = new RegExp(pattern, flagStr);
  } catch (err) {
    return {
      valid: false,
      error: err instanceof Error ? err.message : String(err),
      warning: riskWarning,
      matches: [],
      segments: text ? [{ text, isMatch: false }] : [],
      truncated: false,
      durationMs: performance.now() - startTime,
    };
  }

  if (!text) {
    return {
      valid: true,
      error: null,
      warning: riskWarning,
      matches: [],
      segments: [],
      truncated: false,
      durationMs: performance.now() - startTime,
    };
  }

  const matches: RegexMatchItem[] = [];
  let truncated = false;

  if (flags.g) {
    let m: RegExpExecArray | null;
    let guardSteps = 0;

    while ((m = regex.exec(text)) !== null) {
      guardSteps += 1;
      if (matches.length >= MAX_MATCHES || performance.now() - startTime > MAX_EXEC_MS) {
        truncated = true;
        break;
      }

      const start = m.index;
      const fullMatch = m[0];
      const end = start + fullMatch.length;

      matches.push({
        id: matches.length + 1,
        fullMatch,
        start,
        end,
        groups: m.slice(1).map((val, idx) => ({ index: idx + 1, value: val })),
        namedGroups: m.groups
          ? Object.entries(m.groups).map(([name, value]) => ({ name, value }))
          : [],
      });

      if (fullMatch.length === 0) {
        if (regex.lastIndex >= text.length) break;
        regex.lastIndex += 1;
      }

      if (guardSteps > MAX_MATCHES + 50) {
        truncated = true;
        break;
      }
    }
  } else {
    const m = regex.exec(text);
    if (m) {
      const start = m.index;
      const fullMatch = m[0];
      matches.push({
        id: 1,
        fullMatch,
        start,
        end: start + fullMatch.length,
        groups: m.slice(1).map((val, idx) => ({ index: idx + 1, value: val })),
        namedGroups: m.groups
          ? Object.entries(m.groups).map(([name, value]) => ({ name, value }))
          : [],
      });
    }
  }

  const segments: RegexSegment[] = [];
  let cursor = 0;
  for (const item of matches) {
    if (item.start > cursor) {
      segments.push({ text: text.slice(cursor, item.start), isMatch: false });
    }
    if (item.end > item.start) {
      segments.push({
        text: text.slice(item.start, item.end),
        isMatch: true,
        matchId: item.id,
      });
    } else {
      segments.push({ text: '', isMatch: true, matchId: item.id });
    }
    cursor = Math.max(cursor, item.end);
  }
  if (cursor < text.length) {
    segments.push({ text: text.slice(cursor), isMatch: false });
  }

  return {
    valid: true,
    error: null,
    warning: truncated
      ? `匹配结果过多或耗时超过阈值，仅展示前 ${matches.length} 条匹配。`
      : riskWarning,
    matches,
    segments,
    truncated,
    durationMs: performance.now() - startTime,
  };
}
