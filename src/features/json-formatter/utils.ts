import { formatBytes, getUtf8ByteLength } from '@/lib/utils';
import { parseJson } from '@/lib/parseJson';

export type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [key: string]: JsonValue };

export interface JsonErrorLocation {
  message: string;
  line: number | null;
  column: number | null;
  position: number | null;
  snippet: string | null;
}

export interface JsonParseResult {
  valid: boolean;
  value: JsonValue | null;
  error: JsonErrorLocation | null;
}

export interface TextStats {
  chars: number;
  bytes: number;
  formattedBytes: string;
  lines: number;
}

export const SAMPLE_JSON = `{
  "service": "dev-toolbox",
  "version": "1.0.0",
  "privacy": {
    "localOnly": true,
    "telemetry": false,
    "persistence": ["theme", "favorites", "recentTools"]
  },
  "modules": [
    { "id": "json-formatter", "enabled": true, "latencyMs": 0.4 },
    { "id": "jwt-decoder", "enabled": true, "latencyMs": 0.2 }
  ],
  "metadata": null
}`;

function offsetToLineColumn(text: string, offset: number): { line: number; column: number } {
  const safeOffset = Math.max(0, Math.min(offset, text.length));
  let line = 1;
  let column = 1;
  for (let i = 0; i < safeOffset; i += 1) {
    if (text[i] === '\n') {
      line += 1;
      column = 1;
    } else {
      column += 1;
    }
  }
  return { line, column };
}

function buildErrorSnippet(text: string, line: number): string | null {
  const lines = text.split(/\r?\n/);
  const target = lines[line - 1];
  if (typeof target !== 'string') return null;
  return target.length > 120 ? `${target.slice(0, 120)}...` : target;
}

export function extractJsonErrorLocation(input: string, err: unknown): JsonErrorLocation {
  const rawMessage = err instanceof Error ? err.message : String(err);

  // Pattern 1: V8/Node/Chrome "at position 123 (line 4 column 5)" or "at position 123"
  const lineColMatch = rawMessage.match(/line\s+(\d+)\s+column\s+(\d+)/i);
  const posMatch = rawMessage.match(/position\s+(\d+)/i);

  let line: number | null = lineColMatch ? Number(lineColMatch[1]) : null;
  let column: number | null = lineColMatch ? Number(lineColMatch[2]) : null;
  const position: number | null = posMatch ? Number(posMatch[1]) : null;

  if (line === null && position !== null && Number.isFinite(position)) {
    const computed = offsetToLineColumn(input, position);
    line = computed.line;
    column = computed.column;
  }

  return {
    message: rawMessage,
    line,
    column,
    position,
    snippet: line !== null ? buildErrorSnippet(input, line) : null,
  };
}

export function parseJsonSafe(input: string): JsonParseResult {
  const trimmed = input.trim();
  if (!trimmed) {
    return { valid: false, value: null, error: null };
  }

  try {
    const parsed = parseJson(input) as JsonValue;
    return { valid: true, value: parsed, error: null };
  } catch (err) {
    return {
      valid: false,
      value: null,
      error: extractJsonErrorLocation(input, err),
    };
  }
}

export function formatJson(
  input: string,
  indent: 2 | 4 = 2,
): { output: string; parsed: JsonValue | null; error: JsonErrorLocation | null } {
  const res = parseJsonSafe(input);
  if (!res.valid) {
    return { output: '', parsed: null, error: res.error };
  }
  return {
    output: JSON.stringify(res.value, null, indent),
    parsed: res.value,
    error: null,
  };
}

export function minifyJson(
  input: string,
): { output: string; parsed: JsonValue | null; error: JsonErrorLocation | null } {
  const res = parseJsonSafe(input);
  if (!res.valid) {
    return { output: '', parsed: null, error: res.error };
  }
  return {
    output: JSON.stringify(res.value),
    parsed: res.value,
    error: null,
  };
}

export function computeTextStats(text: string): TextStats {
  if (!text) {
    return { chars: 0, bytes: 0, formattedBytes: '0 B', lines: 0 };
  }
  const bytes = getUtf8ByteLength(text);
  const lines = text.split(/\r?\n/).length;
  return {
    chars: text.length,
    bytes,
    formattedBytes: formatBytes(bytes),
    lines,
  };
}
