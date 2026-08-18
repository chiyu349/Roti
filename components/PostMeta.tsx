import type { PostSummary } from '@/lib/types';
import { formatDate } from '@/lib/format';
import { TagBadge } from './TagBadge';

/** 文章元信息行：作者 · 发布时间 · 预估阅读时长（详情页头部，标签带 Pagefind 索引） */
export function PostMeta({ post }: { post: PostSummary }) {
  return (
    <div className="post-meta">
      <span className="post-meta-author">{post.author ?? '佚名'}</span>
      <span className="post-meta-dot">·</span>
      <time dateTime={post.date}>{formatDate(post.date)}</time>
      <span className="post-meta-dot">·</span>
      <span>约 {post.readingTime} 分钟读完</span>
      {post.tags.length > 0 && (
        <span className="post-meta-tags">
          {post.tags.map((tag) => (
            <TagBadge key={tag} tag={tag} indexed />
          ))}
        </span>
      )}
    </div>
  );
}
