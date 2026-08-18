---
title: "用 CSS 变量搭建一套「烘焙风」设计系统"
date: 2026-07-15
tags: [CSS, 设计]
excerpt: "从小麦金到烤面包棕：如何用 CSS 自定义属性组织配色、圆角、阴影与字体令牌，并优雅地支持暗色模式。"
cover: /images/covers/css-tokens.svg
author: 阿罗
draft: false
---

Roti 的视觉主题建立在 CSS 变量之上。它没有用 Tailwind 的 theme 配置，而是把"设计令牌"直接写进原生 CSS，可读、可改、零构建成本。

## 设计令牌的组织方式

```css
:root {
  /* 色彩 */
  --bg: #faf5ec;        /* 奶油底色 */
  --surface: #fffdf7;   /* 卡片表面 */
  --text: #33261a;      /* 深可可色 */
  --accent: #b96414;    /* 烤面包金 */
  --gold: #d9a441;      /* 小麦金 */
  --border: #e9dcc2;

  /* 字体 */
  --font-display: "Songti SC", "STSong", Georgia, serif;
  --font-body: "PingFang SC", "Microsoft YaHei", system-ui, sans-serif;

  /* 圆角 / 阴影 */
  --radius: 18px;
  --shadow: 0 10px 30px -12px rgb(89 60 20 / 0.18);
}
```

## 暗色模式：一套变量，两套取值

主题切换不靠"另一套 CSS"，而是给同一组变量换值：

```css
[data-theme="dark"] {
  --bg: #19140e;
  --surface: #241d13;
  --text: #f1e7d6;
  --accent: #e8913a;
  --border: #3b2f1f;
}
```

页面上所有用了变量的样式都会自动适配。切换逻辑很简单：往 `<html>` 上挂一个 `data-theme` 属性，首屏前用内联脚本读取系统偏好，避免闪烁。

```ts
// 布局里注入的内联脚本（节选）
const theme = localStorage.getItem('roti-theme')
  ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
document.documentElement.setAttribute('data-theme', theme);
```

## 命名是设计系统的另一半

> 好的变量名应该像菜单：看到名字就知道味道。

- `--accent-strong` / `--accent-soft`：强调色的深浅变体；
- `--surface-2`：次级表面（表格表头、引用背景）；
- `--border-strong`：需要更明显的分隔时使用。

这样组件里不需要写死色值，未来改品牌色，只动 `:root` 一处即可。

## 常用令牌速查

| 令牌 | 浅色取值 | 深色取值 | 用途 |
| --- | --- | --- | --- |
| `--bg` | `#faf5ec` | `#19140e` | 页面背景 |
| `--surface` | `#fffdf7` | `#241d13` | 卡片、导航 |
| `--text` | `#33261a` | `#f1e7d6` | 正文 |
| `--muted` | `#93826c` | `#a08d72` | 次要信息 |
| `--accent` | `#b96414` | `#e8913a` | 链接、按钮、高亮 |
| `--gold` | `#d9a441` | `#d9a441` | 装饰、图标 |

## 小结

CSS 变量 + `data-theme` 是我用过最轻盈的主题方案：不需要任何 JS 框架参与渲染，也无 FOUC，还能在浏览器 DevTools 里实时调色。你的项目不妨也试试。
