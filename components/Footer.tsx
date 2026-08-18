import type { ReactNode } from 'react';
import Link from 'next/link';
import { siteConfig } from '@/lib/site';
import { Logo } from './Logo';

const socialLinks = [
  { key: 'github', label: 'GitHub', href: siteConfig.social.github, icon: 'github' },
  { key: 'twitter', label: 'X / Twitter', href: siteConfig.social.twitter, icon: 'twitter' },
  { key: 'weibo', label: '微博', href: siteConfig.social.weibo, icon: 'weibo' },
] as const;

const socialIcons: Record<string, ReactNode> = {
  github: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2C6.48 2 2 6.58 2 12.25c0 4.53 2.87 8.37 6.84 9.73.5.1.68-.22.68-.49 0-.24-.01-.88-.01-1.72-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.5-1.11-1.5-.91-.63.07-.62.07-.62 1 .07 1.53 1.06 1.53 1.06.9 1.57 2.36 1.12 2.94.85.09-.66.35-1.12.63-1.37-2.22-.26-4.56-1.14-4.56-5.07 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.7 0 0 .84-.28 2.75 1.05a9.36 9.36 0 0 1 5 0c1.91-1.33 2.75-1.05 2.75-1.05.55 1.4.2 2.44.1 2.7.64.72 1.03 1.63 1.03 2.75 0 3.94-2.34 4.8-4.57 5.06.36.32.68.94.68 1.9 0 1.37-.01 2.47-.01 2.81 0 .27.18.6.69.49A10.25 10.25 0 0 0 22 12.25C22 6.58 17.52 2 12 2Z" />
    </svg>
  ),
  twitter: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.66l-5.21-6.82-5.97 6.82H1.67l7.73-8.84L1.25 2.25h6.83l4.71 6.23 5.45-6.23Zm-1.16 17.52h1.83L7.08 4.13H5.12l11.96 15.64Z" />
    </svg>
  ),
  weibo: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M10.86 18.93c-3.33.18-6.32-1.28-6.68-3.26-.36-1.97 2.04-3.7 5.37-3.88 3.33-.18 6.32 1.28 6.68 3.26.36 1.98-2.04 3.7-5.37 3.88Zm-3.1-4.44c-1.9.1-3.34.9-3.22 1.8.12.9 1.78 1.55 3.68 1.44 1.9-.1 3.34-.9 3.22-1.79-.12-.9-1.78-1.55-3.68-1.45Zm11.1-3.1c.02-.9-.72-1.58-1.68-1.58-.96 0-1.72.68-1.7 1.57 0 .9.72 1.58 1.68 1.58s1.68-.67 1.7-1.57Zm-1.72-1.4c.7-.02 1.28-.43 1.42-1.04.11-.5-.12-.98-.56-1.26-1.5-.94-3.77-1.14-5.6-.55-.46.15-.8.42-.92.75-.13.33.01.69.36.9.35.2.81.14 1.16-.12 1.32-.98 3.11-.56 3.7-.08.28.24.44.5.44.78v.01Zm3.35-2.5v.02a6.85 6.85 0 0 0-1.99-3.86 7.26 7.26 0 0 0-4.05-1.92.87.87 0 0 0-.93.8c-.04.48.3.9.78.97 1.2.17 2.33.76 3.17 1.66a4.9 4.9 0 0 1 1.35 2.74.87.87 0 0 0 .95.78.86.86 0 0 0 .72-1.19ZM13.5 19.3c-.54.52-1.29.84-2.12.92-1.12.1-2.24-.2-3.12-.85-1.06-.78-1.74-1.95-1.88-3.23-.16-1.47.5-2.88 1.83-3.9a5.2 5.2 0 0 1 4.02-1.02c1.25.16 2.38.83 3.14 1.85.84 1.12 1.19 2.56.97 3.94-.17 1.08-.8 2.05-1.84 2.29Z" />
    </svg>
  ),
};

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Logo />
          <p className="footer-tagline">{siteConfig.tagline}</p>
          <p className="footer-desc">{siteConfig.description}</p>
        </div>
        <nav className="footer-col" aria-label="页脚导航">
          <h4>站点</h4>
          <ul>
            {siteConfig.nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href}>{item.label}</Link>
              </li>
            ))}
            <li>
              <Link href="/about#contact">联系方式</Link>
            </li>
          </ul>
        </nav>
        <div className="footer-col">
          <h4>社交</h4>
          <ul>
            {socialLinks.map((s) => (
              <li key={s.key}>
                <a href={s.href} target="_blank" rel="noreferrer">
                  {socialIcons[s.key]} {s.label}
                </a>
              </li>
            ))}
            <li>
              <a href={`mailto:${siteConfig.email}`}>✉️ {siteConfig.email}</a>
            </li>
          </ul>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>
          © {year} {siteConfig.name} · 由 {siteConfig.author} 用 Next.js 与爱心烘焙
        </span>
      </div>
    </footer>
  );
}
