import { memo, useMemo } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { json } from '@codemirror/lang-json';
import { EditorView } from '@codemirror/view';
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { tags } from '@lezer/highlight';
import { useAppStore } from '@/stores/useAppStore';
import { cn } from '@/lib/utils';

const darkEditorTheme = EditorView.theme(
  {
    '&': {
      backgroundColor: '#11141a',
      color: '#e6eaf2',
      height: '100%',
    },
    '.cm-content': {
      caretColor: '#818cf8',
      padding: '10px 0',
    },
    '.cm-cursor, .cm-dropCursor': {
      borderLeftColor: '#818cf8',
    },
    '&.cm-focused .cm-selectionBackground, .cm-selectionBackground, .cm-content ::selection': {
      backgroundColor: 'rgba(112, 117, 240, 0.28)',
    },
    '.cm-activeLine': {
      backgroundColor: 'rgba(255, 255, 255, 0.03)',
    },
    '.cm-gutters': {
      backgroundColor: '#11141a',
      color: '#5a6375',
      borderRight: '1px solid #1e222c',
      paddingRight: '4px',
    },
    '.cm-activeLineGutter': {
      backgroundColor: 'rgba(255, 255, 255, 0.04)',
      color: '#9ca5b4',
    },
    '.cm-foldPlaceholder': {
      backgroundColor: '#1d212b',
      border: '1px solid #2d3342',
      color: '#9ca5b4',
    },
    '.cm-matchingBracket': {
      backgroundColor: 'rgba(112, 117, 240, 0.22)',
      outline: '1px solid rgba(112, 117, 240, 0.45)',
    },
  },
  { dark: true },
);

const lightEditorTheme = EditorView.theme(
  {
    '&': {
      backgroundColor: '#ffffff',
      color: '#111827',
      height: '100%',
    },
    '.cm-content': {
      caretColor: '#4f46e5',
      padding: '10px 0',
    },
    '.cm-cursor, .cm-dropCursor': {
      borderLeftColor: '#4f46e5',
    },
    '&.cm-focused .cm-selectionBackground, .cm-selectionBackground, .cm-content ::selection': {
      backgroundColor: 'rgba(79, 70, 229, 0.16)',
    },
    '.cm-activeLine': {
      backgroundColor: 'rgba(17, 24, 39, 0.03)',
    },
    '.cm-gutters': {
      backgroundColor: '#fafbfc',
      color: '#9ca3af',
      borderRight: '1px solid #e5e7eb',
      paddingRight: '4px',
    },
    '.cm-activeLineGutter': {
      backgroundColor: 'rgba(17, 24, 39, 0.04)',
      color: '#4b5563',
    },
    '.cm-matchingBracket': {
      backgroundColor: 'rgba(79, 70, 229, 0.14)',
      outline: '1px solid rgba(79, 70, 229, 0.35)',
    },
  },
  { dark: false },
);

const darkHighlight = HighlightStyle.define([
  { tag: tags.propertyName, color: '#93c5fd' },
  { tag: tags.string, color: '#86efac' },
  { tag: tags.number, color: '#fbbf24' },
  { tag: tags.bool, color: '#c4b5fd' },
  { tag: tags.null, color: '#f87171' },
  { tag: tags.punctuation, color: '#8b95a7' },
  { tag: tags.brace, color: '#cbd5e1' },
  { tag: tags.squareBracket, color: '#cbd5e1' },
]);

const lightHighlight = HighlightStyle.define([
  { tag: tags.propertyName, color: '#2563eb' },
  { tag: tags.string, color: '#15803d' },
  { tag: tags.number, color: '#b45309' },
  { tag: tags.bool, color: '#6d28d9' },
  { tag: tags.null, color: '#dc2626' },
  { tag: tags.punctuation, color: '#6b7280' },
  { tag: tags.brace, color: '#374151' },
  { tag: tags.squareBracket, color: '#374151' },
]);

interface CodeEditorProps {
  value: string;
  onChange?: (value: string) => void;
  language?: 'json' | 'text';
  readOnly?: boolean;
  placeholder?: string;
  className?: string;
  minHeight?: string;
  lineWrapping?: boolean;
}

export const CodeEditor = memo(function CodeEditor({
  value,
  onChange,
  language = 'json',
  readOnly = false,
  placeholder,
  className,
  minHeight = '260px',
  lineWrapping = true,
}: CodeEditorProps) {
  const { theme } = useAppStore();

  const basicSetup = useMemo(() => ({
    lineNumbers: true,
    highlightActiveLineGutter: !readOnly,
    highlightActiveLine: !readOnly,
    foldGutter: language === 'json',
    bracketMatching: true,
    closeBrackets: !readOnly,
    autocompletion: false,
    indentOnInput: true,
    tabSize: 2,
  }), [language, readOnly]);

  const extensions = useMemo(() => {
    const list = [
      theme === 'dark' ? darkEditorTheme : lightEditorTheme,
      syntaxHighlighting(theme === 'dark' ? darkHighlight : lightHighlight),
    ];
    if (language === 'json') {
      list.push(json());
    }
    if (lineWrapping) {
      list.push(EditorView.lineWrapping);
    }
    return list;
  }, [language, lineWrapping, theme]);

  return (
    <div
      className={cn(
        'relative h-full w-full overflow-hidden rounded-md border border-border bg-bg-editor focus-within:border-accent/70 transition-colors',
        className,
      )}
      style={{ minHeight }}
    >
      <CodeMirror
        value={value}
        height="100%"
        minHeight={minHeight}
        theme="none"
        readOnly={readOnly}
        editable={!readOnly}
        placeholder={placeholder}
        extensions={extensions}
        onChange={onChange}
        basicSetup={basicSetup}
      />
    </div>
  );
});
