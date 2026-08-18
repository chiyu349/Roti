import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import type { AdjacentPost, Post, PostMeta, TagWithPosts } from './types';
import { estimateReadingTime } from './reading-time';
import { stripMarkdown } from './utils';

/**
 * 博客数据源：本地 Markdown 文件 + YAML frontmatter。
 *
 * 目录约定：
 *   content/posts/<slug>.md   —— 一篇文章一个文件
 *   frontmatter 字段：title / date / tags / excerpt / cover / author / draft
 *
 * 新增文章 = 在 content/posts/ 下新建一个 .md 文件，dev/build 时自动读取。
 */
export const POSTS_DIR = path.join(process.cwd(), 'content', 'posts');

interface RawPost {
  slug: string;
  meta: PostMeta;
  content: string;
}

function readAllRawPosts(): RawPost[] {
  if (!fs.existsSync(POSTS_DIR)) return [];
  return fs
    .readdirSync(POSTS_DIR)
    .filter((file) => file.endsWith('.md'))
    .map((file) => {
      const slug = file.replace(/\.md$/, '');
      const raw = fs.readFileSync(path.join(POSTS_DIR, file), 'utf-8');
      const { data, content } = matter(raw);
      const meta: PostMeta = {
        title: String(data.title ?? slug),
        date: String(data.date ?? '1970-01-01'),
        tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
        excerpt:
          String(data.excerpt ?? '') ||
          stripMarkdown(content).slice(0, 120) + '…',
        cover: typeof data.cover === 'string' ? data.cover : null,
        author: typeof data.author === 'string' ? data.author : null,
        draft: Boolean(data.draft),
      };
      return { slug, meta, content };
    });
}

/** 所有已发布文章，按日期倒序 */
export function getAllPosts(): Post[] {
  return readAllRawPosts()
    .filter((p) => !p.meta.draft)
    .map((p) => ({
      ...p.meta,
      slug: p.slug,
      readingTime: estimateReadingTime(p.content),
      content: p.content,
    }))
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

/** 按 slug 取单篇文章；不存在时返回 undefined（页面层调用 notFound()） */
export function getPostBySlug(slug: string): Post | undefined {
  return getAllPosts().find((p) => p.slug === slug);
}

/** 所有 slug（用于 generateStaticParams 预生成静态页） */
export function getAllPostSlugs(): string[] {
  return getAllPosts().map((p) => p.slug);
}

/** 标签聚合：每个标签出现次数 + 该标签下的文章（按日期倒序） */
export function getAllTags(): TagWithPosts[] {
  const posts = getAllPosts();
  const map = new Map<string, Post[]>();
  for (const post of posts) {
    for (const tag of post.tags) {
      const list = map.get(tag) ?? [];
      list.push(post);
      map.set(tag, list);
    }
  }
  return [...map.entries()]
    .map(([tag, tagPosts]) => ({
      tag,
      count: tagPosts.length,
      posts: tagPosts,
    }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag, 'zh-CN'));
}

/** 某一标签下的全部文章 */
export function getPostsByTag(tag: string): Post[] {
  return getAllPosts().filter((p) => p.tags.includes(tag));
}

/** 上一篇 / 下一篇（用于文章详情页底部导航） */
export function getAdjacentPosts(slug: string): {
  prev: AdjacentPost | null;
  next: AdjacentPost | null;
} {
  const posts = getAllPosts();
  const index = posts.findIndex((p) => p.slug === slug);
  if (index === -1) return { prev: null, next: null };
  const toAdjacent = (p: Post | undefined): AdjacentPost | null =>
    p ? { slug: p.slug, title: p.title } : null;
  return {
    prev: toAdjacent(posts[index + 1]), // 更新的一篇
    next: toAdjacent(posts[index - 1]), // 更旧的一篇
  };
}
