export type PageId =
  | 'overview'
  | 'json-formatter'
  | 'json-diff'
  | 'timestamp'
  | 'jwt-decoder'
  | 'regex-tester'
  | 'url-encoder'
  | 'settings';

export type ToolId = Exclude<PageId, 'overview' | 'settings'>;

export type ToolCategory = 'Data & JSON' | 'Time & Auth' | 'Text & Web';

export type ThemeMode = 'dark' | 'light';

export interface ToolDefinition {
  id: ToolId;
  name: string;
  cnName: string;
  shortDescription: string;
  description: string;
  category: ToolCategory;
  keywords: string[];
  shortcut: string;
  iconName:
    | 'Braces'
    | 'GitCompareArrows'
    | 'Clock'
    | 'KeyRound'
    | 'Regex'
    | 'Link2';
}

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant?: 'default' | 'success' | 'error';
}
