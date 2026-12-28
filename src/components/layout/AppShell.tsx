import type { ReactNode } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { TopBar } from '@/components/layout/TopBar';
import { CommandPalette } from '@/components/common/CommandPalette';
import { Toaster } from '@/components/ui/toaster';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';

export function AppShell({ children }: { children: ReactNode }) {
  useKeyboardShortcuts();

  return (
    <div className="flex h-full w-full overflow-hidden bg-bg-canvas text-fg-primary">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <TopBar />
        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
      <CommandPalette />
      <Toaster />
    </div>
  );
}
