import type { ReactNode } from 'react';
import { Star } from 'lucide-react';
import { getToolById } from '@/lib/tools-registry';
import { useAppStore } from '@/stores/useAppStore';
import { useToast } from '@/hooks/useToast';
import { ToolIcon } from '@/components/common/ToolIcon';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { ToolId } from '@/types/tool';

interface ToolHeaderProps {
  toolId: ToolId;
  actions?: ReactNode;
}

export function ToolHeader({ toolId, actions }: ToolHeaderProps) {
  const tool = getToolById(toolId);
  const { isFavorite, toggleFavorite } = useAppStore();
  const { toast } = useToast();
  const favorited = isFavorite(toolId);

  const handleToggleFavorite = () => {
    toggleFavorite(toolId);
    toast({
      title: favorited ? `已取消收藏 ${tool.name}` : `已收藏 ${tool.name}`,
      variant: 'default',
    });
  };

  return (
    <div className="flex flex-col gap-3 border-b border-border bg-bg-canvas px-4 py-3.5 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex items-start gap-3 min-w-0">
        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-border bg-bg-surface text-accent">
          <ToolIcon name={tool.iconName} className="h-4 w-4" />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="truncate text-sm font-semibold tracking-tight text-fg-primary sm:text-base">
              {tool.name}
            </h1>
            <span className="hidden text-xs text-fg-muted sm:inline">· {tool.cnName}</span>
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6"
              onClick={handleToggleFavorite}
              aria-label={favorited ? '取消收藏' : '收藏工具'}
              title={favorited ? '取消收藏' : '收藏工具'}
            >
              <Star
                className={cn(
                  'h-3.5 w-3.5 transition-colors',
                  favorited ? 'fill-status-warning text-status-warning' : 'text-fg-muted',
                )}
              />
            </Button>
          </div>
          <p className="mt-0.5 text-xs text-fg-secondary">{tool.description}</p>
        </div>
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div> : null}
    </div>
  );
}
