import { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  Trash2,
  GitCompareArrows,
  CheckCircle2,
  Search,
  Copy,
} from 'lucide-react';
import { ToolHeader } from '@/components/common/ToolHeader';
import { CopyButton } from '@/components/common/CopyButton';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorBanner } from '@/components/common/ErrorBanner';
import { CodeEditor } from '@/components/editor/CodeEditor';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { parseJsonSafe } from '@/features/json-formatter/utils';
import { copyToClipboard } from '@/lib/clipboard';
import { useToast } from '@/hooks/useToast';
import { cn } from '@/lib/utils';
import {
  SAMPLE_DIFF_LEFT,
  SAMPLE_DIFF_RIGHT,
  diffJsonValues,
  formatDiffValue,
  serializeDiffReport,
  type DiffKind,
} from './utils';

const KIND_META: Record<
  DiffKind,
  { label: string; badge: 'success' | 'danger' | 'warning' | 'neutral'; rowBg: string }
> = {
  added: {
    label: '新增',
    badge: 'success',
    rowBg: 'bg-status-success/[0.06]',
  },
  removed: {
    label: '删除',
    badge: 'danger',
    rowBg: 'bg-status-danger/[0.06]',
  },
  modified: {
    label: '修改',
    badge: 'warning',
    rowBg: 'bg-status-warning/[0.07]',
  },
  unchanged: {
    label: '相同',
    badge: 'neutral',
    rowBg: '',
  },
};

export function JsonDiffPage() {
  const [leftInput, setLeftInput] = useState(SAMPLE_DIFF_LEFT);
  const [rightInput, setRightInput] = useState(SAMPLE_DIFF_RIGHT);
  const [onlyDiffs, setOnlyDiffs] = useState(true);
  const [pathFilter, setPathFilter] = useState('');
  const { toast } = useToast();

  const leftParsed = useMemo(() => parseJsonSafe(leftInput), [leftInput]);
  const rightParsed = useMemo(() => parseJsonSafe(rightInput), [rightInput]);

  const diffResult = useMemo(() => {
    if (!leftParsed.valid || !rightParsed.valid) return null;
    return diffJsonValues(leftParsed.value, rightParsed.value);
  }, [leftParsed, rightParsed]);

  const visibleItems = useMemo(() => {
    if (!diffResult) return [];
    const q = pathFilter.trim().toLowerCase();
    return diffResult.items.filter((item) => {
      if (onlyDiffs && item.kind === 'unchanged') return false;
      if (q && !item.path.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [diffResult, onlyDiffs, pathFilter]);

  const reportText = useMemo(() => {
    if (!diffResult) return '';
    return serializeDiffReport(diffResult, onlyDiffs);
  }, [diffResult, onlyDiffs]);

  const handleSwap = () => {
    setLeftInput(rightInput);
    setRightInput(leftInput);
    toast({ title: '已交换左右 JSON 数据', variant: 'success' });
  };

  const handleClear = () => {
    setLeftInput('');
    setRightInput('');
    setPathFilter('');
    toast({ title: '已清空双侧输入' });
  };

  const handleLoadSample = () => {
    setLeftInput(SAMPLE_DIFF_LEFT);
    setRightInput(SAMPLE_DIFF_RIGHT);
  };

  const handleCopyPath = async (path: string) => {
    const ok = await copyToClipboard(path);
    if (ok) toast({ title: `已复制路径 ${path}`, variant: 'success' });
  };

  return (
    <div className="flex h-full flex-col">
      <ToolHeader
        toolId="json-diff"
        actions={
          <>
            <Button variant="secondary" size="sm" onClick={handleLoadSample}>
              加载示例
            </Button>
            <Button variant="secondary" size="sm" onClick={handleSwap}>
              <ArrowLeftRight className="h-3.5 w-3.5" />
              交换左右
            </Button>
            <CopyButton value={reportText} label="复制对比结果" size="sm" />
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClear}
              disabled={!leftInput && !rightInput}
            >
              <Trash2 className="h-3.5 w-3.5" />
              清空
            </Button>
          </>
        }
      />

      <div className="flex-1 overflow-y-auto p-4 sm:px-6 space-y-4">
        {/* Dual JSON Editors */}
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-2xs">
              <span className="font-medium text-fg-secondary">原始 JSON (Left / Before)</span>
              {leftInput.trim() && (
                <Badge variant={leftParsed.valid ? 'success' : 'danger'}>
                  {leftParsed.valid ? '有效' : '解析失败'}
                </Badge>
              )}
            </div>
            <CodeEditor
              value={leftInput}
              onChange={setLeftInput}
              language="json"
              minHeight="220px"
              className="max-h-[280px]"
              placeholder="粘贴基准 JSON..."
            />
            {leftParsed.error && (
              <ErrorBanner
                title="左侧 JSON 解析失败"
                detail={leftParsed.error.message}
              />
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-2xs">
              <span className="font-medium text-fg-secondary">目标 JSON (Right / After)</span>
              {rightInput.trim() && (
                <Badge variant={rightParsed.valid ? 'success' : 'danger'}>
                  {rightParsed.valid ? '有效' : '解析失败'}
                </Badge>
              )}
            </div>
            <CodeEditor
              value={rightInput}
              onChange={setRightInput}
              language="json"
              minHeight="220px"
              className="max-h-[280px]"
              placeholder="粘贴待比较 JSON..."
            />
            {rightParsed.error && (
              <ErrorBanner
                title="右侧 JSON 解析失败"
                detail={rightParsed.error.message}
              />
            )}
          </div>
        </div>

        {/* Diff Controls & Summary */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-bg-surface px-4 py-2.5">
          <div className="flex flex-wrap items-center gap-2">
            {diffResult ? (
              <>
                <Badge variant="success">+{diffResult.summary.added} 新增</Badge>
                <Badge variant="danger">-{diffResult.summary.removed} 删除</Badge>
                <Badge variant="warning">~{diffResult.summary.modified} 修改</Badge>
                <Badge variant="neutral">{diffResult.summary.unchanged} 相同</Badge>
              </>
            ) : (
              <span className="text-xs text-fg-muted">输入两份有效 JSON 后自动对比</span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative w-48 sm:w-60">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-fg-muted" />
              <Input
                value={pathFilter}
                onChange={(e) => setPathFilter(e.target.value)}
                placeholder="按路径过滤，如 $.limits"
                className="h-7 pl-8 text-2xs font-mono"
              />
            </div>
            <Switch
              id="only-diffs"
              checked={onlyDiffs}
              onCheckedChange={setOnlyDiffs}
              label="仅查看差异"
            />
          </div>
        </div>

        {/* Side-by-side Diff Table */}
        <div className="overflow-hidden rounded-lg border border-border bg-bg-surface">
          {!diffResult ? (
            <EmptyState
              icon={<GitCompareArrows className="h-5 w-5" />}
              title="等待有效的双侧 JSON"
              description="请在上方左右编辑器中分别输入有效的 JSON，系统会自动计算路径级差异。"
              action={
                <Button variant="secondary" size="xs" onClick={handleLoadSample}>
                  加载对比示例
                </Button>
              }
            />
          ) : visibleItems.length === 0 ? (
            <EmptyState
              icon={<CheckCircle2 className="h-5 w-5 text-status-success" />}
              title={
                pathFilter
                  ? '没有匹配当前路径过滤条件的节点'
                  : '两份 JSON 内容完全一致'
              }
              description={
                pathFilter
                  ? '尝试清空路径搜索关键词或关闭「仅查看差异」。'
                  : '未检测到任何新增、删除或修改字段。'
              }
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-border bg-bg-sidebar text-2xs uppercase tracking-wider text-fg-muted">
                    <th className="w-20 px-3 py-2 font-medium">状态</th>
                    <th className="min-w-[180px] px-3 py-2 font-medium">JSON Path</th>
                    <th className="min-w-[220px] px-3 py-2 font-medium">左侧 (Before)</th>
                    <th className="min-w-[220px] px-3 py-2 font-medium">右侧 (After)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {visibleItems.map((item) => {
                    const meta = KIND_META[item.kind];
                    return (
                      <tr key={item.path} className={cn('align-top', meta.rowBg)}>
                        <td className="px-3 py-2">
                          <Badge variant={meta.badge}>{meta.label}</Badge>
                        </td>
                        <td className="px-3 py-2">
                          <button
                            type="button"
                            onClick={() => void handleCopyPath(item.path)}
                            title="点击复制 JSONPath"
                            className="group inline-flex items-center gap-1.5 font-mono text-2xs text-fg-primary hover:text-accent text-left break-all"
                          >
                            <span>{item.path}</span>
                            <Copy className="h-3 w-3 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
                          </button>
                          {item.kind === 'modified' && item.leftType !== item.rightType && (
                            <div className="mt-1 text-[10px] text-fg-muted font-mono">
                              {item.leftType} → {item.rightType}
                            </div>
                          )}
                        </td>
                        <td className="px-3 py-2">
                          <pre
                            className={cn(
                              'whitespace-pre-wrap break-all font-mono text-2xs leading-relaxed',
                              item.kind === 'removed' || item.kind === 'modified'
                                ? 'text-status-danger'
                                : 'text-fg-secondary',
                            )}
                          >
                            {formatDiffValue(item.leftValue)}
                          </pre>
                        </td>
                        <td className="px-3 py-2">
                          <pre
                            className={cn(
                              'whitespace-pre-wrap break-all font-mono text-2xs leading-relaxed',
                              item.kind === 'added' || item.kind === 'modified'
                                ? 'text-status-success'
                                : 'text-fg-secondary',
                            )}
                          >
                            {formatDiffValue(item.rightValue)}
                          </pre>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
