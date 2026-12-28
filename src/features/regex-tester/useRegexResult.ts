import { useEffect, useState } from 'react';
import type { RegexExecutionResult, RegexFlagsState } from './utils';

const TIMEOUT_MS = 1000;
const pending: RegexExecutionResult = {
  valid: false, error: null, warning: null, matches: [], segments: [],
  truncated: false, durationMs: 0,
};

export function useRegexResult(pattern: string, flags: RegexFlagsState, text: string) {
  const [result, setResult] = useState(pending);

  useEffect(() => {
    setResult(pending);
    let worker: Worker | undefined;
    let timeout: number | undefined;

    const stop = () => {
      window.clearTimeout(timeout);
      worker?.terminate();
      worker = undefined;
    };

    const fail = (error: string) => {
      stop();
      setResult({ ...pending, error, segments: [{ text, isMatch: false }] });
    };

    // A single RegExp.exec() can block indefinitely. Only the parent can interrupt it.
    const debounce = window.setTimeout(() => {
      try {
        worker = new Worker(new URL('./regex.worker.ts', import.meta.url), { type: 'module' });
        worker.onmessage = ({ data }: MessageEvent<RegexExecutionResult>) => {
          stop();
          setResult(data);
        };
        worker.onerror = () => fail('正则匹配失败，请检查表达式或重试。');
        worker.onmessageerror = () => fail('无法读取匹配结果，请缩短测试文本。');
        timeout = window.setTimeout(() => {
          fail('正则匹配超时，已停止执行。请简化表达式或缩短测试文本。');
        }, TIMEOUT_MS);
        worker.postMessage({ pattern, flags, text });
      } catch {
        fail('无法启动正则匹配，请检查浏览器是否支持 Web Worker。');
      }
    }, 100);

    return () => {
      window.clearTimeout(debounce);
      stop();
    };
  }, [pattern, flags, text]);

  return { result, isPending: result === pending };
}
