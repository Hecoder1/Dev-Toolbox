import { Suspense, lazy } from 'react';
import { AppStoreProvider, useAppStore } from '@/stores/useAppStore';
import { ToastProvider } from '@/hooks/useToast';
import { AppShell } from '@/components/layout/AppShell';
import { OverviewPage } from '@/pages/OverviewPage';
import { SettingsPage } from '@/pages/SettingsPage';

const JsonFormatterPage = lazy(() =>
  import('@/features/json-formatter/JsonFormatterPage').then((m) => ({
    default: m.JsonFormatterPage,
  })),
);
const JsonDiffPage = lazy(() =>
  import('@/features/json-diff/JsonDiffPage').then((m) => ({
    default: m.JsonDiffPage,
  })),
);
const TimestampPage = lazy(() =>
  import('@/features/timestamp/TimestampPage').then((m) => ({
    default: m.TimestampPage,
  })),
);
const JwtDecoderPage = lazy(() =>
  import('@/features/jwt-decoder/JwtDecoderPage').then((m) => ({
    default: m.JwtDecoderPage,
  })),
);
const RegexTesterPage = lazy(() =>
  import('@/features/regex-tester/RegexTesterPage').then((m) => ({
    default: m.RegexTesterPage,
  })),
);
const UrlEncoderPage = lazy(() =>
  import('@/features/url-encoder/UrlEncoderPage').then((m) => ({
    default: m.UrlEncoderPage,
  })),
);

function ToolLoadingFallback() {
  return (
    <div className="flex h-full min-h-[320px] items-center justify-center text-xs text-fg-muted">
      正在加载工具模块...
    </div>
  );
}

function ActivePageRenderer() {
  const { activePage } = useAppStore();

  switch (activePage) {
    case 'overview':
      return <OverviewPage />;
    case 'settings':
      return <SettingsPage />;
    case 'json-formatter':
      return <JsonFormatterPage />;
    case 'json-diff':
      return <JsonDiffPage />;
    case 'timestamp':
      return <TimestampPage />;
    case 'jwt-decoder':
      return <JwtDecoderPage />;
    case 'regex-tester':
      return <RegexTesterPage />;
    case 'url-encoder':
      return <UrlEncoderPage />;
  }
}

export function App() {
  return (
    <ToastProvider>
      <AppStoreProvider>
        <AppShell>
          <Suspense fallback={<ToolLoadingFallback />}>
            <ActivePageRenderer />
          </Suspense>
        </AppShell>
      </AppStoreProvider>
    </ToastProvider>
  );
}

export default App;
