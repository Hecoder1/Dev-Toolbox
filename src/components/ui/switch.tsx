import { cn } from '@/lib/utils';

interface SwitchProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label?: string;
  id?: string;
  disabled?: boolean;
}

export function Switch({ checked, onCheckedChange, label, id, disabled }: SwitchProps) {
  return (
    <label
      htmlFor={id}
      className={cn(
        'inline-flex items-center gap-2 text-xs text-fg-secondary select-none',
        disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer hover:text-fg-primary',
      )}
    >
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onCheckedChange(!checked)}
        className={cn(
          'relative inline-flex h-4 w-7 shrink-0 items-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60',
          checked ? 'border-accent bg-accent' : 'border-border-strong bg-bg-muted',
        )}
      >
        <span
          className={cn(
            'pointer-events-none block h-3 w-3 rounded-full bg-white shadow-sm transition-transform',
            checked ? 'translate-x-3' : 'translate-x-0.5',
          )}
        />
      </button>
      {label && <span>{label}</span>}
    </label>
  );
}
