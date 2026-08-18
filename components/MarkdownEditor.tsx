'use client';

import { useEffect, useRef, useState } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { markdown } from '@codemirror/lang-markdown';
import type { EditorView } from '@codemirror/view';
import { undo, redo } from '@codemirror/commands';
import { createTheme } from '@uiw/codemirror-themes';
import { tags as t } from '@lezer/highlight';
import MarkdownView from './Markdown';

const DRAFT_KEY = 'roti-editor-draft';

const STARTER = `# 未命名文档

欢迎使用 **Roti 在线 Markdown 编辑器**。

## 支持语法

- **加粗**、*斜体*、~~删除线~~
- [链接](https://example.com)
- \`行内代码\`

> 引用块

\`\`\`js
console.log('hello roti');
\`\`\`

| 列 1 | 列 2 |
| --- | --- |
| A | B |
`;

/* ---------- CodeMirror 主题（与 Roti 双主题一致） ---------- */
const editorLight = createTheme({
  theme: 'light',
  settings: {
    background: '#fffdf7',
    foreground: '#33261a',
    caret: '#b96414',
    selection: '#f3e0c2',
    selectionMatch: '#efd9a7',
    gutterBackground: '#faf5ec',
    gutterForeground: '#93826c',
    gutterBorder: 'transparent',
    lineHighlight: '#f6ecdb',
    fontFamily: "SFMono-Regular, 'Cascadia Code', Consolas, monospace",
  },
  styles: [
    { tag: t.heading, color: '#8f4a10', fontWeight: '700' },
    { tag: t.heading1, fontSize: '1.32em' },
    { tag: t.heading2, fontSize: '1.16em' },
    { tag: t.heading3, fontSize: '1.04em' },
    { tag: t.strong, color: '#8f4a10', fontWeight: '700' },
    { tag: t.emphasis, color: '#b96414', fontStyle: 'italic' },
    { tag: t.strikethrough, textDecoration: 'line-through' },
    { tag: t.link, color: '#b96414', textDecoration: 'underline' },
    { tag: t.url, color: '#7f8c52' },
    { tag: t.monospace, color: '#a34d26' },
    { tag: t.quote, color: '#93826c', fontStyle: 'italic' },
    { tag: [t.meta, t.processingInstruction, t.contentSeparator], color: '#93826c' },
  ],
});

const editorDark = createTheme({
  theme: 'dark',
  settings: {
    background: '#241d13',
    foreground: '#f1e7d6',
    caret: '#e8913a',
    selection: '#3c2d1a',
    selectionMatch: '#4a3822',
    gutterBackground: '#19140e',
    gutterForeground: '#a08d72',
    gutterBorder: 'transparent',
    lineHighlight: '#2d2418',
    fontFamily: "SFMono-Regular, 'Cascadia Code', Consolas, monospace",
  },
  styles: [
    { tag: t.heading, color: '#f2a45c', fontWeight: '700' },
    { tag: t.heading1, fontSize: '1.32em' },
    { tag: t.heading2, fontSize: '1.16em' },
    { tag: t.heading3, fontSize: '1.04em' },
    { tag: t.strong, color: '#f2a45c', fontWeight: '700' },
    { tag: t.emphasis, color: '#e8913a', fontStyle: 'italic' },
    { tag: t.strikethrough, textDecoration: 'line-through' },
    { tag: t.link, color: '#e8913a', textDecoration: 'underline' },
    { tag: t.url, color: '#a7c080' },
    { tag: t.monospace, color: '#e67e80' },
    { tag: t.quote, color: '#a08d72', fontStyle: 'italic' },
    { tag: [t.meta, t.processingInstruction, t.contentSeparator], color: '#a08d72' },
  ],
});

type Pane = 'split' | 'edit' | 'preview';

/** 轻量工具栏按钮 */
function ToolButton({
  label,
  title,
  onClick,
}: {
  label: string;
  title: string;
  onClick: () => void;
}) {
  return (
    <button type="button" className="tool-btn" title={title} aria-label={title} onClick={onClick}>
      {label}
    </button>
  );
}

export default function MarkdownEditor() {
  const [value, setValue] = useState<string>(() => {
    try {
      return localStorage.getItem(DRAFT_KEY) ?? STARTER;
    } catch {
      return STARTER;
    }
  });
  const [filename, setFilename] = useState('untitled');
  const [saveStatus, setSaveStatus] = useState('');
  const [pane, setPane] = useState<Pane>('split');
  const [isDark, setIsDark] = useState(false);

  const editorViewRef = useRef<EditorView | null>(null);
  const autosaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  /* 跟随全局 data-theme（导航栏的切换按钮） */
  useEffect(() => {
    const apply = () => setIsDark(document.documentElement.getAttribute('data-theme') === 'dark');
    apply();
    const mo = new MutationObserver(apply);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => mo.disconnect();
  }, []);

  /* 自动保存（防抖写入 localStorage） */
  function scheduleAutosave(next: string) {
    if (autosaveTimer.current) clearTimeout(autosaveTimer.current);
    autosaveTimer.current = setTimeout(() => {
      try {
        localStorage.setItem(DRAFT_KEY, next);
        setSaveStatus(`已自动保存 ${new Date().toLocaleTimeString('zh-CN')}`);
      } catch {
        setSaveStatus('自动保存失败（内容可能过大）');
      }
    }, 800);
  }

  /* ---------- 编辑操作辅助 ---------- */
  const view = () => editorViewRef.current;

  function wrap(before: string, after: string, placeholder = '') {
    const v = view();
    if (!v) return;
    const { state } = v;
    const { from, to } = state.selection.main;
    const selected = state.sliceDoc(from, to);
    const insert = selected ? `${before}${selected}${after}` : `${before}${placeholder}${after}`;
    v.dispatch({
      changes: { from, to, insert },
      selection: selected
        ? { anchor: from + insert.length }
        : { anchor: from + before.length, head: from + before.length + placeholder.length },
      scrollIntoView: true,
    });
    v.focus();
  }

  function insertText(text: string) {
    const v = view();
    if (!v) return;
    const { from, to } = v.state.selection.main;
    v.dispatch({ changes: { from, to, insert: text }, selection: { anchor: from + text.length } });
    v.focus();
  }

  /** 对选区内的每一行加前缀 */
  function prefixLines(prefix: string) {
    const v = view();
    if (!v) return;
    const { state } = v;
    const { from, to } = state.selection.main;
    const start = state.doc.lineAt(from);
    const end = state.doc.lineAt(to);
    const parts: string[] = [];
    for (let n = start.number; n <= end.number; n++) parts.push(prefix + state.doc.line(n).text);
    v.dispatch({ changes: { from: start.from, to: end.to, insert: parts.join('\n') }, scrollIntoView: true });
    v.focus();
  }

  /** 设置标题级别（先清除已有 # 前缀再添加） */
  function setHeading(level: number) {
    const v = view();
    if (!v) return;
    const { state } = v;
    const { from, to } = state.selection.main;
    const start = state.doc.lineAt(from);
    const end = state.doc.lineAt(to);
    const prefix = '#'.repeat(level) + ' ';
    const parts: string[] = [];
    for (let n = start.number; n <= end.number; n++) {
      parts.push(prefix + state.doc.line(n).text.replace(/^#{1,6}\s+/, ''));
    }
    v.dispatch({ changes: { from: start.from, to: end.to, insert: parts.join('\n') }, scrollIntoView: true });
    v.focus();
  }

  /* ---------- 保存 / 打开 / 图片 ---------- */
  function downloadMd() {
    const blob = new Blob([value], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${filename.replace(/\.md$/i, '') || 'untitled'}.md`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setSaveStatus(`已下载 ${a.download}`);
  }

  function openMd(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result ?? '');
      setValue(text);
      setFilename(file.name.replace(/\.md$/i, ''));
      scheduleAutosave(text);
      setSaveStatus(`已打开 ${file.name}`);
    };
    reader.readAsText(file);
  }

  function insertImages(files: FileList | null) {
    if (!files || files.length === 0) return;
    Array.from(files).forEach((file) => {
      if (!file.type.startsWith('image/')) return;
      const reader = new FileReader();
      reader.onload = () => {
        const alt = file.name.replace(/\.[^.]+$/, '');
        insertText(`![${alt}](${reader.result})\n`);
        setSaveStatus(`已插入图片：${file.name}`);
      };
      reader.readAsDataURL(file);
    });
  }

  function clearAll() {
    if (window.confirm('确定清空当前内容吗？（本地草稿也会一并清空）')) {
      setValue('');
      try {
        localStorage.removeItem(DRAFT_KEY);
      } catch {
        /* ignore */
      }
      setSaveStatus('已清空');
    }
  }

  const stats = (() => {
    const chars = value.length;
    const lines = value.split('\n').length;
    return { chars, lines };
  })();

  return (
    <div className="editor-shell" data-pane={pane}>
      {/* 工具栏 */}
      <div className="editor-toolbar" role="toolbar" aria-label="编辑工具栏">
        <div className="editor-toolbar-group">
          <ToolButton label="B" title="加粗 (Ctrl+B)" onClick={() => wrap('**', '**', '加粗文字')} />
          <ToolButton label="I" title="斜体" onClick={() => wrap('*', '*', '斜体文字')} />
          <ToolButton label="S̶" title="删除线" onClick={() => wrap('~~', '~~', '删除文字')} />
        </div>
        <div className="editor-toolbar-group">
          <ToolButton label="H1" title="一级标题" onClick={() => setHeading(1)} />
          <ToolButton label="H2" title="二级标题" onClick={() => setHeading(2)} />
          <ToolButton label="H3" title="三级标题" onClick={() => setHeading(3)} />
        </div>
        <div className="editor-toolbar-group">
          <ToolButton label="• 列表" title="无序列表" onClick={() => prefixLines('- ')} />
          <ToolButton label="1. 列表" title="有序列表" onClick={() => prefixLines('1. ')} />
          <ToolButton label="☑ 任务" title="任务列表" onClick={() => prefixLines('- [ ] ')} />
          <ToolButton label="❝ 引用" title="引用块" onClick={() => prefixLines('> ')} />
        </div>
        <div className="editor-toolbar-group">
          <ToolButton label="` `" title="行内代码" onClick={() => wrap('`', '`', 'code')} />
          <ToolButton
            label="{ }"
            title="代码块"
            onClick={() => wrap('\n```js\n', '\n```\n', '在这里写代码')}
          />
          <ToolButton label="链接" title="插入链接" onClick={() => wrap('[', '](https://)', '链接文字')} />
          <ToolButton
            label="表格"
            title="插入表格"
            onClick={() => insertText('\n| 列 1 | 列 2 | 列 3 |\n| --- | --- | --- |\n| 内容 | 内容 | 内容 |\n')}
          />
          <ToolButton label="—" title="分隔线" onClick={() => insertText('\n---\n')} />
          <ToolButton label="🖼 图片" title="从本地插入图片" onClick={() => imageInputRef.current?.click()} />
        </div>
        <div className="editor-toolbar-group editor-toolbar-group--right">
          <ToolButton label="↺" title="撤销" onClick={() => { const v = view(); if (v) undo(v); }} />
          <ToolButton label="↻" title="重做" onClick={() => { const v = view(); if (v) redo(v); }} />
          <div className="editor-pane-toggle" role="group" aria-label="视图切换">
            <button type="button" className={pane === 'edit' ? 'active' : ''} onClick={() => setPane('edit')}>
              编辑
            </button>
            <button type="button" className={pane === 'split' ? 'active' : ''} onClick={() => setPane('split')}>
              分屏
            </button>
            <button type="button" className={pane === 'preview' ? 'active' : ''} onClick={() => setPane('preview')}>
              预览
            </button>
          </div>
        </div>
      </div>

      {/* 双栏：编辑 / 预览 */}
      <div className="editor-layout">
        <div className="editor-pane editor-pane--edit">
          <div className="editor-pane-head">
            <span>编辑（Markdown 源码）</span>
            <span>{stats.chars} 字 · {stats.lines} 行</span>
          </div>
          <div className="editor-codemirror">
            <CodeMirror
              value={value}
              height="72vh"
              theme={isDark ? editorDark : editorLight}
              extensions={[markdown()]}
              onChange={(next) => {
                setValue(next);
                scheduleAutosave(next);
              }}
              onCreateEditor={(v) => {
                editorViewRef.current = v;
              }}
              placeholder="在这里用 Markdown 写作……"
              aria-label="Markdown 编辑器"
            />
          </div>
        </div>

        <div className="editor-pane editor-pane--preview">
          <div className="editor-pane-head">
            <span>实时预览</span>
            <span>HTML 渲染结果</span>
          </div>
          <div className="editor-preview">
            {value.trim() ? (
              <MarkdownView content={value} />
            ) : (
              <p className="editor-preview-empty">还没有内容，写点什么吧。</p>
            )}
          </div>
        </div>
      </div>

      {/* 底栏：文件名 / 保存状态 / 打开与下载 */}
      <div className="editor-footer">
        <label className="editor-filename">
          文件名
          <input
            type="text"
            value={filename}
            onChange={(e) => setFilename(e.target.value)}
            placeholder="untitled"
            aria-label="文件名"
          />
          <span className="editor-filename-ext">.md</span>
        </label>
        <span className="editor-status" aria-live="polite">
          {saveStatus}
        </span>
        <span className="editor-spacer" />
        <button type="button" className="tool-btn" onClick={() => fileInputRef.current?.click()}>
          📂 打开 .md
        </button>
        <button type="button" className="tool-btn tool-btn--primary" onClick={downloadMd}>
          💾 下载 .md
        </button>
        <button type="button" className="tool-btn tool-btn--danger" onClick={clearAll}>
          清空
        </button>
      </div>

      {/* 隐藏的文件选择器 */}
      <input
        ref={imageInputRef}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(e) => {
          insertImages(e.target.files);
          e.target.value = '';
        }}
      />
      <input
        ref={fileInputRef}
        type="file"
        accept=".md,.markdown,text/markdown,text/plain"
        hidden
        onChange={(e) => {
          openMd(e.target.files);
          e.target.value = '';
        }}
      />
    </div>
  );
}
