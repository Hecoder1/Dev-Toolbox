import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, LayoutGrid, Settings, ArrowRight, Star } from 'lucide-react';
import { TOOLS_REGISTRY } from '@/lib/tools-registry';
import { useAppStore } from '@/stores/useAppStore';
import { ToolIcon } from '@/components/common/ToolIcon';
import { cn } from '@/lib/utils';
import type { PageId } from '@/types/tool';

interface PaletteItem {
  id: PageId;
  title: string;
  subtitle: string;
  category: string;
  keywords: string[];
  shortcut?: string;
  iconType: 'overview' | 'settings' | 'tool';
  toolIcon?: (typeof TOOLS_REGISTRY)[number]['iconName'];
  favorited?: boolean;
}

export function CommandPalette() {
  const { commandOpen, setCommandOpen, navigate, isFavorite } = useAppStore();
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const allItems = useMemo<PaletteItem[]>(() => {
    const toolItems: PaletteItem[] = TOOLS_REGISTRY.map((t) => ({
      id: t.id,
      title: `${t.name} · ${t.cnName}`,
      subtitle: t.shortDescription,
      category: t.category,
      keywords: [...t.keywords, t.name.toLowerCase(), t.cnName],
      shortcut: `Alt+${t.shortcut}`,
      iconType: 'tool',
      toolIcon: t.iconName,
      favorited: isFavorite(t.id),
    }));

    return [
      {
        id: 'overview',
        title: 'Overview · 首页概览',
        subtitle: '返回工具总览、收藏与最近使用',
        category: 'Navigation',
        keywords: ['overview', 'home', '首页', '概览'],
        shortcut: 'Alt+0',
        iconType: 'overview',
      },
      ...toolItems,
      {
        id: 'settings',
        title: 'Settings · 偏好与离线隐私',
        subtitle: '主题、本地存储管理、PWA 离线状态与快捷键说明',
        category: 'Navigation',
        keywords: ['settings', 'preferences', 'theme', 'privacy', 'offline', '设置', '主题', '隐私'],
        iconType: 'settings',
      },
    ];
  }, [isFavorite]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allItems;
    return allItems.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.keywords.some((k) => k.toLowerCase().includes(q)),
    );
  }, [allItems, query]);

  useEffect(() => {
    if (commandOpen) {
      setQuery('');
      setSelectedIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 10);
    }
  }, [commandOpen]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  if (!commandOpen) return null;

  const handleSelect = (page: PageId) => {
    navigate(page);
    setCommandOpen(false);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setSelectedIndex((prev) => (filtered.length ? (prev + 1) % filtered.length : 0));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setSelectedIndex((prev) =>
        filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0,
      );
    } else if (event.key === 'Enter' && filtered[selectedIndex]) {
      event.preventDefault();
      handleSelect(filtered[selectedIndex].id);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      setCommandOpen(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/55 px-4 pt-[12vh]"
      onClick={() => setCommandOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label="快速搜索工具"
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-lg border border-border-strong bg-bg-surface shadow-panel animate-in fade-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 border-b border-border px-3.5 py-2.5">
          <Search className="h-4 w-4 text-fg-muted" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="搜索工具、功能或快捷键 (如 json, jwt, regex, 时间戳)..."
            className="w-full bg-transparent text-xs text-fg-primary placeholder:text-fg-muted focus:outline-none"
          />
          <kbd className="rounded border border-border bg-bg-elevated px-1.5 py-0.5 text-2xs text-fg-muted">
            ESC
          </kbd>
        </div>

        <div className="max-h-[340px] overflow-y-auto p-1.5">
          {filtered.length === 0 ? (
            <div className="py-10 text-center text-xs text-fg-muted">
              未找到匹配「{query}」的工具
            </div>
          ) : (
            filtered.map((item, idx) => {
              const active = idx === selectedIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setSelectedIndex(idx)}
                  onClick={() => handleSelect(item.id)}
                  className={cn(
                    'flex w-full items-center justify-between gap-3 rounded-md px-2.5 py-2 text-left transition-colors',
                    active ? 'bg-accent/15 text-fg-primary' : 'text-fg-secondary hover:bg-bg-elevated',
                  )}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={cn(
                        'flex h-7 w-7 shrink-0 items-center justify-center rounded border',
                        active
                          ? 'border-accent/40 bg-accent/15 text-accent'
                          : 'border-border bg-bg-elevated text-fg-secondary',
                      )}
                    >
                      {item.iconType === 'overview' ? (
                        <LayoutGrid className="h-3.5 w-3.5" />
                      ) : item.iconType === 'settings' ? (
                        <Settings className="h-3.5 w-3.5" />
                      ) : (
                        <ToolIcon name={item.toolIcon!} className="h-3.5 w-3.5" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate text-xs font-medium text-fg-primary">
                          {item.title}
                        </span>
                        {item.favorited && (
                          <Star className="h-3 w-3 shrink-0 fill-status-warning text-status-warning" />
                        )}
                      </div>
                      <p className="truncate text-2xs text-fg-muted">{item.subtitle}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {item.shortcut && (
                      <kbd className="hidden rounded border border-border bg-bg-elevated px-1.5 py-0.5 text-2xs text-fg-muted sm:inline">
                        {item.shortcut}
                      </kbd>
                    )}
                    <ArrowRight
                      className={cn(
                        'h-3.5 w-3.5 transition-opacity',
                        active ? 'opacity-100 text-accent' : 'opacity-0',
                      )}
                    />
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between border-t border-border bg-bg-sidebar px-3.5 py-2 text-2xs text-fg-muted">
          <span>↑↓ 选择 · Enter 打开</span>
          <span>100% 本地运行 · 零数据上传</span>
        </div>
      </div>
    </div>
  );
}
