import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-2xs font-medium border transition-colors',
  {
    variants: {
      variant: {
        neutral: 'border-border bg-bg-elevated text-fg-secondary',
        accent: 'border-accent/30 bg-accent/10 text-accent',
        success: 'border-status-success/30 bg-status-success/10 text-status-success',
        warning: 'border-status-warning/30 bg-status-warning/10 text-status-warning',
        danger: 'border-status-danger/30 bg-status-danger/10 text-status-danger',
        info: 'border-status-info/30 bg-status-info/10 text-status-info',
      },
    },
    defaultVariants: {
      variant: 'neutral',
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
