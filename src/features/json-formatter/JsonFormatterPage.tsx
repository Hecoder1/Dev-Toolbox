import { useMemo, useRef, useState } from 'react';
import {
  Braces,
  Minimize2,
  ArrowLeftRight,
  Trash2,
  Upload,
  CheckCircle2,
  AlertCircle,
  FileJson,
} from 'lucide-react';
import { ToolHeader } from '@/components/common/ToolHeader';
import { CopyButton } from '@/components/common/CopyButton';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorBanner } from '@/components/common/ErrorBanner';
import { CodeEditor } from '@/components/editor/CodeEditor';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { SegmentedTabs } from '@/components/ui/tabs';
import { useToast } from '@/hooks/useToast';
import { JsonTreeView } from './JsonTreeView';
import {
  SAMPLE_JSON,
  computeTextStats,
  parseJsonSafe,
} from './utils';

type OutputMode = 'formatted' | 'minified' | 'tree';

export function JsonFormatterPage() {
  const [input, setInput] = useState(SAMPLE_JSON);
  const [indent, setIndent] = useState<2 | 4>(2);
  const [outputMode, setOutputMode] = useState<OutputMode>('formatted');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const parsed = useMemo(() => parseJsonSafe(input), [input]);

  const resultText = useMemo(() => {
    if (!parsed.valid) return '';
    return JSON.stringify(parsed.value, null, outputMode === 'minified' ? 0 : indent);
  }, [parsed, indent, outputMode]);

  const inputStats = useMemo(() => computeTextStats(input), [input]);
  const outputStats = useMemo(() => computeTextStats(resultText), [resultText]);

  const handleFormatAction = () => {
    setOutputMode('formatted');
    if (!input.trim()) return;
    if (parsed.error) {
      toast({ title: 'JSON 校验未通过', description: parsed.error.message, variant: 'error' });
    } else {
      toast({ title: `已按 ${indent} 空格格式化`, variant: 'success' });
    }
  };

  const handleMinifyAction = () => {
    setOutputMode('minified');
    if (!input.trim()) return;
    if (parsed.error) {
      toast({ title: 'JSON 校验未通过', description: parsed.error.message, variant: 'error' });
    } else {
      toast({ title: '已压缩为单行 JSON', variant: 'success' });
    }
  };

  const handleSwap = () => {
    if (!resultText) {
      toast({ title: '当前没有可交换的有效输出', variant: 'error' });
      return;
    }
    setInput(resultText);
    toast({ title: '已将输出结果回填到输入区', variant: 'success' });
  };

  const handleClear = () => {
    setInput('');
    toast({ title: '已清空内容' });
  };

  const handleImportFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      toast({ title: '文件过大', description: '请导入 10 MB 以内的 JSON 文件', variant: 'error' });
      event.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      setInput(content);
      toast({ title: `已导入 ${file.name}`, variant: 'success' });
    };
    reader.onerror = () => {
      toast({ title: '读取文件失败', variant: 'error' });
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  return (
    <div className="flex h-full flex-col">
      <ToolHeader
        toolId="json-formatter"
        actions={
          <>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,.txt,application/json,text/plain"
              className="hidden"
              onChange={handleImportFile}
            />
            <Button variant="secondary" size="sm" onClick={() => fileInputRef.current?.click()}>
              <Upload className="h-3.5 w-3.5" />
              导入文件
            </Button>
            <Button variant="secondary" size="sm" onClick={() => setInput(SAMPLE_JSON)}>
              加载示例
            </Button>
            <Button variant="secondary" size="sm" onClick={handleSwap} disabled={!resultText}>
              <ArrowLeftRight className="h-3.5 w-3.5" />
              交换输入输出
            </Button>
            <Button variant="ghost" size="sm" onClick={handleClear} disabled={!input}>
              <Trash2 className="h-3.5 w-3.5" />
              清空
            </Button>
          </>
        }
      />

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-border bg-bg-surface/60 px-4 py-2 sm:px-6">
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="primary" size="xs" onClick={handleFormatAction}>
            <Braces className="h-3.5 w-3.5" />
            格式化
          </Button>
          <Button variant="secondary" size="xs" onClick={handleMinifyAction}>
            <Minimize2 className="h-3.5 w-3.5" />
            压缩
          </Button>

          <div className="h-4 w-px bg-border mx-0.5" />

          <SegmentedTabs
            value={String(indent)}
            onChange={(v) => setIndent(v === '4' ? 4 : 2)}
            options={[
              { value: '2', label: '2 空格' },
              { value: '4', label: '4 空格' },
            ]}
          />

          <SegmentedTabs<OutputMode>
            value={outputMode}
            onChange={setOutputMode}
            options={[
              { value: 'formatted', label: '代码视图' },
              { value: 'minified', label: '压缩视图' },
              { value: 'tree', label: '树形视图' },
            ]}
          />
        </div>

        <div className="flex items-center gap-2">
          {input.trim() ? (
            parsed.valid ? (
              <Badge variant="success">
                <CheckCircle2 className="h-3 w-3" />
                JSON 有效
              </Badge>
            ) : (
              <Badge variant="danger">
                <AlertCircle className="h-3 w-3" />
                校验失败
                {parsed.error?.line ? ` · 第 ${parsed.error.line} 行` : ''}
              </Badge>
            )
          ) : (
            <Badge variant="neutral">等待输入</Badge>
          )}
          <CopyButton value={resultText} label="复制结果" size="xs" />
        </div>
      </div>

      {/* Error Location Banner */}
      {parsed.error && (
        <div className="px-4 pt-3 sm:px-6">
          <ErrorBanner
            title={
              parsed.error.line !== null
                ? `JSON 语法错误（第 ${parsed.error.line} 行，第 ${parsed.error.column ?? 1} 列）`
                : 'JSON 解析失败'
            }
            detail={
              parsed.error.snippet
                ? `${parsed.error.message}  |  片段: ${parsed.error.snippet}`
                : parsed.error.message
            }
          />
        </div>
      )}

      {/* Split Workspace */}
      <div className="grid flex-1 min-h-0 grid-cols-1 gap-3 p-4 sm:px-6 lg:grid-cols-2">
        {/* Left: Input */}
        <div className="flex min-h-[280px] flex-col gap-1.5">
          <div className="flex items-center justify-between text-2xs text-fg-muted">
            <span className="font-medium text-fg-secondary">输入 JSON</span>
            <span className="font-mono">
              {inputStats.chars} 字符 · {inputStats.formattedBytes} · {inputStats.lines} 行
            </span>
          </div>
          <div className="flex-1 min-h-0">
            <CodeEditor
              value={input}
              onChange={setInput}
              language="json"
              placeholder="在此粘贴或输入 JSON 数据，支持直接导入本地 .json 文件..."
            />
          </div>
        </div>

        {/* Right: Output */}
        <div className="flex min-h-[280px] flex-col gap-1.5">
          <div className="flex items-center justify-between text-2xs text-fg-muted">
            <span className="font-medium text-fg-secondary">
              {outputMode === 'tree'
                ? '树形视图 (Tree View)'
                : outputMode === 'minified'
                  ? '压缩结果 (Minified)'
                  : `格式化结果 (${indent} 空格)`}
            </span>
            <span className="font-mono">
              {outputStats.chars} 字符 · {outputStats.formattedBytes} · {outputStats.lines} 行
            </span>
          </div>
          <div className="flex-1 min-h-0">
            {!input.trim() ? (
              <div className="h-full rounded-md border border-border bg-bg-surface">
                <EmptyState
                  icon={<FileJson className="h-5 w-5" />}
                  title="输入 JSON 以开始格式化与校验"
                  description="支持实时语法校验、行列错误定位、2/4 空格缩进、压缩与交互式树形视图。"
                  action={
                    <Button variant="secondary" size="xs" onClick={() => setInput(SAMPLE_JSON)}>
                      载入示例 JSON
                    </Button>
                  }
                />
              </div>
            ) : !parsed.valid ? (
              <div className="h-full rounded-md border border-border bg-bg-surface">
                <EmptyState
                  icon={<AlertCircle className="h-5 w-5 text-status-danger" />}
                  title="无法生成输出"
                  description="请根据提示修改左侧 JSON，结果将自动更新。"
                />
              </div>
            ) : outputMode === 'tree' ? (
              <JsonTreeView data={parsed.value} />
            ) : (
              <CodeEditor value={resultText} language="json" readOnly />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
