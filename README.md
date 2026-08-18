# 🥖 Roti Blog

一个以【烤饼】为品牌灵感的个人博客，基于 **Next.js 15（App Router）+ React 19 + TypeScript** 构建。内容由本地 Markdown 文件驱动，暖色烘焙风主题，支持浅色 / 深色双模式与全站响应式。

## ✨ 功能一览

| 页面 | 路由 | 说明 |
| --- | --- | --- |
| 首页 | `/` | 文章卡片列表（封面 / 标题 / 日期 / 摘要 / 标签预览），支持分页 `?page=N` |
| 文章详情 | `/posts/[slug]` | Markdown 全面渲染（标题锚点、代码高亮、表格、引用、任务列表、图片、链接），展示作者 / 发布时间 / 标签 / 预估阅读时长，底部有上一篇 / 下一篇导航 |
| 标签云 | `/tags` | 全部标签及文章数量，字号随文章数变化 |
| 标签筛选 | `/tags/[tag]` | 某标签下的全部文章列表 |
| 关于 | `/about` | Markdown 正文（`content/about.md`）+ 结构化数据（`lib/site.ts`） |
| 在线编辑器 | `/editor` | 导航栏内集成 Markdown 编辑器：实时预览、语法高亮、工具栏、自动保存、图片插入 |
| 全文搜索 | `/search` | Pagefind 静态索引：按标题 / 正文 / 标签检索，关键词高亮，标签筛选 |
| 评论 | 文章页底部 | Giscus 评论（`process.env` 配置，跟随浅色 / 深色主题，未配置时优雅隐藏） |
| 404 | 任意不存在路径 | 品牌化错误页 |
| SEO | `/sitemap.xml`、`/robots.txt` | 自动生成，文章 / 标签 / 搜索全覆盖 |

其他特性：暗色模式（跟随系统 + 手动切换，无 FOUC）、当前导航高亮、移动端汉堡菜单、静态导出（SSG）+ 全文搜索索引、Open Graph 元数据。

## 🚀 快速开始

```bash
# 1. 进入项目
cd roti-blog

# 2. 安装依赖（需要 Node.js 18.18+，推荐 20+）
npm install

# 3. 开发模式（注意：搜索需先构建生成索引，见下文「评论与搜索」）
npm run dev        # http://localhost:3000

# 4. 生产构建（静态导出 + 自动生成 Pagefind 索引到 out/pagefind/）
npm run build

# 5. 本地预览静态产物
npm start          # serve out -> http://localhost:3000
```

## 📁 目录结构

```
roti-blog/
├── app/                        # Next.js App Router 路由层
│   ├── layout.tsx              # 根布局：导航 + 页脚 + 主题脚本 + 全局元数据
│   ├── page.tsx                # 首页：文章列表 + 分页
│   ├── globals.css             # 全局样式 / Roti 设计系统（令牌、双主题、正文排版）
│   ├── icon.svg                # 站点 favicon（烤饼 Logo）
│   ├── not-found.tsx           # 404 页面
│   ├── robots.ts               # robots.txt（SEO）
│   ├── sitemap.ts              # sitemap.xml（SEO）
│   ├── posts/
│   │   └── [slug]/page.tsx     # 文章详情页（动态路由 + 静态预生成 + 评论挂载）
│   ├── tags/
│   │   ├── page.tsx            # 标签云页
│   │   └── [tag]/page.tsx      # 标签筛选页
│   ├── search/page.tsx         # 搜索页（Pagefind 客户端 UI）
│   ├── editor/page.tsx         # 在线 Markdown 编辑器页
│   └── about/page.tsx          # 关于页
├── components/                 # 可复用 UI 组件
│   ├── Navbar.tsx              # 顶部导航（当前页高亮 + 移动端菜单）
│   ├── Footer.tsx              # 页脚（品牌 + 导航 + 社交）
│   ├── ThemeToggle.tsx         # 暗色模式切换按钮
│   ├── Logo.tsx                # 品牌图标（烤饼 + 麦穗）与文字标
│   ├── Hero.tsx                # 首页首屏品牌区 + 站点数据
│   ├── PostCard.tsx            # 文章卡片
│   ├── PostList.tsx            # 文章列表 + 客户端分页
│   ├── PostMeta.tsx            # 文章元信息行（作者 / 日期 / 阅读时长 / 标签）
│   ├── TagBadge.tsx            # 标签徽章（带 Pagefind 过滤属性）
│   ├── Pagination.tsx          # 分页导航
│   ├── Markdown.tsx            # Markdown 渲染管线（核心！见下文）
│   ├── MarkdownEditor.tsx      # 在线 Markdown 编辑器（CodeMirror 6）
│   ├── EditorLoader.tsx        # 编辑器客户端加载器（ssr:false）
│   ├── GiscusComments.tsx      # Giscus 评论区（客户端挂载 + 主题联动）
│   └── SearchClient.tsx        # 搜索交互（输入 / 结果 / 高亮 / 标签过滤）
├── lib/                        # 业务逻辑层
│   ├── posts.ts                # 博客数据源：读取 content/posts/*.md（核心！）
│   ├── types.ts                # 类型定义（Post / PostSummary / TagWithPosts…）
│   ├── pagefind.ts             # Pagefind 客户端 API 类型与加载器
│   ├── site.ts                 # 站点配置：名称、作者、导航、社交、分页大小
│   ├── reading-time.ts         # 预估阅读时长（中 300 字/分 + 英 200 词/分）
│   ├── format.ts               # 日期格式化
│   └── utils.ts                # stripMarkdown / clamp / decodeSegment 等工具
├── content/
│   ├── posts/                  # ★ 文章存放处：一个 .md 文件 = 一篇文章
│   │   ├── hello-roti.md
│   │   ├── nextjs-15-app-router-guide.md
│   │   └── …                   # 共 7 篇示例文章
│   └── about.md                # 关于页正文（Markdown）
├── public/
│   └── images/covers/          # 文章封面图（SVG，可替换为任意图片）
├── next.config.mjs             # Next.js 配置（静态导出 + 尾斜杠）
├── scripts/serve.js            # 零依赖静态服务器（npm start 本地预览 out/）
├── tsconfig.json               # TypeScript 配置（@/* 路径别名）
└── package.json                # 依赖与脚本（postbuild 生成搜索索引）
```

## 📝 文章数据的组织方式

本项目采用 **本地 Markdown 文件 + YAML frontmatter** 作为数据源（`content/posts/` 目录），零数据库、零 CMS，构建时由 `lib/posts.ts` 读取并解析。

### 新增一篇文章

在 `content/posts/` 下新建一个 `.md` 文件（文件名即 URL slug），按模板填写：

```markdown
---
title: "我的新文章标题"
date: 2026-08-15
tags: [前端, 教程]
excerpt: "文章的摘要，用于列表页与 SEO 描述（可选，缺省时自动截取正文）"
cover: /images/covers/my-post.svg
author: 阿罗
draft: false
---

这里是 Markdown 正文……
```

### frontmatter 字段说明

| 字段 | 必填 | 说明 |
| --- | --- | --- |
| `title` | ✅ | 文章标题 |
| `date` | ✅ | 发布日期（`YYYY-MM-DD`），列表按此倒序排列 |
| `tags` | ✅ | 标签数组，驱动标签云与标签页 |
| `excerpt` | ❌ | 摘要；缺省自动取正文前 120 字 |
| `cover` | ❌ | 封面图路径（`public` 下），用于列表卡片与详情页头部 |
| `author` | ❌ | 作者名；缺省显示「佚名」 |
| `draft` | ❌ | `true` 时文章不发布（草稿机制） |

> 💡 修改文章后，开发模式热更新即时生效；生产环境需重新 `npm run build`（会重新生成静态页面与搜索索引）。

## ⚙️ 关键实现说明

### 1. Markdown 渲染管线（`components/Markdown.tsx`）

```
Markdown 文本
  → remark-gfm          （表格 / 删除线 / 任务列表 / 自动链接）
  → rehype-slug         （标题生成锚点 id）
  → rehype-autolink-headings（标题后追加 # 链接）
  → rehype-highlight    （代码高亮，自定义暖色主题）
  → 自定义 components   （表格溢出滚动、站外链接新窗口、图片懒加载）
```

### 2. 主题系统（`app/globals.css`）

- 全部视觉参数收敛为 CSS 变量（色彩 / 字体 / 圆角 / 阴影）；
- 双主题通过 `<html data-theme="light|dark">` 切换，同一组变量两套取值；
- 首屏前由 `app/layout.tsx` 中的内联脚本读取 `localStorage` / 系统偏好，**无闪烁**。

### 3. 静态生成策略

- 全站使用 `output: 'export'` 静态导出到 `out/`；
- 文章详情与标签页：`generateStaticParams` 构建时全量预生成；
- 首页分页由客户端组件 `PostList` 依据 `?page=N` 切页（静态导出下无法在服务端读取查询参数）；
- `postbuild` 脚本自动运行 Pagefind，对 `out/posts/**` 生成全文索引到 `out/pagefind/`。

## 🔧 定制指南

| 想改什么 | 改哪里 |
| --- | --- |
| 站点名称 / 作者 / 导航 / 社交链接 / 分页大小 | `lib/site.ts` |
| 配色 / 字体 / 圆角 / 暗色值 | `app/globals.css` 的 `:root` 与 `[data-theme="dark"]` |
| Logo | `components/Logo.tsx` |
| Markdown 编辑器 | `components/MarkdownEditor.tsx`（+ `EditorLoader.tsx`） |
| 关于页正文 | `content/about.md` |
| 每页文章数 | `lib/site.ts` 的 `postsPerPage` |
| 线上域名（影响 sitemap / OG） | `lib/site.ts` 的 `url` |

## 🧩 扩展点（规划中的能力）

- **草稿**：frontmatter `draft: true` 已内置；
- **RSS**：新增 `app/rss.xml/route.ts` 读取 `getAllPosts()` 生成 Feed（需注意静态导出下的动态路由限制）；
- **CMS 迁移**：数据源全部收敛在 `lib/posts.ts`，替换为 Sanity/Contentful 客户端只需改这一个文件；
- **OG 图片**：文章页已有 Open Graph 元数据，可扩展动态生成封面图。

## 💬 评论与搜索

### Giscus 评论

文章页底部已挂载 Giscus 评论区（`components/GiscusComments.tsx`，客户端渲染，避免 SSR 冲突）。配置方式：

1. 到 [giscus.app](https://giscus.app) 选择 GitHub 仓库（需开启 Discussions 并安装 giscus App），复制生成的参数；
2. 复制 `.env.example` 为 `.env.local` 并填写：

| 环境变量 | 必填 | 说明 |
| --- | --- | --- |
| `NEXT_PUBLIC_GISCUS_REPO` | ✅ | 形如 `用户名/仓库名` |
| `NEXT_PUBLIC_GISCUS_REPO_ID` | ✅ | giscus.app 生成的 Repo ID |
| `NEXT_PUBLIC_GISCUS_CATEGORY` | ❌ | 评论分类，默认 `General` |
| `NEXT_PUBLIC_GISCUS_CATEGORY_ID` | ✅ | giscus.app 生成的 Category ID |
| `NEXT_PUBLIC_GISCUS_MAPPING` | ❌ | 文章映射：`pathname`（默认）/ `url` / `title` / `og:title` / `specific` |
| `NEXT_PUBLIC_GISCUS_LANG` | ❌ | 界面语言，默认 `zh-CN` |
| `NEXT_PUBLIC_GISCUS_THEME_LIGHT` / `_DARK` | ❌ | 浅色 / 深色主题名，默认 `light` / `dark` |

未配置必需项时，评论区自动隐藏（优雅降级）。评论区主题通过 giscus 的 `setConfig` 消息跟随站点的 `<html data-theme>` 实时切换，用户偏好由站点的 `ThemeToggle`（`localStorage` 键 `roti-theme`）缓存。

### Pagefind 全文搜索

`/search` 页（`components/SearchClient.tsx`）通过 Pagefind 客户端 API 实现：

- **索引生成**：`npm run build` 后自动运行 `postbuild`（`pagefind --site out --glob "posts/**/*.html"`），仅索引文章页并生成 `out/pagefind/`；
- **检索范围**：文章标题、正文与标签（文章页标签徽章带 `data-pagefind-filter="tag:xxx"`，正文标记 `data-pagefind-body`）；
- **功能**：输入框（300ms 防抖）、结果列表、标题关键词高亮 + 正文摘要高亮、标签筛选、结果直接跳转文章链接、加载 / 空结果 / 索引缺失等状态提示。

> ⚠️ 搜索依赖构建生成的索引：`npm run dev` 下访问 `/search` 会提示「索引尚未生成」。请先 `npm run build`，再用 `npm start`（静态服务 `out/`）体验。
>
> 若新增 / 修改了文章，需重新 `npm run build` 更新索引。

## ✍️ 在线 Markdown 编辑器

导航栏「编辑器」入口（`/editor`）内置了一个完整可用的在线 Markdown 编辑器。

### 功能清单

- **实时预览**：左写右显，双栏同步渲染（复用站点的 Markdown 渲染管线，含代码高亮、表格、引用等）；
- **语法高亮**：基于 CodeMirror 6 编辑区，标题 / 加粗 / 链接 / 代码等 Markdown 语法着色，并随浅色 / 深色主题切换；
- **工具栏快捷操作**：加粗、斜体、删除线、H1–H3、有序 / 无序 / 任务列表、引用、行内代码、代码块、链接、表格、分隔线、撤销 / 重做；
- **自动保存**：编辑内容防抖写入浏览器 `localStorage`（键 `roti-editor-draft`），刷新不丢失，底栏显示保存时间；
- **手动保存**：填写文件名后点击「💾 下载 .md」导出为本地 `.md` 文件；「📂 打开 .md」可载入已有文档；
- **图片插入**：工具栏「🖼 图片」从本地选择图片，以 Base64 Data URL 形式内嵌到文档中，预览区即时显示（文档可独立离线保存）；
- **响应式布局**：桌面双栏；移动端单栏，「编辑 / 分屏 / 预览」按钮随时切换视图。

### 使用说明

1. 点击导航栏「编辑器」进入；
2. 在左侧 CodeMirror 编辑区输入或粘贴 Markdown，右侧即时预览；
3. 用工具栏按钮快速插入语法，或点「🖼 图片」插入本地图片；
4. 内容会自动保存到浏览器本地；需要导出时，填好文件名点「💾 下载 .md」；
5. 撰写博客文章时，把导出的 `.md` 放入 `content/posts/` 并补全 frontmatter，即可发布。

> 提示：图片以 Data URL 内嵌，适合单篇草稿与离线分享；正式发布到博客时，建议把图片放入 `public/images/` 并在正文中改用 `/images/...` 相对路径，以减小 Markdown 体积。

## 🚢 部署

站点为**纯静态导出**（`out/` 目录，含 `out/pagefind/` 搜索索引），可部署到任意静态托管：

```bash
npm run build   # 生成 out/（含搜索索引）
npm start       # 本地预览：node scripts/serve.js -> http://localhost:3000
```

支持的平台：Vercel / Netlify / GitHub Pages / Cloudflare Pages / 任意静态文件服务器 / Nginx / CDN。注意 `npm start` 使用内置的零依赖静态服务器 `scripts/serve.js` 服务 `out/`（能正确处理名称含点的目录，如标签 `Next.js`），而非 Next 服务端。

## 📄 许可

MIT —— 随意使用、修改、分享。如果喜欢，欢迎在关于页给作者写封邮件。
