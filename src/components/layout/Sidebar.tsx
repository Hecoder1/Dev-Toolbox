import {
  LayoutGrid,
  Settings,
  ShieldCheck,
  WifiOff,
  Star,
  Github,
  X,
} from 'lucide-react';
import { APP_VERSION, TOOLS_REGISTRY } from '@/lib/tools-registry';
import { useAppStore } from '@/stores/useAppStore';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import { ToolIcon } from '@/components/common/ToolIcon';
import { cn } from '@/lib/utils';
import type { PageId } from '@/types/tool';

export function Sidebar() {
  const { activePage, navigate, isFavorite, sidebarOpen, setSidebarOpen } = useAppStore();
  const isOnline = useOnlineStatus();

  const navItemClass = (page: PageId) =>
    cn(
      'group flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors',
      activePage === page
        ? 'bg-bg-elevated text-fg-primary border border-border shadow-subtle'
        : 'border border-transparent text-fg-secondary hover:bg-bg-elevated/60 hover:text-fg-primary',
    );

  const sidebarContent = (
    <aside className="flex h-full w-[240px] flex-col border-r border-border bg-bg-sidebar select-none">
      {/* Brand Header */}
      <div className="flex h-12 shrink-0 items-center justify-between border-b border-border px-3.5">
        <button
          type="button"
          onClick={() => navigate('overview')}
          className="flex items-center gap-2.5 text-left focus:outline-none"
        >
          <div className="flex h-7 w-7 items-center justify-center rounded-md border border-accent/40 bg-accent/15 text-accent font-mono text-xs font-bold">
            {'</>'}
          </div>
          <div className="leading-tight">
            <div className="text-xs font-semibold tracking-tight text-fg-primary">Dev Toolbox</div>
            <div className="text-2xs text-fg-muted">开发百宝箱</div>
          </div>
        </button>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="关闭侧边栏"
          className="rounded p-1 text-fg-muted hover:bg-bg-elevated hover:text-fg-primary lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-5" aria-label="主导航">
        <div className="space-y-0.5">
          <button
            type="button"
            onClick={() => navigate('overview')}
            className={navItemClass('overview')}
          >
            <span className="flex items-center gap-2.5">
              <LayoutGrid
                className={cn(
                  'h-3.5 w-3.5',
                  activePage === 'overview' ? 'text-accent' : 'text-fg-muted group-hover:text-fg-secondary',
                )}
              />
              <span>Overview</span>
            </span>
            <kbd className="hidden rounded border border-border bg-bg-canvas px-1 text-[10px] text-fg-muted group-hover:inline">
              Alt+0
            </kbd>
          </button>
        </div>

        <div className="space-y-1">
          <div className="px-2.5 text-[10px] font-semibold uppercase tracking-wider text-fg-muted">
            Developer Tools
          </div>
          <div className="space-y-0.5">
            {TOOLS_REGISTRY.map((tool) => {
              const active = activePage === tool.id;
              const fav = isFavorite(tool.id);
              return (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => navigate(tool.id)}
                  className={navItemClass(tool.id)}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <ToolIcon
                      name={tool.iconName}
                      className={cn(
                        'h-3.5 w-3.5 shrink-0',
                        active ? 'text-accent' : 'text-fg-muted group-hover:text-fg-secondary',
                      )}
                    />
                    <span className="truncate">{tool.name}</span>
                  </span>
                  <span className="flex items-center gap-1 shrink-0">
                    {fav && (
                      <Star className="h-3 w-3 fill-status-warning text-status-warning" />
                    )}
                    <kbd className="hidden rounded border border-border bg-bg-canvas px-1 text-[10px] text-fg-muted group-hover:inline">
                      Alt+{tool.shortcut}
                    </kbd>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-0.5 pt-2 border-t border-border-subtle">
          <button
            type="button"
            onClick={() => navigate('settings')}
            className={navItemClass('settings')}
          >
            <span className="flex items-center gap-2.5">
              <Settings
                className={cn(
                  'h-3.5 w-3.5',
                  activePage === 'settings' ? 'text-accent' : 'text-fg-muted group-hover:text-fg-secondary',
                )}
              />
              <span>Settings</span>
            </span>
          </button>
        </div>
      </nav>

      {/* Footer Status */}
      <div className="shrink-0 border-t border-border p-3 space-y-2.5">
        <div className="flex items-center justify-between rounded-md border border-border bg-bg-surface px-2.5 py-2">
          <div className="flex items-center gap-2 min-w-0">
            {isOnline ? (
              <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-status-success" />
            ) : (
              <WifiOff className="h-3.5 w-3.5 shrink-0 text-status-warning" />
            )}
            <div className="min-w-0 leading-tight">
              <div className="truncate text-2xs font-medium text-fg-primary">
                {isOnline ? 'Local Privacy' : 'Offline Mode'}
              </div>
              <div className="truncate text-[10px] text-fg-muted">
                {isOnline ? '纯本地运算 · 零上传' : '断网可用 · 本地运行中'}
              </div>
            </div>
          </div>
          <span
            className={cn(
              'h-2 w-2 shrink-0 rounded-full',
              isOnline ? 'bg-status-success' : 'bg-status-warning',
            )}
            title={isOnline ? '本地隐私保护已启用' : '离线模式运行中'}
          />
        </div>

        <div className="flex items-center justify-between px-1 text-2xs text-fg-muted">
          <span className="font-mono">{APP_VERSION}</span>
          <span
            title="当前为离线本地构建版本，尚未绑定远程 GitHub 仓库地址"
            className="inline-flex items-center gap-1 text-fg-muted/80"
          >
            <Github className="h-3 w-3" />
            <span>GitHub (未配置)</span>
          </span>
        </div>
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <div className="hidden lg:block h-full shrink-0">{sidebarContent}</div>

      {/* Mobile / Tablet drawer */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="导航菜单"
        >
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
}
