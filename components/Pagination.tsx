import Link from 'next/link';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  basePath?: string;
}

/** 分页导航：上一页 / 页码 / 下一页，第 1 页链接为不带 ?page 的根路径 */
export function Pagination({ currentPage, totalPages, basePath = '/' }: PaginationProps) {
  if (totalPages <= 1) return null;

  const hrefFor = (page: number) =>
    page === 1 ? basePath : `${basePath}?page=${page}`;

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <nav className="pagination" aria-label="分页">
      {currentPage > 1 ? (
        <Link className="pagination-btn" href={hrefFor(currentPage - 1)} rel="prev" aria-label="上一页">
          ← 上一页
        </Link>
      ) : (
        <span className="pagination-btn is-disabled" aria-disabled="true">
          ← 上一页
        </span>
      )}

      <div className="pagination-pages">
        {pages.map((p) => (
          <Link
            key={p}
            href={hrefFor(p)}
            className={`pagination-page${p === currentPage ? ' active' : ''}`}
            aria-current={p === currentPage ? 'page' : undefined}
          >
            {p}
          </Link>
        ))}
      </div>

      {currentPage < totalPages ? (
        <Link className="pagination-btn" href={hrefFor(currentPage + 1)} rel="next" aria-label="下一页">
          下一页 →
        </Link>
      ) : (
        <span className="pagination-btn is-disabled" aria-disabled="true">
          下一页 →
        </span>
      )}
    </nav>
  );
}
