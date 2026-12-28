import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { Button, type ButtonProps } from '@/components/ui/button';
import { copyToClipboard } from '@/lib/clipboard';
import { useToast } from '@/hooks/useToast';

interface CopyButtonProps extends Omit<ButtonProps, 'onClick'> {
  value: string;
  label?: string;
  copiedLabel?: string;
  toastTitle?: string;
}

export function CopyButton({
  value,
  label = '复制',
  copiedLabel = '已复制',
  toastTitle = '已复制到剪贴板',
  disabled,
  size = 'sm',
  variant = 'secondary',
  ...props
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const handleCopy = async () => {
    if (!value) return;
    const ok = await copyToClipboard(value);
    if (ok) {
      setCopied(true);
      toast({ title: toastTitle, variant: 'success' });
      window.setTimeout(() => setCopied(false), 1600);
    } else {
      toast({ title: '复制失败', description: '请检查浏览器剪贴板权限', variant: 'error' });
    }
  };

  return (
    <Button
      variant={variant}
      size={size}
      disabled={disabled || !value}
      onClick={handleCopy}
      {...props}
    >
      {copied ? <Check className="h-3.5 w-3.5 text-status-success" /> : <Copy className="h-3.5 w-3.5" />}
      {label ? <span>{copied ? copiedLabel : label}</span> : null}
    </Button>
  );
}
