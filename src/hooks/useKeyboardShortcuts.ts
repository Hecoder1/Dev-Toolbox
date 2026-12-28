import { useEffect } from 'react';
import { useAppStore } from '@/stores/useAppStore';
import { TOOLS_REGISTRY } from '@/lib/tools-registry';

export function useKeyboardShortcuts(): void {
  const { setCommandOpen, commandOpen, navigate, toggleTheme } = useAppStore();

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const isMod = event.metaKey || event.ctrlKey;

      // Ctrl/Cmd + K -> Command palette
      if (isMod && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setCommandOpen(!commandOpen);
        return;
      }

      // Escape -> Close command palette
      if (event.key === 'Escape' && commandOpen) {
        event.preventDefault();
        setCommandOpen(false);
        return;
      }

      // Alt + 1..6 -> Jump to tool, Alt + 0 -> Overview, Alt + T -> Toggle theme
      if (event.altKey && !event.ctrlKey && !event.metaKey) {
        if (event.key === '0') {
          event.preventDefault();
          navigate('overview');
          return;
        }
        if (event.key.toLowerCase() === 't') {
          event.preventDefault();
          toggleTheme();
          return;
        }
        const matched = TOOLS_REGISTRY.find((tool) => tool.shortcut === event.key);
        if (matched) {
          event.preventDefault();
          navigate(matched.id);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [commandOpen, navigate, setCommandOpen, toggleTheme]);
}
