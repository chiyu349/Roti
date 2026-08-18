import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getAllPostSlugs, getAdjacentPosts, getPostBySlug } from '@/lib/posts';
import { decodeSegment } from '@/lib/utils';
import MarkdownView from '@/components/Markdown';
import { PostMeta } from '@/components/PostMeta';
import { TagBadge } from '@/components/TagBadge';
import GiscusComments from '@/components/GiscusComments';

// 静态导出下：仅允许 generateStaticParams 枚举到的 slug，导航直接命中预渲染页面
export const dynamicParams = false;

export function generateStaticParams() {
  return getAllPostSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(decodeSegment(slug));
  if (!post) {
    return { title: '文章不存在' };
  }
  return {
    title: post.title,
    description: post.excerpt,
    openGraph: {
      type: 'article',
      title: post.title,
      description: post.excerpt,
      publishedTime: post.date,
      tags: post.tags,
    },
  };
}

export default async function PostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getPostBySlug(decodeSegment(slug));
  if (!post) notFound();

  const { prev, next } = getAdjacentPosts(slug);

  return (
    <article className="container post-page" data-pagefind-body>
      <header className="post-header">
        {post.cover && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={post.cover} alt={`${post.title} 封面`} className="post-cover" />
        )}
        <h1 className="post-title">{post.title}</h1>
        <PostMeta post={post} />
        {/* 供 Pagefind 展示标签元信息（用 | 分隔，避免与 meta 的逗号分隔冲突） */}
        <span hidden data-pagefind-meta={`tags:${post.tags.join('|')}`} />
      </header>

      <MarkdownView content={post.content} />

      <footer className="post-footer">
        {post.tags.length > 0 && (
          <div className="tag-row">
            {post.tags.map((tag) => (
              <TagBadge key={tag} tag={tag} indexed />
            ))}
          </div>
        )}
        <nav className="post-nav" aria-label="文章导航">
          {prev ? (
            <Link className="post-nav-item" href={`/posts/${prev.slug}`}>
              ← 上一篇：{prev.title}
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link className="post-nav-item post-nav-item--next" href={`/posts/${next.slug}`}>
              下一篇：{next.title} →
            </Link>
          ) : (
            <span />
          )}
        </nav>
      </footer>

      <GiscusComments />
    </article>
  );
}
