import { AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ErrorBannerProps {
  title: string;
  detail?: string;
  className?: string;
}

export function ErrorBanner({ title, detail, className }: ErrorBannerProps) {
  return (
    <div
      role="alert"
      className={cn(
        'flex items-start gap-2.5 rounded-md border border-status-danger/35 bg-status-danger/10 px-3 py-2 text-xs text-status-danger',
        className,
      )}
    >
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="font-medium">{title}</p>
        {detail ? (
          <p className="mt-0.5 break-all font-mono text-2xs text-status-danger/90">{detail}</p>
        ) : null}
      </div>
    </div>
  );
}
