import type { Metadata } from 'next';
import SearchClient from '@/components/SearchClient';

export const metadata: Metadata = {
  title: '搜索',
  description: '全文搜索 Roti 博客的文章标题、正文与标签。',
};

export default function SearchPage() {
  return (
    <div className="container page search-page">
      <header className="page-header">
        <h1 className="page-title">搜索</h1>
        <p className="page-subtitle">
          支持按标题、正文与标签检索，结果直接跳转到对应文章。
        </p>
      </header>
      <SearchClient />
    </div>
  );
}
