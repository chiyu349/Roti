import Link from 'next/link';

/** 标签徽章，点击跳转到对应标签页。indexed 为 true 时输出 Pagefind 过滤属性。 */
export function TagBadge({
  tag,
  count,
  indexed = false,
}: {
  tag: string;
  count?: number;
  indexed?: boolean;
}) {
  return (
    <Link
      href={`/tags/${encodeURIComponent(tag)}`}
      className="tag-badge"
      data-pagefind-filter={indexed ? `tag:${tag}` : undefined}
    >
      <span className="tag-badge-hash">#</span>
      {tag}
      {typeof count === 'number' && <span className="tag-badge-count">{count}</span>}
    </Link>
  );
}
