/** 文章 frontmatter 中声明的元信息 */
export interface PostMeta {
  title: string;
  /** ISO 日期字符串，如 2026-08-10 */
  date: string;
  tags: string[];
  excerpt: string;
  /** 封面图路径（public 下），如 /images/covers/foo.svg */
  cover: string | null;
  author: string | null;
  /** 为 true 时文章不会出现在站点上（草稿） */
  draft: boolean;
}

/** 完整文章：元信息 + 派生字段 + 原始 Markdown 正文 */
export interface Post extends PostMeta {
  slug: string;
  /** 预估阅读时长（分钟） */
  readingTime: number;
  /** 原始 Markdown 正文 */
  content: string;
}

/** 文章摘要（不含正文），用于列表 / 卡片 / 客户端组件传参 */
export type PostSummary = Omit<Post, 'content'>;

/** 标签聚合结果 */
export interface TagWithPosts {
  tag: string;
  count: number;
  posts: Post[];
}

/** 上一篇 / 下一篇导航 */
export interface AdjacentPost {
  slug: string;
  title: string;
}
