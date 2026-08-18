import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="container page not-found">
      <div className="not-found-mark" aria-hidden="true">
        🍞
      </div>
      <h1 className="not-found-title">404 · 这块烤饼不见了</h1>
      <p className="not-found-desc">
        你访问的页面不存在，可能已经被挪到别的烤箱里了。
      </p>
      <Link href="/" className="btn">
        回到首页
      </Link>
    </div>
  );
}
