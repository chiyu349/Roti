'use client';

import { useEffect, useRef } from 'react';

const GISCUS_SCRIPT = 'https://giscus.app/client.js';

/**
 * Giscus 评论区（客户端挂载，避免与 SSR 冲突）。
 *
 * 配置已内置默认值（repo: chiyu349/Roti），可通过 environment 变量覆盖：
 *  - NEXT_PUBLIC_GISCUS_REPO / REPO_ID / CATEGORY / CATEGORY_ID
 *  - NEXT_PUBLIC_GISCUS_MAPPING（默认 pathname）
 *  - NEXT_PUBLIC_GISCUS_THEME（默认 preferred_color_scheme）
 *  - NEXT_PUBLIC_GISCUS_LANG（默认 zh-CN）
 */
export default function GiscusComments() {
  const containerRef = useRef<HTMLDivElement>(null);

  const repo = process.env.NEXT_PUBLIC_GISCUS_REPO ?? 'chiyu349/Roti';
  const repoId = process.env.NEXT_PUBLIC_GISCUS_REPO_ID ?? 'R_kgDOT8X1bA';
  const category = process.env.NEXT_PUBLIC_GISCUS_CATEGORY ?? 'General';
  const categoryId = process.env.NEXT_PUBLIC_GISCUS_CATEGORY_ID ?? 'DIC_kwDOT8X1bM4DDpRX';
  const mapping = process.env.NEXT_PUBLIC_GISCUS_MAPPING ?? 'pathname';
  const theme = process.env.NEXT_PUBLIC_GISCUS_THEME ?? 'preferred_color_scheme';
  const lang = process.env.NEXT_PUBLIC_GISCUS_LANG ?? 'zh-CN';

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // 防止 React StrictMode 下重复挂载脚本
    container.innerHTML = '';

    const script = document.createElement('script');
    script.src = GISCUS_SCRIPT;
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.setAttribute('data-repo', repo);
    script.setAttribute('data-repo-id', repoId);
    script.setAttribute('data-category', category);
    script.setAttribute('data-category-id', categoryId);
    script.setAttribute('data-mapping', mapping);
    script.setAttribute('data-theme', theme);
    script.setAttribute('data-lang', lang);
    script.setAttribute('data-reactions-enabled', '1');
    script.setAttribute('data-emit-metadata', '0');
    script.setAttribute('data-input-position', 'bottom');
    script.setAttribute('data-loading', 'lazy');
    container.appendChild(script);
  }, [repo, repoId, category, categoryId, mapping, theme, lang]);

  return (
    <section className="comments" aria-label="评论">
      <h2 className="comments-title">评论</h2>
      <div ref={containerRef} className="giscus-container" />
    </section>
  );
}