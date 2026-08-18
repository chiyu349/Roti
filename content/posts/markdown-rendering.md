---
title: "Markdown 全面渲染：从标题到代码高亮的一站式方案"
date: 2026-07-28
tags: [Markdown, 前端]
excerpt: "本文用一张表 + 一组示例，演示 Roti 博客支持的完整 Markdown 语法：表格、任务列表、代码高亮、引用块、图片与链接。"
cover: /images/covers/markdown-rendering.svg
author: 阿罗
draft: false
---

一篇博客能支持多少 Markdown 语法，决定了写作的上限。Roti 采用 `react-markdown` + `remark-gfm` + `rehype` 系列插件，构建了一条完整的渲染管线。

## 支持的语法清单

| 语法 | 示例 | 是否支持 |
| --- | --- | --- |
| 标题层级 | `#` 到 `######` | ✅ |
| 引用块 | `> 引用内容` | ✅ |
| 无序列表 | `- 项目` | ✅ |
| 有序列表 | `1. 项目` | ✅ |
| 任务列表 | `- [x] 已完成` | ✅ |
| 行内代码 | `` `code` `` | ✅ |
| 代码块 | ```` ```js ```` | ✅（含高亮） |
| 表格 | 管道符对齐 | ✅ |
| 图片 | `![alt](src)` | ✅ |
| 链接 | `[文字](url)` | ✅ |
| 删除线 | `~~删除~~` | ✅ |
| 分割线 | `---` | ✅ |

## 任务列表示例

- [x] 搭建渲染管线
- [x] 配置代码高亮
- [ ] 接入评论系统（规划中）
- [ ] 支持全文搜索（规划中）

## 代码高亮示例

写一篇 JavaScript 版快速排序：

```js
function quickSort(arr) {
  if (arr.length <= 1) return arr;
  const pivot = arr[0];
  const left = [];
  const right = [];
  for (let i = 1; i < arr.length; i++) {
    arr[i] < pivot ? left.push(arr[i]) : right.push(arr[i]);
  }
  return [...quickSort(left), pivot, ...quickSort(right)];
}

console.log(quickSort([3, 1, 4, 1, 5, 9, 2, 6]));
```

再来一段 TypeScript：

```ts
interface Post {
  title: string;
  tags: string[];
  readingTime: number;
}

const post: Post = {
  title: 'Markdown 全面渲染',
  tags: ['Markdown', '前端'],
  readingTime: 4,
};
```

CSS 也可以：

```css
.prose blockquote {
  border-left: 4px solid var(--gold);
  background: var(--surface-2);
  padding: 0.7em 1.2em;
}
```

## 引用与强调

> 好的写作工具，是让你忘记工具本身。

**加粗**、*斜体*、~~删除线~~、`行内代码`，以及[站内链接](/about)和[站外链接](https://nextjs.org)（站外链接会自动新窗口打开）。

---

到这里，一篇"麻雀虽小五脏俱全"的 Markdown 文档就演示完了。写作时无需关心样式细节——渲染层已经全部替你处理好了。
