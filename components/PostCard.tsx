import Link from 'next/link';
import type { PostSummary } from '@/lib/types';
import { formatDate } from '@/lib/format';
import { TagBadge } from './TagBadge';

/** 文章卡片：封面 + 标题 + 元信息 + 摘要 + 标签预览 */
export function PostCard({ post }: { post: PostSummary }) {
  return (
    <article className="post-card">
      {post.cover && (
        <Link href={`/posts/${post.slug}`} className="post-card-cover" tabIndex={-1} aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={post.cover} alt="" loading="lazy" />
        </Link>
      )}
      <div className="post-card-body">
        <div className="post-card-meta">
          <time dateTime={post.date}>{formatDate(post.date)}</time>
          <span className="post-card-meta-dot">·</span>
          <span>约 {post.readingTime} 分钟</span>
        </div>
        <h2 className="post-card-title">
          <Link href={`/posts/${post.slug}`}>{post.title}</Link>
        </h2>
        <p className="post-card-excerpt">{post.excerpt}</p>
        {post.tags.length > 0 && (
          <div className="tag-row">
            {post.tags.map((tag) => (
              <TagBadge key={tag} tag={tag} />
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
