import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-md text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 disabled:pointer-events-none disabled:opacity-45 select-none',
  {
    variants: {
      variant: {
        primary: 'bg-accent text-accent-foreground hover:bg-accent-hover shadow-subtle',
        secondary:
          'bg-bg-elevated text-fg-primary border border-border hover:bg-bg-muted hover:border-border-strong',
        ghost: 'text-fg-secondary hover:text-fg-primary hover:bg-bg-elevated',
        outline:
          'border border-border bg-transparent text-fg-primary hover:bg-bg-elevated hover:border-border-strong',
        danger:
          'border border-status-danger/30 bg-status-danger/10 text-status-danger hover:bg-status-danger/20',
      },
      size: {
        xs: 'h-7 px-2 text-2xs',
        sm: 'h-8 px-2.5 text-xs',
        md: 'h-9 px-3.5 text-xs',
        icon: 'h-8 w-8 p-0',
      },
    },
    defaultVariants: {
      variant: 'secondary',
      size: 'sm',
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, type = 'button', ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  ),
);
Button.displayName = 'Button';
