'use client';

import dynamic from 'next/dynamic';

// CodeMirror 依赖浏览器 API，需在客户端按需加载（ssr: false）
const MarkdownEditor = dynamic(() => import('./MarkdownEditor'), {
  ssr: false,
  loading: () => (
    <div className="editor-loading" aria-label="编辑器加载中">
      正在预热烤箱、加载编辑器……
    </div>
  ),
});

export default function EditorLoader() {
  return <MarkdownEditor />;
}
