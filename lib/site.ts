/**
 * 站点全局配置 —— 改这里即可定制站点信息、导航与社交链接。
 */
export const siteConfig = {
  name: 'Roti',
  tagline: '一块烤饼的温度，一段代码的余香',
  description:
    'Roti 是一个以烤饼为灵感的个人博客，记录前端开发、设计系统与日常思考。每一篇都像刚出炉的烤饼：外皮酥脆、内里柔软。',
  author: '阿罗',
  email: 'hello@roti.example.com',
  // 站点的正式线上地址（用于 sitemap / OG 元数据），上线前替换
  url: 'https://roti.example.com',
  social: {
    github: 'https://github.com/roti',
    twitter: 'https://x.com/roti',
    weibo: 'https://weibo.com/roti',
  },
  nav: [
    { href: '/', label: '首页' },
    { href: '/tags', label: '标签' },
    { href: '/editor', label: '编辑器' },
    { href: '/about', label: '关于' },
  ],
  postsPerPage: 12,
} as const;
