import {
  Braces,
  GitCompareArrows,
  Clock,
  KeyRound,
  Regex,
  Link2,
  type LucideProps,
} from 'lucide-react';
import type { ToolDefinition } from '@/types/tool';

const ICON_MAP = {
  Braces,
  GitCompareArrows,
  Clock,
  KeyRound,
  Regex,
  Link2,
} as const;

interface ToolIconProps extends LucideProps {
  name: ToolDefinition['iconName'];
}

export function ToolIcon({ name, ...props }: ToolIconProps) {
  const Icon = ICON_MAP[name];
  return <Icon {...props} />;
}
