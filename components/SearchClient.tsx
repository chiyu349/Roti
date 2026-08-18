'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { loadPagefind, type PagefindApi, type PagefindResultData } from '@/lib/pagefind';

function escapeRegExp(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** 高亮标题中的命中词（正文摘要由 Pagefind 自带 <mark>） */
function highlightTitle(text: string, query: string): ReactNode {
  const terms = query.trim().split(/\s+/).filter(Boolean);
  if (terms.length === 0) return text;

  let nodes: ReactNode[] = [text];
  terms.forEach((term, termIndex) => {
    const regex = new RegExp(`(${escapeRegExp(term)})`, 'ig');
    const next: ReactNode[] = [];
    nodes.forEach((node) => {
      if (typeof node !== 'string') {
        next.push(node);
        return;
      }
      node.split(regex).forEach((part, partIndex) => {
        if (part === '') return;
        next.push(partIndex % 2 === 1 ? <mark key={`${termIndex}-${partIndex}`}>{part}</mark> : part);
      });
    });
    nodes = next;
  });
  return nodes;
}

type Status = 'loading' | 'ready' | 'error';

export default function SearchClient() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<PagefindResultData[]>([]);
  const [searching, setSearching] = useState(false);
  const [status, setStatus] = useState<Status>('loading');
  const [tagFilters, setTagFilters] = useState<Record<string, number>>({});
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  const pagefindRef = useRef<PagefindApi | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const pf = await loadPagefind();
      if (cancelled) return;
      if (!pf) {
        setStatus('error');
        return;
      }
      pagefindRef.current = pf;
      try {
        const filters = await pf.filters();
        setTagFilters(filters.tag ?? {});
      } catch {
        setTagFilters({});
      }
      setStatus('ready');
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  function runSearch(q: string, tags: string[]) {
    const pf = pagefindRef.current;
    if (!pf) return;
    setSearching(true);
    const options = tags.length > 0 ? { filters: { tag: tags } } : undefined;
    pf.search(q, options)
      .then(async (res) => {
        const data = await Promise.all(res.results.slice(0, 20).map((r) => r.data()));
        setResults(data);
        setSearching(false);
      })
      .catch((err) => {
        console.error('Pagefind search failed:', err);
        setResults([]);
        setSearching(false);
      });
  }

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => runSearch(query, selectedTags), 300);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, selectedTags]);

  function toggleTag(tag: string) {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  }

  const tagList = Object.entries(tagFilters).sort((a, b) => b[1] - a[1]);

  return (
    <div className="search-shell">
      <div className="search-input-row">
        <span className="search-input-icon" aria-hidden="true">
          🔍
        </span>
        <input
          type="search"
          className="search-input"
          placeholder="搜索文章标题、正文或标签……"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="搜索文章"
          autoFocus
        />
        {query && (
          <button type="button" className="search-clear" onClick={() => setQuery('')} aria-label="清空搜索">
            ✕
          </button>
        )}
      </div>

      {status === 'error' ? (
        <div className="search-empty">
          <p className="search-empty-title">搜索索引尚未生成</p>
          <p className="search-empty-desc">
            请先运行 <code>npm run build</code>（会自动构建 Pagefind 索引），再以 <code>npm start</code> 启动静态站点。
          </p>
        </div>
      ) : (
        <>
          {tagList.length > 0 && (
            <div className="search-tags" aria-label="按标签筛选">
              {tagList.map(([tag, count]) => (
                <button
                  key={tag}
                  type="button"
                  className={`search-tag${selectedTags.includes(tag) ? ' active' : ''}`}
                  onClick={() => toggleTag(tag)}
                  aria-pressed={selectedTags.includes(tag)}
                >
                  #{tag} <span className="search-tag-count">{count}</span>
                </button>
              ))}
            </div>
          )}

          {searching && <p className="search-hint">搜索中……</p>}

          {!searching && query && results.length === 0 && (
            <div className="search-empty">
              <p className="search-empty-title">没有找到相关文章</p>
              <p className="search-empty-desc">换个关键词试试，或清除标签筛选。</p>
            </div>
          )}

          {results.length > 0 && (
            <ol className="search-results">
              {results.map((r) => (
                <li key={r.url} className="search-result">
                  <Link href={r.url} className="search-result-title">
                    {highlightTitle(r.meta.title ?? r.url, query)}
                  </Link>
                  {r.meta.tags && (
                    <div className="search-result-tags">
                      {r.meta.tags
                        .split('|')
                        .filter(Boolean)
                        .map((t) => (
                          <span key={t} className="search-result-tag">
                            #{t}
                          </span>
                        ))}
                    </div>
                  )}
                  {/* Pagefind 返回的 excerpt 已带 <mark> 高亮 */}
                  <p className="search-result-excerpt" dangerouslySetInnerHTML={{ __html: r.excerpt }} />
                  {r.sub_results?.slice(0, 3).map((sr) => (
                    <Link key={sr.url} href={sr.url} className="search-result-sub">
                      <span className="search-result-sub-title">{sr.title}</span>
                      <span
                        className="search-result-sub-excerpt"
                        dangerouslySetInnerHTML={{ __html: sr.excerpt }}
                      />
                    </Link>
                  ))}
                </li>
              ))}
            </ol>
          )}
        </>
      )}
    </div>
  );
}
