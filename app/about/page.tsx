import type { Metadata } from 'next';
import fs from 'fs';
import path from 'path';
import { siteConfig } from '@/lib/site';
import MarkdownView from '@/components/Markdown';

export const metadata: Metadata = {
  title: '关于',
  description: `关于 ${siteConfig.author} 与 ${siteConfig.name} 博客。`,
};

const ABOUT_FILE = path.join(process.cwd(), 'content', 'about.md');

/** 关于页正文支持 Markdown（content/about.md），联系方式等结构化数据来自 lib/site.ts */
function getAboutContent(): string {
  try {
    return fs.readFileSync(ABOUT_FILE, 'utf-8');
  } catch {
    return '';
  }
}

export default function AboutPage() {
  const content = getAboutContent();

  return (
    <div className="container page about-page">
      <header className="page-header">
        <h1 className="page-title">关于我</h1>
        <p className="page-subtitle">一块烤饼，一段故事。</p>
      </header>

      <div className="about-grid">
        <div className="about-card">
          {content ? (
            <MarkdownView content={content} />
          ) : (
            <p>关于页正文待补充（编辑 content/about.md）。</p>
          )}
        </div>

        <aside className="about-card about-side">
          <h2>联系方式</h2>
          <ul className="about-contact">
            <li>
              ✉️ <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>
            </li>
            <li>
              GitHub：{' '}
              <a href={siteConfig.social.github} target="_blank" rel="noreferrer">
                {siteConfig.social.github}
              </a>
            </li>
            <li>
              X / Twitter：{' '}
              <a href={siteConfig.social.twitter} target="_blank" rel="noreferrer">
                {siteConfig.social.twitter}
              </a>
            </li>
            <li>
              微博：{' '}
              <a href={siteConfig.social.weibo} target="_blank" rel="noreferrer">
                {siteConfig.social.weibo}
              </a>
            </li>
          </ul>

          <h2>关于本站</h2>
          <ul className="about-facts">
            <li>框架：Next.js 15（App Router）+ React 19 + TypeScript</li>
            <li>内容：本地 Markdown + YAML frontmatter</li>
            <li>渲染：remark + rehype 管线，支持代码高亮与 GFM 表格</li>
            <li>主题：暖色烘焙风，支持浅色 / 深色双模式</li>
          </ul>

          <h2>欢迎联系</h2>
          <p className="about-note">
            技术交流、写作建议、合作邀约……都可以写信给我，我会像对待刚出炉的烤饼一样认真回复每一封邮件。
          </p>
        </aside>
      </div>
    </div>
  );
}
