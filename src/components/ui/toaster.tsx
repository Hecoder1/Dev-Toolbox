import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useToast } from '@/hooks/useToast';
import { cn } from '@/lib/utils';

export function Toaster() {
  const { toasts, dismiss } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full px-4 sm:px-0"
    >
      {toasts.map((item) => {
        const Icon =
          item.variant === 'success'
            ? CheckCircle2
            : item.variant === 'error'
              ? AlertCircle
              : Info;

        return (
          <div
            key={item.id}
            className={cn(
              'pointer-events-auto flex items-start gap-2.5 rounded-lg border bg-bg-surface px-3.5 py-2.5 shadow-panel animate-in fade-in slide-in-from-bottom-2 duration-150',
              item.variant === 'error'
                ? 'border-status-danger/40'
                : item.variant === 'success'
                  ? 'border-status-success/40'
                  : 'border-border-strong',
            )}
          >
            <Icon
              className={cn(
                'mt-0.5 h-4 w-4 shrink-0',
                item.variant === 'success'
                  ? 'text-status-success'
                  : item.variant === 'error'
                    ? 'text-status-danger'
                    : 'text-accent',
              )}
            />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-fg-primary">{item.title}</p>
              {item.description && (
                <p className="mt-0.5 text-2xs text-fg-secondary">{item.description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismiss(item.id)}
              aria-label="关闭通知"
              className="rounded p-0.5 text-fg-muted hover:bg-bg-elevated hover:text-fg-primary"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
