import { useMemo, useState } from 'react';
import { ArrowLeftRight, Link2, Trash2 } from 'lucide-react';
import { ToolHeader } from '@/components/common/ToolHeader';
import { CopyButton } from '@/components/common/CopyButton';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorBanner } from '@/components/common/ErrorBanner';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { SegmentedTabs } from '@/components/ui/tabs';
import { useToast } from '@/hooks/useToast';
import {
  SAMPLE_URL,
  parseUrlAndQuery,
  transformUrlText,
  type UrlCodecMode,
} from './utils';

export function UrlEncoderPage() {
  const [input, setInput] = useState(SAMPLE_URL);
  const [mode, setMode] = useState<UrlCodecMode>('encodeURIComponent');
  const { toast } = useToast();

  const transformed = useMemo(() => transformUrlText(input, mode), [input, mode]);
  const parsedUrl = useMemo(() => parseUrlAndQuery(input), [input]);

  const handleUseOutputAsInput = () => {
    if (!transformed.valid || !transformed.output) return;
    setInput(transformed.output);
    toast({ title: '已将转换结果回填到输入区', variant: 'success' });
  };

  return (
    <div className="flex h-full flex-col">
      <ToolHeader
        toolId="url-encoder"
        actions={
          <>
            <Button variant="secondary" size="sm" onClick={() => setInput(SAMPLE_URL)}>
              加载中文 URL 示例
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={handleUseOutputAsInput}
              disabled={!transformed.valid || !transformed.output}
            >
              <ArrowLeftRight className="h-3.5 w-3.5" />
              结果回填输入
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setInput('')}
              disabled={!input}
            >
              <Trash2 className="h-3.5 w-3.5" />
              清空
            </Button>
          </>
        }
      />

      <div className="flex-1 overflow-y-auto p-4 sm:px-6 space-y-5">
        {/* Codec Mode Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <SegmentedTabs<UrlCodecMode>
            value={mode}
            onChange={setMode}
            options={[
              { value: 'encodeURIComponent', label: 'encodeURIComponent' },
              { value: 'decodeURIComponent', label: 'decodeURIComponent' },
              { value: 'encodeURI', label: 'encodeURI' },
              { value: 'decodeURI', label: 'decodeURI' },
            ]}
          />
          <span className="text-2xs text-fg-muted">
            {mode.includes('Component')
              ? '适合编码单个查询参数值（会转义 / ? & = :）'
              : '适合编码完整 URL（保留协议与路径分隔符）'}
          </span>
        </div>

        {/* Encode / Decode Dual Textarea */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-2xs">
              <label htmlFor="url-input" className="font-medium text-fg-secondary">
                输入文本 / URL / Query String
              </label>
              <span className="font-mono text-fg-muted">{input.length} 字符</span>
            </div>
            <textarea
              id="url-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={5}
              spellCheck={false}
              placeholder="输入完整 URL、中文路径、查询参数或已编码字符串..."
              className="w-full resize-y rounded-md border border-border bg-bg-editor p-3 font-mono text-xs leading-relaxed text-fg-primary placeholder:text-fg-muted focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent/40"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-2xs">
              <span className="font-medium text-fg-secondary">转换结果 ({mode})</span>
              <CopyButton value={transformed.output} label="复制结果" size="xs" />
            </div>
            <textarea
              readOnly
              value={transformed.output}
              rows={5}
              placeholder="转换结果将实时显示..."
              className="w-full resize-y rounded-md border border-border bg-bg-surface p-3 font-mono text-xs leading-relaxed text-fg-primary placeholder:text-fg-muted focus:outline-none"
            />
          </div>
        </div>

        {transformed.error && <ErrorBanner title="编解码失败" detail={transformed.error} />}

        {/* URL & Query String Inspector */}
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <h2 className="text-xs font-semibold text-fg-primary">
                URL 结构与 Query String 参数解析
              </h2>
              {parsedUrl.valid && (
                <Badge variant="accent">{parsedUrl.params.length} 个查询参数</Badge>
              )}
            </div>
            {parsedUrl.valid && parsedUrl.formattedQuery && (
              <div className="flex items-center gap-2">
                <CopyButton
                  value={parsedUrl.formattedQuery}
                  label="复制格式化 Query"
                  size="xs"
                />
                <CopyButton
                  value={parsedUrl.rebuiltUrl}
                  label="复制规范化 URL"
                  size="xs"
                />
              </div>
            )}
          </div>

          {parsedUrl.error && <ErrorBanner title="URL 参数解析异常" detail={parsedUrl.error} />}

          {!input.trim() ? (
            <div className="rounded-lg border border-border bg-bg-surface">
              <EmptyState
                icon={<Link2 className="h-5 w-5" />}
                title="输入 URL 或 Query String 以自动解析参数"
                description="自动拆解协议、域名、路径、Hash 与所有查询参数键值对，支持中文 UTF-8 编码。"
                action={
                  <Button variant="secondary" size="xs" onClick={() => setInput(SAMPLE_URL)}>
                    载入示例 URL
                  </Button>
                }
              />
            </div>
          ) : parsedUrl.valid ? (
            <div className="space-y-3">
              {/* URL Components Summary */}
              {parsedUrl.isFullUrl && (
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {[
                    { label: 'Protocol', value: parsedUrl.protocol },
                    { label: 'Host', value: parsedUrl.host },
                    { label: 'Pathname', value: parsedUrl.pathname },
                    { label: 'Hash', value: parsedUrl.hash || '—' },
                  ].map((part) => (
                    <div
                      key={part.label}
                      className="rounded-md border border-border bg-bg-surface px-3 py-2"
                    >
                      <div className="text-[10px] uppercase tracking-wider text-fg-muted">
                        {part.label}
                      </div>
                      <div className="mt-0.5 truncate font-mono text-xs text-fg-primary">
                        {part.value}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Params Table */}
              <div className="overflow-hidden rounded-lg border border-border bg-bg-surface">
                {parsedUrl.params.length === 0 ? (
                  <div className="px-4 py-6 text-center text-xs text-fg-muted">
                    当前输入未包含 Query String 查询参数
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-border bg-bg-sidebar text-2xs text-fg-muted">
                          <th className="w-12 px-3 py-2 font-medium">#</th>
                          <th className="min-w-[140px] px-3 py-2 font-medium">Key (解码)</th>
                          <th className="min-w-[220px] px-3 py-2 font-medium">Value (解码)</th>
                          <th className="min-w-[200px] px-3 py-2 font-medium">编码片段</th>
                          <th className="w-16 px-3 py-2 text-right font-medium">操作</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border-subtle">
                        {parsedUrl.params.map((row) => (
                          <tr key={`${row.index}-${row.key}`} className="align-top">
                            <td className="px-3 py-2 font-mono text-2xs text-fg-muted">
                              {row.index}
                            </td>
                            <td className="px-3 py-2 font-mono text-xs text-accent break-all">
                              {row.key}
                            </td>
                            <td className="px-3 py-2 font-mono text-xs text-fg-primary break-all">
                              {row.value || <span className="italic text-fg-muted">(空)</span>}
                            </td>
                            <td className="px-3 py-2 font-mono text-2xs text-fg-secondary break-all">
                              {row.encodedPair}
                            </td>
                            <td className="px-3 py-2 text-right">
                              <CopyButton
                                value={row.value}
                                label=""
                                size="icon"
                                variant="ghost"
                                className="h-6 w-6"
                                title="复制参数值"
                              />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Formatted Query String Block */}
              {parsedUrl.formattedQuery && (
                <div className="rounded-lg border border-border bg-bg-surface p-3.5 space-y-1.5">
                  <div className="text-2xs font-medium text-fg-secondary">
                    Query String 格式化视图
                  </div>
                  <pre className="overflow-x-auto rounded border border-border bg-bg-editor p-2.5 font-mono text-2xs leading-relaxed text-fg-primary">
                    {parsedUrl.formattedQuery}
                  </pre>
                </div>
              )}
            </div>
          ) : null}
        </section>
      </div>
    </div>
  );
}
