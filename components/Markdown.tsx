import Markdown from 'react-markdown';
import type { Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeSlug from 'rehype-slug';
import rehypeAutolinkHeadings from 'rehype-autolink-headings';
import rehypeHighlight from 'rehype-highlight';

/**
 * Markdown 全面渲染管线：
 *  - remark-gfm            表格 / 删除线 / 任务列表 / 自动链接
 *  - rehype-slug           标题锚点 id
 *  - rehype-autolink-headings  标题后追加 # 链接
 *  - rehype-highlight      代码高亮（hljs 类名，样式见 globals.css）
 */
const components: Components = {
  table: ({ children, ...props }) => (
    <div className="table-wrap">
      <table {...props}>{children}</table>
    </div>
  ),
  a: ({ href, children, ...props }) => {
    const external = typeof href === 'string' && /^https?:\/\//.test(href);
    return external ? (
      <a href={href} target="_blank" rel="noreferrer" {...props}>
        {children}
      </a>
    ) : (
      <a href={href} {...props}>
        {children}
      </a>
    );
  },
  img: ({ alt, ...props }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img alt={alt ?? ''} loading="lazy" {...props} />
  ),
};

export default function MarkdownView({ content }: { content: string }) {
  return (
    <div className="prose">
      <Markdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[
          rehypeSlug,
          [rehypeAutolinkHeadings, { behavior: 'append', content: { type: 'text', value: '#' } }],
          [rehypeHighlight, { ignoreMissing: true }],
        ]}
        components={components}
      >
        {content}
      </Markdown>
    </div>
  );
}
