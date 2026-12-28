import { useEffect, useMemo, useState } from 'react';
import {
  ShieldAlert,
  Trash2,
  KeyRound,
  CheckCircle2,
  Clock,
  AlertOctagon,
} from 'lucide-react';
import { ToolHeader } from '@/components/common/ToolHeader';
import { CopyButton } from '@/components/common/CopyButton';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorBanner } from '@/components/common/ErrorBanner';
import { CodeEditor } from '@/components/editor/CodeEditor';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { createSampleJwt, decodeJwtToken, getJwtTiming } from './utils';

export function JwtDecoderPage() {
  const [tokenInput, setTokenInput] = useState<string>(() => createSampleJwt());
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const decoded = useMemo(() => decodeJwtToken(tokenInput), [tokenInput]);
  const timing = getJwtTiming(decoded, nowMs);

  const statusMeta = useMemo(() => {
    switch (timing.expiryStatus) {
      case 'invalid-time':
        return { label: '时间字段无效', variant: 'warning' as const, icon: AlertOctagon };
      case 'active':
        return { label: '有效期内', variant: 'success' as const, icon: CheckCircle2 };
      case 'expired':
        return { label: '已过期', variant: 'danger' as const, icon: AlertOctagon };
      case 'not-yet-valid':
        return { label: '尚未生效 (nbf)', variant: 'warning' as const, icon: Clock };
      default:
        return { label: '未设置过期时间', variant: 'neutral' as const, icon: Clock };
    }
  }, [timing.expiryStatus]);

  return (
    <div className="flex h-full flex-col">
      <ToolHeader
        toolId="jwt-decoder"
        actions={
          <>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setTokenInput(createSampleJwt())}
            >
              生成示例 Token
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setTokenInput('')}
              disabled={!tokenInput}
            >
              <Trash2 className="h-3.5 w-3.5" />
              清空
            </Button>
          </>
        }
      />

      <div className="flex-1 overflow-y-auto p-4 sm:px-6 space-y-4">
        {/* Local Decode & Non-Verification Notice */}
        <div className="flex items-start gap-2.5 rounded-md border border-status-warning/30 bg-status-warning/[0.07] px-3.5 py-2.5 text-2xs text-fg-secondary">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-status-warning" />
          <p className="leading-relaxed">
            <strong className="font-medium text-fg-primary">本地解码声明：</strong>
            本工具仅在浏览器本地对 JWT 执行 Base64URL 解码与 Claims 展示，
            <strong className="font-medium text-fg-primary">不执行也不声称完成密码学签名验证</strong>
            。你的 Token 不会被上传或持久化到 LocalStorage。
          </p>
        </div>

        {/* Encoded JWT Input */}
        <section className="space-y-1.5">
          <div className="flex items-center justify-between text-2xs">
            <label htmlFor="jwt-input" className="font-medium text-fg-secondary">
              JWT Token 输入（自动忽略开头的 Bearer 前缀）
            </label>
            <CopyButton value={tokenInput.trim()} label="复制 Token" size="xs" />
          </div>
          <textarea
            id="jwt-input"
            value={tokenInput}
            onChange={(e) => setTokenInput(e.target.value)}
            rows={4}
            spellCheck={false}
            placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
            className="w-full resize-y rounded-md border border-border bg-bg-editor p-3 font-mono text-xs leading-relaxed text-fg-primary placeholder:text-fg-muted focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent/40"
          />
        </section>

        {decoded.error && <ErrorBanner title="JWT 解析失败" detail={decoded.error} />}

        {!tokenInput.trim() ? (
          <div className="rounded-lg border border-border bg-bg-surface">
            <EmptyState
              icon={<KeyRound className="h-5 w-5" />}
              title="粘贴 JWT 以查看解码结果"
              description="自动解析 Header、Payload、Signature 与 exp / iat / nbf 等标准 Claims。"
              action={
                <Button
                  variant="secondary"
                  size="xs"
                  onClick={() => setTokenInput(createSampleJwt())}
                >
                  载入示例 Token
                </Button>
              }
            />
          </div>
        ) : decoded.valid ? (
          <>
            {/* Expiry & Algorithm Summary */}
            <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-lg border border-border bg-bg-surface p-3.5">
                <div className="text-2xs text-fg-muted">过期状态</div>
                <div className="mt-1.5 flex items-center gap-2">
                  <Badge variant={statusMeta.variant}>
                    <statusMeta.icon className="h-3 w-3" />
                    {statusMeta.label}
                  </Badge>
                </div>
                <div className="mt-1.5 font-mono text-2xs text-fg-secondary">
                  {timing.remainingText}
                </div>
              </div>

              <div className="rounded-lg border border-border bg-bg-surface p-3.5">
                <div className="text-2xs text-fg-muted">算法 / 类型</div>
                <div className="mt-1.5 flex items-center gap-1.5 font-mono text-xs font-semibold text-fg-primary">
                  <span>{decoded.algorithm ?? 'Unknown'}</span>
                  <span className="text-fg-muted">/</span>
                  <span>{decoded.tokenType ?? '—'}</span>
                </div>
                <div className="mt-1.5 text-2xs text-fg-muted">未校验签名真伪</div>
              </div>

              <div className="rounded-lg border border-border bg-bg-surface p-3.5">
                <div className="text-2xs text-fg-muted">签发时间 (iat)</div>
                <div className="mt-1.5 font-mono text-2xs text-fg-primary">
                  {decoded.iatDate ? decoded.iatDate.toLocaleString() : '—'}
                </div>
                <div className="mt-1 truncate font-mono text-[10px] text-fg-muted">
                  {decoded.iatDate ? decoded.iatDate.toISOString() : '未提供'}
                </div>
              </div>

              <div className="rounded-lg border border-border bg-bg-surface p-3.5">
                <div className="text-2xs text-fg-muted">过期时间 (exp)</div>
                <div className="mt-1.5 font-mono text-2xs text-fg-primary">
                  {decoded.expDate ? decoded.expDate.toLocaleString() : '—'}
                </div>
                <div className="mt-1 truncate font-mono text-[10px] text-fg-muted">
                  {decoded.expDate ? decoded.expDate.toISOString() : '未提供'}
                </div>
              </div>
            </section>

            {/* Header & Payload JSON */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-fg-primary">
                    Header <span className="font-normal text-fg-muted">(JOSE)</span>
                  </span>
                  <CopyButton value={decoded.headerJson} label="复制 Header" size="xs" />
                </div>
                <CodeEditor
                  value={decoded.headerJson}
                  language="json"
                  readOnly
                  minHeight="200px"
                  className="max-h-[300px]"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-fg-primary">
                    Payload <span className="font-normal text-fg-muted">(Claims)</span>
                  </span>
                  <CopyButton value={decoded.payloadJson} label="复制 Payload" size="xs" />
                </div>
                <CodeEditor
                  value={decoded.payloadJson}
                  language="json"
                  readOnly
                  minHeight="200px"
                  className="max-h-[300px]"
                />
              </div>
            </div>

            {/* Standard Claims Table */}
            {decoded.standardClaims.length > 0 && (
              <section className="overflow-hidden rounded-lg border border-border bg-bg-surface">
                <div className="border-b border-border bg-bg-sidebar px-4 py-2 text-xs font-semibold text-fg-primary">
                  标准 Claims 识别 (RFC 7519)
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-border-subtle text-2xs text-fg-muted">
                        <th className="w-24 px-4 py-2 font-medium">Claim</th>
                        <th className="w-52 px-4 py-2 font-medium">含义</th>
                        <th className="px-4 py-2 font-medium">解析值</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-subtle">
                      {decoded.standardClaims.map((claim) => (
                        <tr key={claim.key}>
                          <td className="px-4 py-2 font-mono text-accent">{claim.key}</td>
                          <td className="px-4 py-2 text-2xs text-fg-secondary">{claim.label}</td>
                          <td className="px-4 py-2 font-mono text-2xs text-fg-primary break-all">
                            {claim.formattedValue}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {/* Signature Segment */}
            <section className="rounded-lg border border-border bg-bg-surface p-4 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-fg-primary">Signature</span>
                  <Badge variant="neutral" className="font-mono">
                    {decoded.signature ? `${decoded.signatureBytes} bytes` : 'Empty'}
                  </Badge>
                </div>
                <CopyButton value={decoded.signature} label="复制 Signature" size="xs" />
              </div>
              <div className="rounded-md border border-border bg-bg-editor p-3 font-mono text-2xs text-fg-secondary break-all">
                {decoded.signature || '(无签名段)'}
              </div>
            </section>
          </>
        ) : null}
      </div>
    </div>
  );
}
