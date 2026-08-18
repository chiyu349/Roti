---
title: "Next.js 15 App Router 完全指南：从零搭建现代博客"
date: 2026-08-08
tags: [Next.js, 前端, 教程]
excerpt: "系统梳理 Next.js 15 App Router 的核心概念：文件路由、服务端组件、数据获取与动态渲染，并附完整可运行的博客示例。"
cover: /images/covers/nextjs-guide.svg
author: 阿罗
draft: false
---

Next.js 15 的 App Router 把"文件即路由"的哲学推向了新的高度。这篇文章从一个博客项目的视角，梳理最核心的几个概念。

## 一、文件路由与页面层级

在 `app/` 目录下，文件夹即 URL 路径：

```
app/
├── layout.tsx          # 全站布局（导航栏、页脚）
├── page.tsx            # / 首页
├── posts/
│   └── [slug]/
│       └── page.tsx    # /posts/:slug 动态路由
└── tags/
    ├── page.tsx        # /tags
    └── [tag]/
        └── page.tsx    # /tags/:tag
```

每个页面文件默认导出组件，就是该 URL 渲染的内容。`layout.tsx` 则会包裹其下所有页面，适合放导航栏、页脚这类全局元素。

## 二、服务端组件与 `async` 页面

App Router 中的页面组件默认是**服务端组件**，可以直接 `async` 并读取文件系统：

```tsx
import { getAllPosts } from '@/lib/posts';

export default async function HomePage() {
  const posts = getAllPosts(); // 直接读本地 Markdown
  return (
    <main>
      {posts.map((post) => (
        <h2 key={post.slug}>{post.title}</h2>
      ))}
    </main>
  );
}
```

注意：服务端组件里拿不到浏览器 API（`window`、`localStorage` 等）。需要交互的 UI（比如主题切换按钮），要单独拆成带 `'use client'` 的客户端组件。

## 三、动态路由与静态预生成

`[slug]` 这种带方括号的文件夹就是动态路由。配合 `generateStaticParams`，构建时即可预生成所有文章页：

```tsx
export function generateStaticParams() {
  return getAllPostSlugs().map((slug) => ({ slug }));
}

export default async function PostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  // ...读取文章并渲染
}
```

> Next.js 15 中 `params` 和 `searchParams` 都是 **Promise**，必须 `await`——这是从 15 开始的重要破坏性变更。

## 四、元数据与 SEO

每个页面都可以导出 `generateMetadata`，动态生成标题、描述与 Open Graph 信息：

```tsx
export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  return {
    title: post?.title,
    description: post?.excerpt,
  };
}
```

配合 `app/sitemap.ts` 与 `app/robots.ts`，SEO 基础配置几分钟就能齐活。

## 五、渲染策略速查表

| 策略 | 用法 | 适用场景 |
| --- | --- | --- |
| 静态渲染（SSG） | 默认 + `generateStaticParams` | 文章详情、标签页 |
| 增量静态再生（ISR） | `export const revalidate = 60` | 首页文章列表 |
| 服务端渲染（SSR） | 页面内 `fetch` 且不缓存 | 实时数据 |
| 客户端渲染（CSR） | `'use client'` 组件 | 评论区、搜索框 |

## 六、小结

App Router 的学习曲线主要在"思维切换"：先想清楚哪些内容在服务端算好、哪些交互留给客户端，页面结构自然就清晰了。Roti 博客本身就是这套模式的完整实践，欢迎对照源码阅读。
