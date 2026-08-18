import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getAllTags, getPostsByTag } from '@/lib/posts';
import { decodeSegment } from '@/lib/utils';
import { PostCard } from '@/components/PostCard';

// 静态导出下：仅允许 generateStaticParams 枚举到的标签，导航直接命中预渲染页面
export const dynamicParams = false;

export function generateStaticParams() {
  return getAllTags().map(({ tag }) => ({ tag }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ tag: string }>;
}): Promise<Metadata> {
  const { tag } = await params;
  const decodedTag = decodeSegment(tag);
  const posts = getPostsByTag(decodedTag);
  return {
    title: `标签：${decodedTag}`,
    description: `「${decodedTag}」标签下的 ${posts.length} 篇文章。`,
  };
}

export default async function TagPage({
  params,
}: {
  params: Promise<{ tag: string }>;
}) {
  const { tag } = await params;
  const decodedTag = decodeSegment(tag);
  const posts = getPostsByTag(decodedTag);
  if (posts.length === 0) notFound();

  return (
    <div className="container page">
      <header className="page-header">
        <Link href="/tags" className="back-link">
          ← 全部标签
        </Link>
        <h1 className="page-title">
          标签：<span className="accent-text">{decodedTag}</span>
        </h1>
        <p className="page-subtitle">共 {posts.length} 篇文章</p>
      </header>

      <section className="post-list" aria-label={`「${decodedTag}」标签下的文章`}>
        {posts.map((post) => (
          <PostCard key={post.slug} post={post} />
        ))}
      </section>
    </div>
  );
}
