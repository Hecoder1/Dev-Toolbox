import { useState } from 'react';
import { ChevronRight, ChevronDown, Copy } from 'lucide-react';
import type { JsonValue } from './utils';
import { copyToClipboard } from '@/lib/clipboard';
import { useToast } from '@/hooks/useToast';
import { cn } from '@/lib/utils';

interface TreeNodeProps {
  name?: string;
  value: JsonValue;
  path: string;
  depth: number;
  defaultExpandedDepth: number;
}

function getTypeLabel(value: JsonValue): string {
  if (value === null) return 'null';
  if (Array.isArray(value)) return `Array(${value.length})`;
  if (typeof value === 'object') return `Object{${Object.keys(value).length}}`;
  return typeof value;
}

function TreeNode({ name, value, path, depth, defaultExpandedDepth }: TreeNodeProps) {
  const isContainer = value !== null && typeof value === 'object';
  const [expanded, setExpanded] = useState(depth < defaultExpandedDepth);
  const { toast } = useToast();

  const entries: Array<[string, JsonValue]> = isContainer && expanded
    ? Array.isArray(value)
      ? value.map((item, idx) => [String(idx), item])
      : Object.entries(value)
    : [];

  const handleCopyPath = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const ok = await copyToClipboard(path);
    if (ok) {
      toast({ title: `已复制路径 ${path}`, variant: 'success' });
    }
  };

  const renderPrimitive = (v: JsonValue) => {
    if (v === null) return <span className="text-status-danger font-mono">null</span>;
    if (typeof v === 'boolean')
      return <span className="text-purple-400 dark:text-purple-300 font-mono">{String(v)}</span>;
    if (typeof v === 'number')
      return <span className="text-amber-600 dark:text-amber-300 font-mono">{String(v)}</span>;
    if (typeof v === 'string')
      return (
        <span className="text-emerald-700 dark:text-emerald-300 font-mono break-all">
          &quot;{v}&quot;
        </span>
      );
    return null;
  };

  return (
    <div className="select-text">
      <div
        className={cn(
          'group flex items-center gap-1.5 rounded px-1.5 py-0.5 text-xs hover:bg-bg-elevated/80',
          isContainer && 'cursor-pointer',
        )}
        style={{ paddingLeft: `${depth * 14 + 6}px` }}
        onClick={() => isContainer && setExpanded((prev) => !prev)}
      >
        {isContainer ? (
          <span className="flex h-4 w-4 shrink-0 items-center justify-center text-fg-muted">
            {expanded ? (
              <ChevronDown className="h-3.5 w-3.5" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5" />
            )}
          </span>
        ) : (
          <span className="inline-block w-4 shrink-0" />
        )}

        {name !== undefined && (
          <span className="font-mono text-sky-600 dark:text-sky-300 shrink-0">
            {name}
            <span className="text-fg-muted">:</span>
          </span>
        )}

        {isContainer ? (
          <span className="font-mono text-2xs text-fg-muted">{getTypeLabel(value)}</span>
        ) : (
          renderPrimitive(value)
        )}

        <button
          type="button"
          onClick={handleCopyPath}
          title={`复制路径 ${path}`}
          className="ml-auto hidden rounded px-1 py-0.5 text-[10px] text-fg-muted hover:bg-bg-canvas hover:text-fg-primary group-hover:inline-flex items-center gap-1"
        >
          <Copy className="h-2.5 w-2.5" />
          <span className="font-mono">{path}</span>
        </button>
      </div>

      {isContainer && expanded && (
        <div>
          {entries.length === 0 ? (
            <div
              className="py-0.5 font-mono text-2xs italic text-fg-muted"
              style={{ paddingLeft: `${(depth + 1) * 14 + 24}px` }}
            >
              (empty)
            </div>
          ) : (
            entries.map(([key, child]) => {
              const childPath = Array.isArray(value)
                ? `${path}[${key}]`
                : /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(key)
                  ? `${path}.${key}`
                  : `${path}[${JSON.stringify(key)}]`;
              return (
                <TreeNode
                  key={childPath}
                  name={Array.isArray(value) ? `[${key}]` : key}
                  value={child}
                  path={childPath}
                  depth={depth + 1}
                  defaultExpandedDepth={defaultExpandedDepth}
                />
              );
            })
          )}
        </div>
      )}
    </div>
  );
}

interface JsonTreeViewProps {
  data: JsonValue;
}

export function JsonTreeView({ data }: JsonTreeViewProps) {
  const [expandKey, setExpandKey] = useState(0);
  const [defaultDepth, setDefaultDepth] = useState(3);

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-md border border-border bg-bg-editor">
      <div className="flex items-center justify-between border-b border-border bg-bg-surface px-3 py-1.5 text-2xs text-fg-muted">
        <span>点击节点可展开/折叠，悬停可复制 JSONPath</span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setDefaultDepth(Infinity);
              setExpandKey((k) => k + 1);
            }}
            className="hover:text-fg-primary"
          >
            全部展开
          </button>
          <span>·</span>
          <button
            type="button"
            onClick={() => {
              setDefaultDepth(1);
              setExpandKey((k) => k + 1);
            }}
            className="hover:text-fg-primary"
          >
            全部折叠
          </button>
        </div>
      </div>
      <div className="flex-1 overflow-auto p-2" key={expandKey}>
        <TreeNode value={data} path="$" depth={0} defaultExpandedDepth={defaultDepth} />
      </div>
    </div>
  );
}
