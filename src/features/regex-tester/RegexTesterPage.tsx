import { useMemo, useState } from 'react';
import { Trash2, AlertTriangle, Regex as RegexIcon, Sparkles } from 'lucide-react';
import { ToolHeader } from '@/components/common/ToolHeader';
import { CopyButton } from '@/components/common/CopyButton';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorBanner } from '@/components/common/ErrorBanner';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import {
  REGEX_PRESETS,
  buildFlagsString,
  type RegexFlagsState,
} from './utils';
import { useRegexResult } from './useRegexResult';

const FLAG_META: Array<{ key: keyof RegexFlagsState; label: string; title: string }> = [
  { key: 'g', label: 'g', title: '全局匹配 (Global)' },
  { key: 'i', label: 'i', title: '忽略大小写 (Ignore Case)' },
  { key: 'm', label: 'm', title: '多行模式 (Multiline ^/$)' },
  { key: 's', label: 's', title: '单行模式 (dotAll . 匹配换行)' },
];

export function RegexTesterPage() {
  const [pattern, setPattern] = useState(REGEX_PRESETS[0].pattern);
  const [flags, setFlags] = useState<RegexFlagsState>(REGEX_PRESETS[0].flags);
  const [testText, setTestText] = useState(REGEX_PRESETS[0].sampleText);

  const { result, isPending } = useRegexResult(pattern, flags, testText);

  const flagString = useMemo(() => buildFlagsString(flags), [flags]);

  const toggleFlag = (key: keyof RegexFlagsState) => {
    setFlags((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const applyPreset = (presetId: string) => {
    const preset = REGEX_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setPattern(preset.pattern);
    setFlags(preset.flags);
    setTestText(preset.sampleText);
  };

  const matchesSummaryText = useMemo(
    () =>
      JSON.stringify(
        result.matches.map((m) => ({
          match: m.fullMatch,
          range: [m.start, m.end],
          groups: m.groups.map((g) => g.value ?? null),
          namedGroups: Object.fromEntries(m.namedGroups.map((g) => [g.name, g.value ?? null])),
        })),
        null,
        2,
      ),
    [result.matches],
  );

  return (
    <div className="flex h-full flex-col">
      <ToolHeader
        toolId="regex-tester"
        actions={
          <>
            <CopyButton
              value={pattern ? `/${pattern}/${flagString}` : ''}
              label="复制正则"
              size="sm"
            />
            <CopyButton
              value={result.matches.length > 0 ? matchesSummaryText : ''}
              label="复制匹配 JSON"
              size="sm"
            />
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setPattern('');
                setTestText('');
              }}
              disabled={!pattern && !testText}
            >
              <Trash2 className="h-3.5 w-3.5" />
              清空
            </Button>
          </>
        }
      />

      <div className="flex-1 overflow-y-auto p-4 sm:px-6 space-y-4">
        {/* Presets */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 text-2xs font-medium text-fg-muted mr-1">
            <Sparkles className="h-3 w-3 text-accent" />
            常用模板:
          </span>
          {REGEX_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyPreset(preset.id)}
              className="rounded-md border border-border bg-bg-surface px-2.5 py-1 text-2xs text-fg-secondary hover:border-accent/50 hover:text-fg-primary transition-colors"
            >
              {preset.name}
            </button>
          ))}
        </div>

        {/* Pattern & Flags Bar */}
        <section className="rounded-lg border border-border bg-bg-surface p-3.5 space-y-3">
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <div className="flex flex-1 items-center rounded-md border border-border bg-bg-editor px-2.5 focus-within:border-accent focus-within:ring-1 focus-within:ring-accent/40">
              <span className="select-none font-mono text-sm text-fg-muted">/</span>
              <input
                type="text"
                value={pattern}
                onChange={(e) => setPattern(e.target.value)}
                spellCheck={false}
                placeholder="输入正则表达式，例如 (?<year>\d{4})-(\d{2})"
                aria-label="正则表达式输入"
                className="h-9 w-full bg-transparent px-2 font-mono text-xs text-fg-primary placeholder:text-fg-muted focus:outline-none"
              />
              <span className="select-none font-mono text-sm text-fg-muted">/{flagString}</span>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {FLAG_META.map((item) => {
                const active = flags[item.key];
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => toggleFlag(item.key)}
                    title={item.title}
                    aria-pressed={active}
                    className={cn(
                      'flex h-9 w-9 items-center justify-center rounded-md border font-mono text-xs font-semibold transition-colors',
                      active
                        ? 'border-accent bg-accent/15 text-accent'
                        : 'border-border bg-bg-canvas text-fg-muted hover:text-fg-primary',
                    )}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-2xs text-fg-muted">
            <div className="flex flex-wrap items-center gap-2">
              {isPending ? (
                <Badge variant="neutral">匹配中…</Badge>
              ) : result.valid ? (
                <Badge variant={result.matches.length > 0 ? 'success' : 'neutral'}>
                  共 {result.matches.length} 处匹配
                </Badge>
              ) : (
                <Badge variant="danger">匹配失败</Badge>
              )}
              {result.valid && <span className="font-mono">耗时 {result.durationMs.toFixed(2)} ms</span>}
            </div>
            <span>g 全局 · i 忽略大小写 · m 多行 · s 单行 dotAll</span>
          </div>
        </section>

        {result.error && <ErrorBanner title="正则匹配失败" detail={result.error} />}

        {result.warning && (
          <div className="flex items-start gap-2 rounded-md border border-status-warning/35 bg-status-warning/10 px-3 py-2 text-xs text-status-warning">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{result.warning}</span>
          </div>
        )}

        {/* Test Input & Live Highlight Preview */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="regex-test-text" className="text-2xs font-medium text-fg-secondary">
              测试文本 (Test String)
            </label>
            <textarea
              id="regex-test-text"
              value={testText}
              onChange={(e) => setTestText(e.target.value)}
              rows={9}
              spellCheck={false}
              placeholder="在此输入或粘贴需要匹配的文本..."
              className="min-h-[210px] w-full resize-y rounded-md border border-border bg-bg-editor p-3 font-mono text-xs leading-relaxed text-fg-primary placeholder:text-fg-muted focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent/40"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-2xs font-medium text-fg-secondary">实时高亮结果 (Highlight)</span>
            <div className="min-h-[210px] flex-1 overflow-auto rounded-md border border-border bg-bg-editor p-3 font-mono text-xs leading-relaxed whitespace-pre-wrap break-all">
              {isPending ? testText : !testText ? (
                <span className="text-fg-muted">高亮结果将在此实时展示...</span>
              ) : (
                result.segments.map((seg, idx) =>
                  seg.isMatch ? (
                    seg.text ? (
                      <mark
                        key={idx}
                        title={`Match #${seg.matchId}`}
                        className={cn(
                          'rounded-sm px-0.5 text-fg-primary',
                          seg.matchId && seg.matchId % 2 === 1
                            ? 'bg-accent/30 ring-1 ring-accent/50'
                            : 'bg-status-success/25 ring-1 ring-status-success/45',
                        )}
                      >
                        {seg.text}
                      </mark>
                    ) : (
                      <span
                        key={idx}
                        title={`Zero-width Match #${seg.matchId}`}
                        className="inline-block h-3.5 w-0.5 align-middle bg-status-warning mx-0.5"
                      />
                    )
                  ) : (
                    <span key={idx}>{seg.text}</span>
                  ),
                )
              )}
            </div>
          </div>
        </div>

        {/* Matches & Capture Groups Detail Table */}
        <section className="overflow-hidden rounded-lg border border-border bg-bg-surface">
          <div className="flex items-center justify-between border-b border-border bg-bg-sidebar px-4 py-2">
            <span className="text-xs font-semibold text-fg-primary">匹配明细与捕获组</span>
            <span className="text-2xs text-fg-muted">{result.matches.length} 条记录</span>
          </div>

          {isPending ? null : result.matches.length === 0 ? (
            <EmptyState
              icon={<RegexIcon className="h-5 w-5" />}
              title="暂无匹配结果"
              description="调整上方正则表达式、修饰符或测试文本，或点击快捷模板立即体验。"
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-border-subtle text-2xs text-fg-muted">
                    <th className="w-16 px-4 py-2 font-medium">#</th>
                    <th className="w-28 px-4 py-2 font-medium">位置 [start, end)</th>
                    <th className="min-w-[180px] px-4 py-2 font-medium">匹配内容</th>
                    <th className="min-w-[220px] px-4 py-2 font-medium">捕获组 (Groups)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {result.matches.map((m) => (
                    <tr key={m.id} className="align-top">
                      <td className="px-4 py-2 font-mono text-2xs text-fg-muted">#{m.id}</td>
                      <td className="px-4 py-2 font-mono text-2xs text-fg-secondary">
                        [{m.start}, {m.end})
                      </td>
                      <td className="px-4 py-2 font-mono text-2xs text-fg-primary break-all">
                        {m.fullMatch === '' ? (
                          <span className="italic text-fg-muted">(空串 / 零宽匹配)</span>
                        ) : (
                          m.fullMatch
                        )}
                      </td>
                      <td className="px-4 py-2">
                        {m.namedGroups.length === 0 && m.groups.length === 0 ? (
                          <span className="text-2xs text-fg-muted">—</span>
                        ) : (
                          <div className="flex flex-wrap gap-1.5">
                            {m.namedGroups.map((ng) => (
                              <span
                                key={`named-${ng.name}`}
                                className="inline-flex items-center gap-1 rounded border border-accent/30 bg-accent/10 px-1.5 py-0.5 font-mono text-[11px]"
                              >
                                <span className="text-accent">{ng.name}:</span>
                                <span className="text-fg-primary">
                                  {ng.value ?? 'undefined'}
                                </span>
                              </span>
                            ))}
                            {m.groups.map((g) => (
                              <span
                                key={`idx-${g.index}`}
                                className="inline-flex items-center gap-1 rounded border border-border bg-bg-canvas px-1.5 py-0.5 font-mono text-[11px]"
                              >
                                <span className="text-fg-muted">${g.index}:</span>
                                <span className="text-fg-primary">
                                  {g.value ?? 'undefined'}
                                </span>
                              </span>
                            ))}
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
