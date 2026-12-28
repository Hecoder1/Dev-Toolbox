import { Menu, Search, Sun, Moon, ChevronRight, Keyboard } from 'lucide-react';
import { getToolById } from '@/lib/tools-registry';
import { useAppStore } from '@/stores/useAppStore';
import { Button } from '@/components/ui/button';

export function TopBar() {
  const { activePage, theme, toggleTheme, setCommandOpen, setSidebarOpen, navigate } = useAppStore();

  const currentLabel =
    activePage === 'overview'
      ? 'Overview'
      : activePage === 'settings'
        ? 'Settings'
        : getToolById(activePage).name;

  return (
    <header className="flex h-12 shrink-0 items-center justify-between gap-3 border-b border-border bg-bg-canvas px-4 sm:px-6">
      {/* Left: Mobile toggle + Breadcrumb */}
      <div className="flex items-center gap-2 min-w-0">
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden"
          onClick={() => setSidebarOpen(true)}
          aria-label="打开导航菜单"
        >
          <Menu className="h-4 w-4" />
        </Button>

        <nav aria-label="面包屑" className="flex items-center gap-1.5 text-xs min-w-0">
          <button
            type="button"
            onClick={() => navigate('overview')}
            className="hidden sm:inline text-fg-muted hover:text-fg-primary transition-colors"
          >
            Dev Toolbox
          </button>
          <ChevronRight className="hidden sm:inline h-3.5 w-3.5 text-fg-muted/70" />
          <span className="truncate font-medium text-fg-primary">{currentLabel}</span>
        </nav>
      </div>

      {/* Right: Global Search + Shortcuts + Theme */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={() => setCommandOpen(true)}
          className="flex h-8 items-center gap-2 rounded-md border border-border bg-bg-surface px-2.5 text-xs text-fg-muted hover:border-border-strong hover:text-fg-secondary transition-colors sm:w-56 sm:justify-between"
          aria-label="全局搜索工具"
        >
          <span className="flex items-center gap-1.5">
            <Search className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Search tools...</span>
          </span>
          <kbd className="hidden rounded border border-border bg-bg-elevated px-1.5 py-0.5 text-[10px] text-fg-muted sm:inline">
            Ctrl K
          </kbd>
        </button>

        <Button
          variant="ghost"
          size="sm"
          className="hidden md:inline-flex text-fg-muted hover:text-fg-primary"
          onClick={() => navigate('settings')}
          title="查看快捷键说明"
        >
          <Keyboard className="h-3.5 w-3.5" />
          <span className="text-2xs">Alt+1~6</span>
        </Button>

        <Button
          variant="secondary"
          size="icon"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? '切换浅色主题' : '切换深色主题'}
          title={theme === 'dark' ? '切换浅色主题 (Alt+T)' : '切换深色主题 (Alt+T)'}
        >
          {theme === 'dark' ? (
            <Sun className="h-3.5 w-3.5 text-fg-secondary" />
          ) : (
            <Moon className="h-3.5 w-3.5 text-fg-secondary" />
          )}
        </Button>
      </div>
    </header>
  );
}
