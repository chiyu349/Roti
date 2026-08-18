'use client';

import { useSearchParams } from 'next/navigation';
import type { PostSummary } from '@/lib/types';
import { clamp } from '@/lib/utils';
import { PostCard } from './PostCard';
import { Pagination } from './Pagination';

interface PostListProps {
  posts: PostSummary[];
  postsPerPage: number;
}

/**
 * 文章列表 + 分页（客户端）。
 * 使用 useSearchParams 响应式读取 ?page=，点击分页链接后立即重新渲染。
 * 静态导出下 searchParams 无法在服务端读取，页面层以 <Suspense> 包裹本组件，
 * 首屏 fallback 由服务端渲染第 1 页。
 */
export function PostList({ posts, postsPerPage }: PostListProps) {
  const searchParams = useSearchParams();
  const totalPages = Math.max(1, Math.ceil(posts.length / postsPerPage));

  const rawPage = Number.parseInt(searchParams.get('page') ?? '1', 10);
  const page = Number.isNaN(rawPage) ? 1 : clamp(rawPage, 1, totalPages);

  const start = (page - 1) * postsPerPage;
  const pagePosts = posts.slice(start, start + postsPerPage);

  return (
    <>
      <section className="container post-list" aria-label="文章列表">
        {pagePosts.map((post) => (
          <PostCard key={post.slug} post={post} />
        ))}
      </section>
      <Pagination currentPage={page} totalPages={totalPages} />
    </>
  );
}
