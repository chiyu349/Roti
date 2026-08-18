import type { Metadata } from 'next';
import EditorLoader from '@/components/EditorLoader';

export const metadata: Metadata = {
  title: 'Markdown 编辑器',
  description: 'Roti 在线 Markdown 编辑器：实时预览、语法高亮、本地保存与图片插入。',
};

export default function EditorPage() {
  return (
    <div className="container page editor-page">
      <header className="page-header">
        <h1 className="page-title">Markdown 编辑器</h1>
        <p className="page-subtitle">
          左侧编写、右侧实时预览；支持工具栏快捷操作、自动保存与本地图片插入。
        </p>
      </header>
      <EditorLoader />
    </div>
  );
}
