import { useMemo, useState } from 'react';
import {
  Search,
  Star,
  Clock,
  ShieldCheck,
  WifiOff,
  ArrowUpRight,
  Lock,
  Cpu,
} from 'lucide-react';
import { APP_VERSION, TOOL_CATEGORIES, TOOLS_REGISTRY, getToolById } from '@/lib/tools-registry';
import { useAppStore } from '@/stores/useAppStore';
import { ToolIcon } from '@/components/common/ToolIcon';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { ToolDefinition } from '@/types/tool';

export function OverviewPage() {
  const { navigate, favorites, recentTools, toggleFavorite, isFavorite } = useAppStore();
  const [searchQuery, setSearchQuery] = useState('');

  const filteredTools = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return TOOLS_REGISTRY;
    return TOOLS_REGISTRY.filter(
      (tool) =>
        tool.name.toLowerCase().includes(q) ||
        tool.cnName.toLowerCase().includes(q) ||
        tool.shortDescription.toLowerCase().includes(q) ||
        tool.keywords.some((k) => k.toLowerCase().includes(q)),
    );
  }, [searchQuery]);

  const favoriteTools = useMemo(
    () => favorites.map((id) => getToolById(id)),
    [favorites],
  );

  const recentToolItems = useMemo(
    () => recentTools.map((id) => getToolById(id)),
    [recentTools],
  );

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && filteredTools.length > 0) {
      navigate(filteredTools[0].id);
    }
  };

  const renderToolRow = (tool: ToolDefinition) => {
    const fav = isFavorite(tool.id);
    return (
      <div
        key={tool.id}
        className="group relative flex flex-col justify-between rounded-lg border border-border bg-bg-surface p-4 transition-colors hover:border-border-strong hover:bg-bg-elevated/60"
      >
        <div className="flex items-start justify-between gap-2">
          <button
            type="button"
            onClick={() => navigate(tool.id)}
            className="flex items-center gap-2.5 text-left focus:outline-none"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-border bg-bg-canvas text-accent group-hover:border-accent/40">
              <ToolIcon name={tool.iconName} className="h-4 w-4" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-semibold text-fg-primary group-hover:text-accent transition-colors">
                  {tool.name}
                </span>
                <ArrowUpRight className="h-3 w-3 text-fg-muted opacity-0 transition-opacity group-hover:opacity-100" />
              </div>
              <div className="text-2xs text-fg-muted">{tool.cnName}</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => toggleFavorite(tool.id)}
            aria-label={fav ? `取消收藏 ${tool.name}` : `收藏 ${tool.name}`}
            className="rounded p-1 text-fg-muted hover:bg-bg-canvas hover:text-fg-primary transition-colors"
          >
            <Star
              className={cn(
                'h-3.5 w-3.5',
                fav ? 'fill-status-warning text-status-warning' : 'text-fg-muted',
              )}
            />
          </button>
        </div>

        <button
          type="button"
          onClick={() => navigate(tool.id)}
          className="mt-3 text-left text-xs leading-relaxed text-fg-secondary focus:outline-none"
        >
          {tool.shortDescription}
        </button>

        <div className="mt-3.5 flex items-center justify-between border-t border-border-subtle pt-2.5 text-2xs text-fg-muted">
          <span>{tool.category}</span>
          <kbd className="rounded border border-border bg-bg-canvas px-1.5 py-0.5 text-[10px]">
            Alt+{tool.shortcut}
          </kbd>
        </div>
      </div>
    );
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Hero */}
      <section className="rounded-lg border border-border bg-bg-surface p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2 mb-4">
          <Badge variant="accent">Privacy First</Badge>
          <Badge variant="success">Offline First · PWA</Badge>
          <Badge variant="neutral" className="font-mono">
            {APP_VERSION}
          </Badge>
        </div>

        <h1 className="text-xl font-semibold tracking-tight text-fg-primary sm:text-2xl lg:text-[28px] lg:leading-tight">
          Everything You Need, Right in Your Browser.
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-fg-secondary">
          A private, offline-first toolkit built for developers.
        </p>

        {/* Hero Search */}
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-muted" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={handleSearchKeyDown}
              placeholder="Search tools..."
              aria-label="搜索工具"
              className="h-9 w-full rounded-md border border-border bg-bg-editor pl-9 pr-14 text-xs text-fg-primary placeholder:text-fg-muted focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent/40"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-2xs text-fg-muted hover:text-fg-primary"
              >
                清除
              </button>
            ) : (
              <kbd className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded border border-border bg-bg-elevated px-1.5 py-0.5 text-[10px] text-fg-muted">
                Enter
              </kbd>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {TOOLS_REGISTRY.slice(0, 4).map((tool) => (
              <button
                key={tool.id}
                type="button"
                onClick={() => navigate(tool.id)}
                className="inline-flex items-center gap-1.5 rounded-md border border-border bg-bg-canvas px-2.5 py-1.5 text-2xs font-medium text-fg-secondary hover:border-border-strong hover:text-fg-primary transition-colors"
              >
                <ToolIcon name={tool.iconName} className="h-3 w-3 text-accent" />
                <span>{tool.name}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Search Results Mode */}
      {searchQuery.trim() ? (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-fg-muted">
              搜索结果 ({filteredTools.length})
            </h2>
          </div>
          {filteredTools.length === 0 ? (
            <div className="rounded-lg border border-border bg-bg-surface py-12 text-center text-xs text-fg-muted">
              未找到匹配「{searchQuery}」的工具，请尝试输入 json、jwt、regex、url 或 timestamp。
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {filteredTools.map(renderToolRow)}
            </div>
          )}
        </section>
      ) : (
        <>
          {/* Favorites & Recent */}
          {(favoriteTools.length > 0 || recentToolItems.length > 0) && (
            <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {favoriteTools.length > 0 && (
                <div className="rounded-lg border border-border bg-bg-surface p-4">
                  <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-fg-primary">
                    <Star className="h-3.5 w-3.5 fill-status-warning text-status-warning" />
                    <span>收藏工具</span>
                    <span className="text-2xs font-normal text-fg-muted">
                      ({favoriteTools.length})
                    </span>
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {favoriteTools.map((tool) => (
                      <button
                        key={tool.id}
                        type="button"
                        onClick={() => navigate(tool.id)}
                        className="flex items-center gap-2.5 rounded-md border border-border bg-bg-canvas px-3 py-2 text-left hover:border-accent/50 hover:bg-bg-elevated transition-colors"
                      >
                        <ToolIcon name={tool.iconName} className="h-3.5 w-3.5 text-accent shrink-0" />
                        <div className="min-w-0">
                          <div className="truncate text-xs font-medium text-fg-primary">
                            {tool.name}
                          </div>
                          <div className="truncate text-2xs text-fg-muted">{tool.cnName}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {recentToolItems.length > 0 && (
                <div className="rounded-lg border border-border bg-bg-surface p-4">
                  <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-fg-primary">
                    <Clock className="h-3.5 w-3.5 text-accent" />
                    <span>最近使用</span>
                    <span className="text-2xs font-normal text-fg-muted">
                      ({recentToolItems.length})
                    </span>
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {recentToolItems.map((tool) => (
                      <button
                        key={tool.id}
                        type="button"
                        onClick={() => navigate(tool.id)}
                        className="flex items-center gap-2.5 rounded-md border border-border bg-bg-canvas px-3 py-2 text-left hover:border-accent/50 hover:bg-bg-elevated transition-colors"
                      >
                        <ToolIcon name={tool.iconName} className="h-3.5 w-3.5 text-accent shrink-0" />
                        <div className="min-w-0">
                          <div className="truncate text-xs font-medium text-fg-primary">
                            {tool.name}
                          </div>
                          <div className="truncate text-2xs text-fg-muted">{tool.cnName}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </section>
          )}

          {/* Categorized Tools */}
          <section className="space-y-6">
            {TOOL_CATEGORIES.map((category) => {
              const items = TOOLS_REGISTRY.filter((t) => t.category === category);
              return (
                <div key={category} className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xs font-semibold uppercase tracking-wider text-fg-muted">
                      {category}
                    </h2>
                    <span className="text-2xs text-fg-muted">{items.length} tools</span>
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {items.map(renderToolRow)}
                  </div>
                </div>
              );
            })}
          </section>
        </>
      )}

      {/* Privacy & Architecture Statement */}
      <section className="rounded-lg border border-border bg-bg-surface p-5">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="flex items-start gap-3">
            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-status-success" />
            <div>
              <h3 className="text-xs font-semibold text-fg-primary">零数据上传</h3>
              <p className="mt-1 text-2xs leading-relaxed text-fg-secondary">
                所有 JSON、JWT、正则与 URL 均在浏览器内存中即时计算，不发起任何远程 API 或统计请求。
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <WifiOff className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
            <div>
              <h3 className="text-xs font-semibold text-fg-primary">完整离线缓存 (PWA)</h3>
              <p className="mt-1 text-2xs leading-relaxed text-fg-secondary">
                依赖全部本地打包并由 Service Worker 预缓存，首次加载后断网亦可随时打开运行。
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Cpu className="mt-0.5 h-4 w-4 shrink-0 text-fg-secondary" />
            <div>
              <h3 className="text-xs font-semibold text-fg-primary">敏感数据零持久化</h3>
              <p className="mt-1 text-2xs leading-relaxed text-fg-secondary">
                LocalStorage 仅保存主题、收藏与最近使用工具，绝不留存你的 Token、JSON 原文或测试文本。
              </p>
            </div>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-3 text-2xs text-fg-muted">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-status-success" />
            Dev Toolbox {APP_VERSION} · Privacy-First Local Build
          </span>
          <span>Ctrl/Cmd + K 快速切换工具</span>
        </div>
      </section>
    </div>
  );
}
