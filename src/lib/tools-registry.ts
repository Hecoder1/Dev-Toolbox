import type { ToolCategory, ToolDefinition, ToolId } from '@/types/tool';

export const APP_VERSION = 'v1.0.0';

export const TOOLS_REGISTRY: ToolDefinition[] = [
  {
    id: 'json-formatter',
    name: 'JSON Formatter',
    cnName: 'JSON 格式化与校验',
    shortDescription: 'Format, minify, validate, and inspect JSON with tree view.',
    description:
      '格式化、压缩、语法校验与错误定位，支持 2/4 空格缩进、树形视图、文件导入及大小统计。',
    category: 'Data & JSON',
    keywords: ['json', 'format', 'pretty', 'minify', 'validate', 'tree', '格式化', '压缩', '校验'],
    shortcut: '1',
    iconName: 'Braces',
  },
  {
    id: 'json-diff',
    name: 'JSON Diff',
    cnName: 'JSON 差异对比',
    shortDescription: 'Compare two JSON payloads side by side with path-level diff.',
    description:
      '自动对比两份 JSON，精确识别新增、删除与修改字段，支持路径定位、仅查看差异与嵌套数组边界处理。',
    category: 'Data & JSON',
    keywords: ['json', 'diff', 'compare', 'patch', '对比', '差异', '比较'],
    shortcut: '2',
    iconName: 'GitCompareArrows',
  },
  {
    id: 'timestamp',
    name: 'Timestamp',
    cnName: '时间戳转换',
    shortDescription: 'Convert Unix timestamps (s/ms) and dates across UTC & local timezones.',
    description:
      '自动识别秒级与毫秒级 Unix 时间戳，支持 UTC、本地时区、ISO 8601 格式互转与实时时钟。',
    category: 'Time & Auth',
    keywords: ['timestamp', 'unix', 'epoch', 'date', 'utc', 'iso', '时间戳', '日期', '时区'],
    shortcut: '3',
    iconName: 'Clock',
  },
  {
    id: 'jwt-decoder',
    name: 'JWT Decoder',
    cnName: 'JWT 本地解析',
    shortDescription: 'Inspect JWT Header, Payload, Signature, and claim expiration locally.',
    description:
      '纯本地解码 JWT Header、Payload 与 Signature，自动识别 exp / iat / nbf 状态与剩余有效期。',
    category: 'Time & Auth',
    keywords: ['jwt', 'token', 'bearer', 'auth', 'decode', 'claims', 'base64', '令牌', '解析'],
    shortcut: '4',
    iconName: 'KeyRound',
  },
  {
    id: 'regex-tester',
    name: 'Regex Tester',
    cnName: '正则表达式测试',
    shortDescription: 'Test patterns live with match highlights, capture groups, and safety guards.',
    description:
      '实时高亮正则匹配结果、位置与捕获组，内置常用正则模板，具备零长度匹配与高风险正则保护。',
    category: 'Text & Web',
    keywords: ['regex', 'regexp', 'match', 'pattern', 'group', '正则', '匹配', '捕获组'],
    shortcut: '5',
    iconName: 'Regex',
  },
  {
    id: 'url-encoder',
    name: 'URL Encoder',
    cnName: 'URL 编解码与参数解析',
    shortDescription: 'Encode/decode URI components and parse query strings into key-value tables.',
    description:
      '支持 encodeURI / encodeURIComponent 双向转换、中文 URL 编解码、Query String 格式化与参数表格解析。',
    category: 'Text & Web',
    keywords: ['url', 'uri', 'encode', 'decode', 'query', 'params', '编码', '解码', '参数'],
    shortcut: '6',
    iconName: 'Link2',
  },
];

export const TOOL_CATEGORIES: ToolCategory[] = ['Data & JSON', 'Time & Auth', 'Text & Web'];

export function getToolById(id: ToolId): ToolDefinition {
  const found = TOOLS_REGISTRY.find((t) => t.id === id);
  if (!found) {
    throw new Error(`Unknown tool id: ${id}`);
  }
  return found;
}
