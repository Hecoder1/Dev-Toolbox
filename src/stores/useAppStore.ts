import { createContext, createElement, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { PageId, ThemeMode, ToolId } from '@/types/tool';
import { TOOLS_REGISTRY } from '@/lib/tools-registry';

const STORAGE_KEY = 'dev-toolbox:prefs:v1';

interface StoredPrefs {
  theme: ThemeMode;
  favorites: ToolId[];
  recentTools: ToolId[];
}

const VALID_TOOL_IDS = new Set<string>(TOOLS_REGISTRY.map((t) => t.id));
const VALID_PAGE_IDS = new Set<string>(['overview', 'settings', ...TOOLS_REGISTRY.map((t) => t.id)]);

function isToolId(value: string): value is ToolId {
  return VALID_TOOL_IDS.has(value);
}

function isPageId(value: string): value is PageId {
  return VALID_PAGE_IDS.has(value);
}

function loadPrefs(): StoredPrefs {
  const fallback: StoredPrefs = {
    theme: 'dark',
    favorites: ['json-formatter', 'jwt-decoder'],
    recentTools: [],
  };

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<StoredPrefs>;
    return {
      theme: parsed.theme === 'light' ? 'light' : 'dark',
      favorites: Array.isArray(parsed.favorites)
        ? parsed.favorites.filter((id): id is ToolId => typeof id === 'string' && isToolId(id))
        : fallback.favorites,
      recentTools: Array.isArray(parsed.recentTools)
        ? parsed.recentTools.filter((id): id is ToolId => typeof id === 'string' && isToolId(id)).slice(0, 6)
        : [],
    };
  } catch {
    return fallback;
  }
}

function getInitialPageFromHash(): PageId {
  const rawHash = window.location.hash.replace(/^#\/?/, '').trim();
  if (rawHash && isPageId(rawHash)) {
    return rawHash;
  }
  return 'overview';
}

interface AppStoreValue {
  activePage: PageId;
  theme: ThemeMode;
  favorites: ToolId[];
  recentTools: ToolId[];
  commandOpen: boolean;
  sidebarOpen: boolean;
  navigate: (page: PageId) => void;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  toggleFavorite: (toolId: ToolId) => void;
  isFavorite: (toolId: ToolId) => boolean;
  clearRecentTools: () => void;
  resetPreferences: () => void;
  setCommandOpen: (open: boolean) => void;
  setSidebarOpen: (open: boolean) => void;
}

const AppStoreContext = createContext<AppStoreValue | null>(null);

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [prefs, setPrefs] = useState<StoredPrefs>(() => loadPrefs());
  const [activePage, setActivePage] = useState<PageId>(() => getInitialPageFromHash());
  const [commandOpen, setCommandOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Sync theme class to <html> and meta theme-color
  useEffect(() => {
    const root = document.documentElement;
    if (prefs.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', prefs.theme === 'dark' ? '#0f1115' : '#f8f9fb');
    }
  }, [prefs.theme]);

  // Persist ONLY non-sensitive UI preferences (theme, favorites, recentTools)
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [prefs]);

  // Keep hash routing synchronized with browser back/forward
  useEffect(() => {
    const onHashChange = () => {
      const next = getInitialPageFromHash();
      setActivePage(next);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((page: PageId) => {
    setActivePage(page);
    setSidebarOpen(false);
    const targetHash = page === 'overview' ? '#/' : `#/${page}`;
    if (window.location.hash !== targetHash) {
      window.history.pushState(null, '', targetHash);
    }
    if (isToolId(page)) {
      setPrefs((prev) => ({
        ...prev,
        recentTools: [page, ...prev.recentTools.filter((id) => id !== page)].slice(0, 6),
      }));
    }
  }, []);

  const setTheme = useCallback((theme: ThemeMode) => {
    setPrefs((prev) => ({ ...prev, theme }));
  }, []);

  const toggleTheme = useCallback(() => {
    setPrefs((prev) => ({ ...prev, theme: prev.theme === 'dark' ? 'light' : 'dark' }));
  }, []);

  const toggleFavorite = useCallback((toolId: ToolId) => {
    setPrefs((prev) => {
      const exists = prev.favorites.includes(toolId);
      return {
        ...prev,
        favorites: exists
          ? prev.favorites.filter((id) => id !== toolId)
          : [...prev.favorites, toolId],
      };
    });
  }, []);

  const isFavorite = useCallback(
    (toolId: ToolId) => prefs.favorites.includes(toolId),
    [prefs.favorites],
  );

  const clearRecentTools = useCallback(() => {
    setPrefs((prev) => ({ ...prev, recentTools: [] }));
  }, []);

  const resetPreferences = useCallback(() => {
    setPrefs({
      theme: 'dark',
      favorites: [],
      recentTools: [],
    });
  }, []);

  const value = useMemo<AppStoreValue>(
    () => ({
      activePage,
      theme: prefs.theme,
      favorites: prefs.favorites,
      recentTools: prefs.recentTools,
      commandOpen,
      sidebarOpen,
      navigate,
      setTheme,
      toggleTheme,
      toggleFavorite,
      isFavorite,
      clearRecentTools,
      resetPreferences,
      setCommandOpen,
      setSidebarOpen,
    }),
    [
      activePage,
      prefs.theme,
      prefs.favorites,
      prefs.recentTools,
      commandOpen,
      sidebarOpen,
      navigate,
      setTheme,
      toggleTheme,
      toggleFavorite,
      isFavorite,
      clearRecentTools,
      resetPreferences,
    ],
  );

  return createElement(AppStoreContext.Provider, { value }, children);
}

export function useAppStore(): AppStoreValue {
  const ctx = useContext(AppStoreContext);
  if (!ctx) {
    throw new Error('useAppStore must be used within AppStoreProvider');
  }
  return ctx;
}
