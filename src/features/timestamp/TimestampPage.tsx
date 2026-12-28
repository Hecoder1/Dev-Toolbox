import { useEffect, useMemo, useState } from 'react';
import { Clock, Pause, Play, RefreshCw, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import { ToolHeader } from '@/components/common/ToolHeader';
import { CopyButton } from '@/components/common/CopyButton';
import { ErrorBanner } from '@/components/common/ErrorBanner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { SegmentedTabs } from '@/components/ui/tabs';
import {
  formatUtcDateTime,
  getLocalTimeZoneInfo,
  parseDateStringToTimestamp,
  parseTimestampInput,
  type TimestampUnit,
} from './utils';

export function TimestampPage() {
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [liveClock, setLiveClock] = useState(true);

  const [tsInput, setTsInput] = useState<string>(() => String(Math.floor(Date.now() / 1000)));
  const [unitMode, setUnitMode] = useState<TimestampUnit>('auto');

  const [dateInput, setDateInput] = useState<string>(() =>
    format(new Date(), "yyyy-MM-dd'T'HH:mm:ss"),
  );
  const [dateTzMode, setDateTzMode] = useState<'local' | 'utc'>('local');

  useEffect(() => {
    if (!liveClock) return;
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(timer);
  }, [liveClock]);

  const nowDate = useMemo(() => new Date(nowMs), [nowMs]);
  const tzInfo = useMemo(() => getLocalTimeZoneInfo(nowDate), [nowDate]);
  const tsResult = useMemo(
    () => parseTimestampInput(tsInput, unitMode, nowMs),
    [tsInput, unitMode, nowMs],
  );
  const dateResult = useMemo(
    () => parseDateStringToTimestamp(dateInput, dateTzMode, nowMs),
    [dateInput, dateTzMode, nowMs],
  );

  const handleUseNow = () => {
    const current = Date.now();
    setNowMs(current);
    setTsInput(unitMode === 'milliseconds' ? String(current) : String(Math.floor(current / 1000)));
    const date = new Date(current);
    setDateInput(
      dateTzMode === 'utc' ? date.toISOString().slice(0, 19) : format(date, "yyyy-MM-dd'T'HH:mm:ss"),
    );
  };

  const handleToggleUnitValue = () => {
    if (!tsResult.valid || tsResult.epochSeconds === null || tsResult.epochMilliseconds === null) {
      return;
    }
    if (tsResult.detectedUnit === 'seconds') {
      setTsInput(String(tsResult.epochMilliseconds));
      setUnitMode('milliseconds');
    } else {
      setTsInput(String(tsResult.epochMilliseconds / 1000));
      setUnitMode('seconds');
    }
  };

  return (
    <div className="flex h-full flex-col">
      <ToolHeader
        toolId="timestamp"
        actions={
          <>
            <Button variant="secondary" size="sm" onClick={handleUseNow}>
              <RefreshCw className="h-3.5 w-3.5" />
              填入当前时间
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setTsInput('');
                setDateInput('');
              }}
            >
              <Trash2 className="h-3.5 w-3.5" />
              清空
            </Button>
          </>
        }
      />

      <div className="flex-1 overflow-y-auto p-4 sm:px-6 space-y-5">
        {/* Live Current Time Card */}
        <section className="rounded-lg border border-border bg-bg-surface p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-border-subtle">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-accent" />
              <h2 className="text-xs font-semibold text-fg-primary">实时当前时间</h2>
              <Badge variant="neutral" className="font-mono">
                {tzInfo.timeZone} ({tzInfo.offsetLabel})
              </Badge>
            </div>
            <Button
              variant="secondary"
              size="xs"
              onClick={() => setLiveClock((v) => !v)}
            >
              {liveClock ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
              {liveClock ? '暂停刷新' : '继续刷新'}
            </Button>
          </div>

          <div className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-md border border-border bg-bg-canvas p-3">
              <div className="text-2xs text-fg-muted">Unix 秒级 (Seconds)</div>
              <div className="mt-1 flex items-center justify-between gap-2">
                <span className="font-mono text-sm font-semibold text-fg-primary">
                  {Math.floor(nowMs / 1000)}
                </span>
                <CopyButton
                  value={String(Math.floor(nowMs / 1000))}
                  label=""
                  size="icon"
                  variant="ghost"
                  className="h-6 w-6"
                  title="复制秒级时间戳"
                />
              </div>
            </div>

            <div className="rounded-md border border-border bg-bg-canvas p-3">
              <div className="text-2xs text-fg-muted">Unix 毫秒级 (Milliseconds)</div>
              <div className="mt-1 flex items-center justify-between gap-2">
                <span className="font-mono text-sm font-semibold text-fg-primary">{nowMs}</span>
                <CopyButton
                  value={String(nowMs)}
                  label=""
                  size="icon"
                  variant="ghost"
                  className="h-6 w-6"
                  title="复制毫秒级时间戳"
                />
              </div>
            </div>

            <div className="rounded-md border border-border bg-bg-canvas p-3">
              <div className="text-2xs text-fg-muted">UTC 时间</div>
              <div className="mt-1 flex items-center justify-between gap-2">
                <span className="truncate font-mono text-xs text-fg-primary">
                  {formatUtcDateTime(nowDate)}
                </span>
                <CopyButton
                  value={formatUtcDateTime(nowDate)}
                  label=""
                  size="icon"
                  variant="ghost"
                  className="h-6 w-6"
                  title="复制 UTC 时间"
                />
              </div>
            </div>

            <div className="rounded-md border border-border bg-bg-canvas p-3">
              <div className="text-2xs text-fg-muted">ISO 8601</div>
              <div className="mt-1 flex items-center justify-between gap-2">
                <span className="truncate font-mono text-xs text-fg-primary">
                  {nowDate.toISOString()}
                </span>
                <CopyButton
                  value={nowDate.toISOString()}
                  label=""
                  size="icon"
                  variant="ghost"
                  className="h-6 w-6"
                  title="复制 ISO 8601"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Two-column Converter */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {/* Timestamp -> Date */}
          <section className="rounded-lg border border-border bg-bg-surface p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-xs font-semibold text-fg-primary">时间戳 → 日期时间</h2>
                <p className="mt-0.5 text-2xs text-fg-muted">
                  自动判断 10 位秒级 / 13 位毫秒级，亦支持手动切换单位。
                </p>
              </div>
              <SegmentedTabs<TimestampUnit>
                value={unitMode}
                onChange={setUnitMode}
                options={[
                  { value: 'auto', label: '自动识别' },
                  { value: 'seconds', label: '秒 (s)' },
                  { value: 'milliseconds', label: '毫秒 (ms)' },
                ]}
              />
            </div>

            <div className="flex items-center gap-2">
              <Input
                value={tsInput}
                onChange={(e) => setTsInput(e.target.value)}
                placeholder="输入 Unix 时间戳，如 1700000000 或 1700000000000"
                className="font-mono"
              />
              <Button
                variant="secondary"
                size="sm"
                onClick={handleToggleUnitValue}
                disabled={!tsResult.valid}
                title="在秒与毫秒之间切换当前数值"
              >
                s ⇄ ms
              </Button>
            </div>

            {tsResult.error && <ErrorBanner title="时间戳格式无效" detail={tsResult.error} />}

            {tsResult.valid && (
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="accent">
                    识别单位：{tsResult.detectedUnit === 'seconds' ? '秒 (s)' : '毫秒 (ms)'}
                  </Badge>
                  <Badge variant="neutral">相对时间：{tsResult.relativeSummary}</Badge>
                  <Badge variant="neutral" className="font-mono">
                    {tsResult.timezoneName} {tsResult.utcOffsetLabel}
                  </Badge>
                </div>

                <div className="divide-y divide-border-subtle rounded-md border border-border bg-bg-canvas text-xs">
                  {[
                    { label: '本地时间 (Local)', value: tsResult.localString },
                    { label: 'UTC 时间', value: tsResult.utcString },
                    { label: 'ISO 8601', value: tsResult.iso8601 },
                    { label: 'Unix 秒 (s)', value: String(tsResult.epochSeconds) },
                    { label: 'Unix 毫秒 (ms)', value: String(tsResult.epochMilliseconds) },
                  ].map((row) => (
                    <div
                      key={row.label}
                      className="flex items-center justify-between gap-3 px-3 py-2"
                    >
                      <span className="text-2xs text-fg-muted shrink-0">{row.label}</span>
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="truncate font-mono text-xs text-fg-primary">
                          {row.value}
                        </span>
                        <CopyButton
                          value={row.value}
                          label=""
                          size="icon"
                          variant="ghost"
                          className="h-6 w-6 shrink-0"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* Date -> Timestamp */}
          <section className="rounded-lg border border-border bg-bg-surface p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-xs font-semibold text-fg-primary">日期时间 → 时间戳</h2>
                <p className="mt-0.5 text-2xs text-fg-muted">
                  选择自定义日期或输入 ISO 8601 / 常规日期字符串，正确处理本地夏令时偏移。
                </p>
              </div>
              <SegmentedTabs<'local' | 'utc'>
                value={dateTzMode}
                onChange={setDateTzMode}
                options={[
                  { value: 'local', label: '按本地时区' },
                  { value: 'utc', label: '按 UTC' },
                ]}
              />
            </div>

            <div className="space-y-2.5">
              <div>
                <label className="mb-1 block text-2xs text-fg-muted">自定义日期时间选择器</label>
                <input
                  type="datetime-local"
                  step="1"
                  value={dateInput.includes('T') && dateInput.length <= 19 ? dateInput : ''}
                  onChange={(e) => setDateInput(e.target.value)}
                  className="flex h-8 w-full rounded-md border border-border bg-bg-editor px-2.5 text-xs font-mono text-fg-primary focus:border-accent focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-2xs text-fg-muted">
                  或直接输入日期字符串 (ISO 8601 / YYYY-MM-DD HH:mm:ss)
                </label>
                <Input
                  value={dateInput}
                  onChange={(e) => setDateInput(e.target.value)}
                  placeholder="2026-12-27T14:30:00 或 2026-12-27 14:30:00"
                  className="font-mono"
                />
              </div>
            </div>

            {dateResult.error && <ErrorBanner title="日期解析失败" detail={dateResult.error} />}

            {dateResult.valid && (
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="neutral">
                    目标时刻偏移：{dateResult.utcOffsetLabel}
                  </Badge>
                  <Badge variant="neutral">相对现在：{dateResult.relativeSummary}</Badge>
                </div>

                <div className="divide-y divide-border-subtle rounded-md border border-border bg-bg-canvas text-xs">
                  {[
                    { label: 'Unix 秒级 (s)', value: String(dateResult.epochSeconds) },
                    { label: 'Unix 毫秒级 (ms)', value: String(dateResult.epochMilliseconds) },
                    { label: 'ISO 8601', value: dateResult.iso8601 },
                    { label: 'UTC 时间', value: dateResult.utcString },
                    { label: '本地时间 (Local)', value: dateResult.localString },
                  ].map((row) => (
                    <div
                      key={row.label}
                      className="flex items-center justify-between gap-3 px-3 py-2"
                    >
                      <span className="text-2xs text-fg-muted shrink-0">{row.label}</span>
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="truncate font-mono text-xs text-fg-primary">
                          {row.value}
                        </span>
                        <CopyButton
                          value={row.value}
                          label=""
                          size="icon"
                          variant="ghost"
                          className="h-6 w-6 shrink-0"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
