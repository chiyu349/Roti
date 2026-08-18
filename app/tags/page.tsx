import type { Metadata } from 'next';
import Link from 'next/link';
import { getAllTags } from '@/lib/posts';
import { clamp } from '@/lib/utils';

export const metadata: Metadata = {
  title: '标签',
  description: '按标签浏览 Roti 博客的全部文章。',
};

export default function TagsPage() {
  const tags = getAllTags();

  return (
    <div className="container page">
      <header className="page-header">
        <h1 className="page-title">标签云</h1>
        <p className="page-subtitle">
          共 {tags.length} 个标签，按文章数量排列；点击任意标签查看对应文章。
        </p>
      </header>

      {tags.length === 0 ? (
        <p className="page-empty">还没有任何标签，去写第一篇文章吧。</p>
      ) : (
        <section className="tag-cloud" aria-label="全部标签">
          {tags.map(({ tag, count }) => (
            <Link
              key={tag}
              href={`/tags/${encodeURIComponent(tag)}`}
              className={`tag-cloud-item size-${clamp(count, 1, 4)}`}
            >
              <span className="tag-cloud-hash">#</span>
              {tag}
              <span className="tag-cloud-count">{count}</span>
            </Link>
          ))}
        </section>
      )}
    </div>
  );
}
