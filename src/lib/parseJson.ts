// JSON.parse can accept more nesting than stringify, tree rendering and diffing can handle.
const MAX_DEPTH = 512;

export function parseJson(input: string): unknown {
  const value: unknown = JSON.parse(input);
  if (input.length <= MAX_DEPTH * 2) return value;

  let depth = 0;
  let inString = false;
  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (ch === '"') {
      inString = !inString;
    } else if (inString) {
      if (ch === '\\') i++;
    } else if (ch === '[' || ch === '{') {
      if (++depth > MAX_DEPTH) {
        throw new RangeError('JSON 嵌套过深，最多支持 ' + MAX_DEPTH + ' 层');
      }
    } else if (ch === ']' || ch === '}') {
      depth--;
    }
  }
  return value;
}
