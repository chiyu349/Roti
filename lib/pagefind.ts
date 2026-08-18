/**
 * Pagefind 客户端 API 的类型定义与加载器。
 * 索引由构建脚本（postbuild: pagefind --site out）生成到 out/pagefind/。
 */

export interface PagefindResultData {
  url: string;
  content: string;
  /** 含 <mark> 高亮的摘要片段 */
  excerpt: string;
  word_count: number;
  filters: Record<string, string[]>;
  meta: Record<string, string>;
  sub_results: PagefindSubResult[];
}

export interface PagefindSubResult {
  title: string;
  url: string;
  excerpt: string;
}

export interface PagefindSearchResult {
  id: string;
  data: () => Promise<PagefindResultData>;
}

export interface PagefindSearchOptions {
  filters?: Record<string, string | string[]>;
  sort?: Record<string, string>;
  [key: string]: unknown;
}

export interface PagefindApi {
  search(
    query: string,
    options?: PagefindSearchOptions,
  ): Promise<{ results: PagefindSearchResult[] }>;
  /** 返回各过滤器及其候选值、计数，如 { tag: { '前端': 3 } } */
  filters(): Promise<Record<string, Record<string, number>>>;
  options(options: Record<string, unknown>): Promise<void>;
  destroy(): Promise<void>;
}

let pagefindPromise: Promise<PagefindApi | null> | null = null;

/**
 * 惰性加载 Pagefind。索引未生成（如 dev 模式）时返回 null，
 * 由调用方给出友好提示。
 */
export async function loadPagefind(): Promise<PagefindApi | null> {
  if (typeof window === 'undefined') return null;
  if (pagefindPromise === null) {
    pagefindPromise = (async () => {
      try {
        // pagefind.js 由构建脚本生成到 out/pagefind/，源码中并不存在
        // @ts-ignore -- 模块由构建时生成，编译期不存在
        const mod = await import(/* webpackIgnore: true */ '/pagefind/pagefind.js');
        return (mod as { default?: PagefindApi }).default ?? (mod as PagefindApi);
      } catch {
        return null;
      }
    })();
  }
  return pagefindPromise;
}
