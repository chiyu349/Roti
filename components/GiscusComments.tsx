'use client';

import { useEffect, useRef } from 'react';

const GISCUS_SCRIPT = 'https://giscus.app/client.js';
const GISCUS_ORIGIN = 'https://giscus.app';

/**
 * Giscus 评论区（客户端挂载，避免与 SSR 冲突）。
 *
 * 通过 process.env 配置（均为 NEXT_PUBLIC_，缺失任一必需项时优雅降级不渲染）：
 *  - NEXT_PUBLIC_GISCUS_REPO / REPO_ID / CATEGORY / CATEGORY_ID（必需）
 *  - NEXT_PUBLIC_GISCUS_MAPPING（pathname | url | title | og:title | specific）
 *  - NEXT_PUBLIC_GISCUS_THEME_LIGHT / THEME_DARK（默认 light / dark）
 *  - NEXT_PUBLIC_GISCUS_LANG（默认 zh-CN）
 *
 * 主题：跟随站点的 <html data-theme="light|dark">（由 ThemeToggle 切换并缓存于
 * localStorage），通过 giscus 的 setConfig 消息实时同步到 iframe。
 */
export default function GiscusComments() {
  const containerRef = useRef<HTMLDivElement>(null);

  const repo = process.env.NEXT_PUBLIC_GISCUS_REPO;
  const repoId = process.env.NEXT_PUBLIC_GISCUS_REPO_ID;
  const category = process.env.NEXT_PUBLIC_GISCUS_CATEGORY ?? 'General';
  const categoryId = process.env.NEXT_PUBLIC_GISCUS_CATEGORY_ID;
  const mapping = process.env.NEXT_PUBLIC_GISCUS_MAPPING ?? 'pathname';
  const lang = process.env.NEXT_PUBLIC_GISCUS_LANG ?? 'zh-CN';

  const configured = Boolean(repo && repoId && categoryId);

  useEffect(() => {
    if (!configured) return;
    const container = containerRef.current;
    if (!container) return;

    // 防止 React StrictMode 下重复挂载脚本
    container.innerHTML = '';

    const currentTheme = document.documentElement.getAttribute('data-theme');
    const giscusThemeFor = (t: string | null) =>
      t === 'dark'
        ? (process.env.NEXT_PUBLIC_GISCUS_THEME_DARK ?? 'dark')
        : (process.env.NEXT_PUBLIC_GISCUS_THEME_LIGHT ?? 'light');

    const script = document.createElement('script');
    script.src = GISCUS_SCRIPT;
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.setAttribute('data-repo', repo!);
    script.setAttribute('data-repo-id', repoId!);
    script.setAttribute('data-category', category);
    script.setAttribute('data-category-id', categoryId!);
    script.setAttribute('data-mapping', mapping);
    script.setAttribute('data-theme', giscusThemeFor(currentTheme));
    script.setAttribute('data-lang', lang);
    script.setAttribute('data-reactions-enabled', '1');
    script.setAttribute('data-emit-metadata', '0');
    script.setAttribute('data-input-position', 'top');
    script.setAttribute('data-loading', 'lazy');
    container.appendChild(script);

    /** 向 giscus iframe 同步当前主题 */
    const sendTheme = () => {
      const iframe = container.querySelector<HTMLIFrameElement>('iframe.giscus-frame');
      const theme = giscusThemeFor(document.documentElement.getAttribute('data-theme'));
      iframe?.contentWindow?.postMessage({ giscus: { setConfig: { theme } } }, GISCUS_ORIGIN);
    };

    // 1) 站点主题切换时实时同步
    const themeObserver = new MutationObserver(sendTheme);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    // 2) iframe 挂载完成后补发一次（避免首屏时消息丢失）
    const iframeObserver = new MutationObserver(() => {
      const iframe = container.querySelector<HTMLIFrameElement>('iframe.giscus-frame');
      if (iframe) {
        iframe.addEventListener('load', sendTheme, { once: true });
        iframeObserver.disconnect();
      }
    });
    iframeObserver.observe(container, { childList: true, subtree: true });

    return () => {
      themeObserver.disconnect();
      iframeObserver.disconnect();
    };
  }, [configured, repo, repoId, category, categoryId, mapping, lang]);

  if (!configured) return null;

  return (
    <section className="comments" aria-label="评论">
      <h2 className="comments-title">评论</h2>
      <div ref={containerRef} className="giscus-container" />
    </section>
  );
}
