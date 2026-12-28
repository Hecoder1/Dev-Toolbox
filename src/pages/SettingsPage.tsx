import { useEffect, useState } from 'react';
import {
  Sun,
  Moon,
  ShieldCheck,
  WifiOff,
  Trash2,
  Keyboard,
  HardDrive,
  RefreshCw,
} from 'lucide-react';
import { APP_VERSION, TOOLS_REGISTRY } from '@/lib/tools-registry';
import { useAppStore } from '@/stores/useAppStore';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import { useToast } from '@/hooks/useToast';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export function SettingsPage() {
  const { theme, setTheme, favorites, recentTools, clearRecentTools, resetPreferences } =
    useAppStore();
  const isOnline = useOnlineStatus();
  const { toast } = useToast();
  const [swStatus, setSwStatus] = useState<'checking' | 'active' | 'unsupported' | 'unregistered'>(
    'checking',
  );

  const checkServiceWorker = async () => {
    if (!('serviceWorker' in navigator)) {
      setSwStatus('unsupported');
      return;
    }
    try {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg && (reg.active || reg.installing || reg.waiting)) {
        setSwStatus('active');
      } else {
        setSwStatus('unregistered');
      }
    } catch {
      setSwStatus('unregistered');
    }
  };

  useEffect(() => {
    void checkServiceWorker();
  }, []);

  const handleClearRecent = () => {
    clearRecentTools();
    toast({ title: '已清空最近使用记录', variant: 'success' });
  };

  const handleResetAll = () => {
    resetPreferences();
    toast({ title: '已重置界面偏好设置', variant: 'success' });
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 space-y-6">
      <div>
        <h1 className="text-base font-semibold text-fg-primary">Settings · 偏好与隐私说明</h1>
        <p className="mt-1 text-xs text-fg-secondary">
          管理主题外观、本地存储偏好、离线缓存状态与全局键盘快捷键。
        </p>
      </div>

      {/* Appearance */}
      <section className="rounded-lg border border-border bg-bg-surface p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xs font-semibold text-fg-primary">主题外观</h2>
            <p className="mt-0.5 text-2xs text-fg-muted">
              默认深灰暗色模式，适配长时间编码与低眩光环境。
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant={theme === 'dark' ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => setTheme('dark')}
            >
              <Moon className="h-3.5 w-3.5" />
              深色主题
            </Button>
            <Button
              variant={theme === 'light' ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => setTheme('light')}
            >
              <Sun className="h-3.5 w-3.5" />
              浅色主题
            </Button>
          </div>
        </div>
      </section>

      {/* Offline & Privacy */}
      <section className="rounded-lg border border-border bg-bg-surface p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-status-success" />
            <h2 className="text-xs font-semibold text-fg-primary">隐私与离线运行状态</h2>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={isOnline ? 'success' : 'warning'}>
              {isOnline ? '网络在线' : '离线运行中'}
            </Badge>
            <Badge
              variant={
                swStatus === 'active'
                  ? 'success'
                  : swStatus === 'checking'
                    ? 'neutral'
                    : 'warning'
              }
            >
              {swStatus === 'active'
                ? 'SW 离线缓存已激活'
                : swStatus === 'checking'
                  ? '检测 SW 中...'
                  : swStatus === 'unsupported'
                    ? '浏览器不支持 SW'
                    : '开发模式 / 待激活'}
            </Badge>
            <Button
              variant="ghost"
              size="xs"
              onClick={() => void checkServiceWorker()}
              title="重新检测 Service Worker 状态"
            >
              <RefreshCw className="h-3 w-3" />
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-2xs text-fg-secondary">
          <div className="rounded-md border border-border bg-bg-canvas p-3 space-y-1">
            <div className="font-medium text-fg-primary flex items-center gap-1.5">
              <HardDrive className="h-3.5 w-3.5 text-accent" />
              本地存储白名单
            </div>
            <p className="leading-relaxed">
              仅在 <code className="font-mono text-fg-primary">localStorage</code> 中存储主题模式、
              收藏列表（{favorites.length} 项）和最近使用工具（{recentTools.length} 项）。
              所有工具输入框内容仅驻留内存，刷新或关闭标签页即销毁。
            </p>
          </div>
          <div className="rounded-md border border-border bg-bg-canvas p-3 space-y-1">
            <div className="font-medium text-fg-primary flex items-center gap-1.5">
              <WifiOff className="h-3.5 w-3.5 text-status-success" />
              零外部依赖承诺
            </div>
            <p className="leading-relaxed">
              不使用任何远程 CDN、不加载外部字体、不含埋点与第三方分析脚本，JWT / JSON / Regex /
              URL 全部在本地浏览器引擎执行。
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <Button
            variant="secondary"
            size="sm"
            disabled={recentTools.length === 0}
            onClick={handleClearRecent}
          >
            <Trash2 className="h-3.5 w-3.5" />
            清空最近使用
          </Button>
          <Button variant="danger" size="sm" onClick={handleResetAll}>
            重置全部偏好
          </Button>
        </div>
      </section>

      {/* Keyboard Shortcuts */}
      <section className="rounded-lg border border-border bg-bg-surface p-5 space-y-3">
        <div className="flex items-center gap-2">
          <Keyboard className="h-4 w-4 text-accent" />
          <h2 className="text-xs font-semibold text-fg-primary">全局快捷键</h2>
        </div>

        <div className="divide-y divide-border-subtle rounded-md border border-border bg-bg-canvas text-xs">
          <div className="flex items-center justify-between px-3.5 py-2">
            <span className="text-fg-secondary">打开全局工具搜索面板</span>
            <kbd className="rounded border border-border bg-bg-elevated px-1.5 py-0.5 text-2xs">
              Ctrl / Cmd + K
            </kbd>
          </div>
          <div className="flex items-center justify-between px-3.5 py-2">
            <span className="text-fg-secondary">切换深色 / 浅色主题</span>
            <kbd className="rounded border border-border bg-bg-elevated px-1.5 py-0.5 text-2xs">
              Alt + T
            </kbd>
          </div>
          <div className="flex items-center justify-between px-3.5 py-2">
            <span className="text-fg-secondary">返回首页 Overview</span>
            <kbd className="rounded border border-border bg-bg-elevated px-1.5 py-0.5 text-2xs">
              Alt + 0
            </kbd>
          </div>
          {TOOLS_REGISTRY.map((tool) => (
            <div key={tool.id} className="flex items-center justify-between px-3.5 py-2">
              <span className="text-fg-secondary">
                切换到 {tool.name} ({tool.cnName})
              </span>
              <kbd className="rounded border border-border bg-bg-elevated px-1.5 py-0.5 text-2xs">
                Alt + {tool.shortcut}
              </kbd>
            </div>
          ))}
        </div>

        <div className="text-right text-2xs text-fg-muted font-mono">
          Dev Toolbox {APP_VERSION}
        </div>
      </section>
    </div>
  );
}
