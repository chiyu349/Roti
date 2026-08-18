import { Suspense } from 'react';
import type { Metadata } from 'next';
import { getAllPosts, getAllTags } from '@/lib/posts';
import { siteConfig } from '@/lib/site';
import type { PostSummary } from '@/lib/types';
import { Hero } from '@/components/Hero';
import { PostList } from '@/components/PostList';
import { PostCard } from '@/components/PostCard';
import { Pagination } from '@/components/Pagination';

export const metadata: Metadata = {
  title: '首页',
  description: siteConfig.description,
};

export default function HomePage() {
  const posts = getAllPosts();
  const tags = getAllTags();
  // 客户端分页仅需摘要，剔除正文以减小序列化体积
  const summaries: PostSummary[] = posts.map(({ content: _content, ...rest }) => rest);
  const totalPages = Math.max(1, Math.ceil(summaries.length / siteConfig.postsPerPage));

  const latestDate = posts[0]
    ? new Date(posts[0].date).toLocaleDateString('zh-CN', { month: 'long', day: 'numeric' })
    : null;

  return (
    <>
      <Hero postCount={posts.length} tagCount={tags.length} latestDate={latestDate} />
      {/* PostList 内部使用 useSearchParams，需 Suspense 边界；fallback 服务端渲染第 1 页 */}
      <Suspense
        fallback={
          <>
            <section className="container post-list" aria-label="文章列表">
              {summaries.slice(0, siteConfig.postsPerPage).map((post) => (
                <PostCard key={post.slug} post={post} />
              ))}
            </section>
            <Pagination currentPage={1} totalPages={totalPages} />
          </>
        }
      >
        <PostList posts={summaries} postsPerPage={siteConfig.postsPerPage} />
      </Suspense>
    </>
  );
}
