import { siteConfig } from '@/lib/site';

interface HeroProps {
  postCount: number;
  tagCount: number;
  latestDate: string | null;
}

/** 首页首屏：品牌标语 + 站点数据 */
export function Hero({ postCount, tagCount, latestDate }: HeroProps) {
  return (
    <section className="hero">
      <div className="hero-badge">🥖 新鲜出炉 · 持续更新</div>
      <h1 className="hero-title">
        欢迎来到 <span className="hero-brand">Roti</span>
      </h1>
      <p className="hero-tagline">{siteConfig.tagline}</p>
      <p className="hero-desc">{siteConfig.description}</p>
      <div className="hero-stats">
        <div className="hero-stat">
          <strong>{postCount}</strong>
          <span>篇文章</span>
        </div>
        <div className="hero-stat">
          <strong>{tagCount}</strong>
          <span>个标签</span>
        </div>
        {latestDate && (
          <div className="hero-stat">
            <strong className="hero-stat-date">{latestDate}</strong>
            <span>最近更新</span>
          </div>
        )}
      </div>
    </section>
  );
}
