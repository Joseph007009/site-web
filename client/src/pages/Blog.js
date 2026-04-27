import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../utils/api';
import ArticleCard from '../components/blog/ArticleCard';
import LoadingSpinner from '../components/common/LoadingSpinner';

const CATEGORIES = [
  'All', 'Cybersecurity', 'Networking', 'Cryptography', 'OSINT',
  'Reverse Engineering', 'Web Security', 'Forensics',
  'Malware Analysis', 'CTF Writeup', 'Attack Analysis', 'General',
];

const SORT_OPTIONS = [
  { value: '-publishedAt', label: 'Newest' },
  { value: 'publishedAt', label: 'Oldest' },
  { value: '-views', label: 'Most Viewed' },
  { value: '-likes', label: 'Most Liked' },
];

const Blog = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [articles, setArticles] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [tags, setTags] = useState([]);

  const category = searchParams.get('category') || '';
  const tagsParam = searchParams.get('tags') || '';
  const search = searchParams.get('search') || '';
  const sort = searchParams.get('sort') || '-publishedAt';
  const page = Number(searchParams.get('page') || 1);

  // Search input state (buffered)
  const [searchInput, setSearchInput] = useState(search);

  const fetchArticles = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page,
        limit: 9,
        sort,
        ...(category && { category }),
        ...(tagsParam && { tags: tagsParam }),
        ...(search && { search }),
      });
      const { data } = await api.get(`/articles?${params}`);
      setArticles(data.data.articles);
      setPagination(data.data.pagination);
    } catch (_) {
      setArticles([]);
    } finally {
      setLoading(false);
    }
  }, [category, tagsParam, search, sort, page]);

  // Fetch popular tags
  useEffect(() => {
    api.get('/articles/tags').then(({ data }) => setTags(data.data.slice(0, 20))).catch(() => {});
  }, []);

  useEffect(() => {
    fetchArticles();
  }, [fetchArticles]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    next.delete('page');
    setSearchParams(next);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    updateParam('search', searchInput.trim());
  };

  const handlePageChange = (newPage) => {
    const next = new URLSearchParams(searchParams);
    next.set('page', newPage);
    setSearchParams(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-dark-100 mb-1">Knowledge Base</h1>
        <p className="text-dark-500">
          {pagination.total} article{pagination.total !== 1 ? 's' : ''} published
        </p>
      </div>

      {/* ── Filters ───────────────────────────────────────────────────────── */}
      <div className="mb-8 space-y-4">
        {/* Search */}
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative flex-1">
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search articles..."
              className="input pr-10"
            />
            <button
              type="submit"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-dark-500 hover:text-cyber-400"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </button>
          </div>
          <select
            value={sort}
            onChange={(e) => updateParam('sort', e.target.value)}
            className="input w-40"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </form>

        {/* Category Filter */}
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => {
            const isActive = cat === 'All' ? !category : category === cat;
            return (
              <button
                key={cat}
                onClick={() => updateParam('category', cat === 'All' ? '' : cat)}
                className={`px-3 py-1.5 rounded-lg text-sm transition-all duration-200 ${
                  isActive
                    ? 'bg-cyber-700 text-white border border-cyber-600'
                    : 'bg-dark-900 text-dark-400 border border-dark-700 hover:border-dark-600 hover:text-dark-200'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Tag Filter */}
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {tags.map(({ _id: tag }) => (
              <button
                key={tag}
                onClick={() => updateParam('tags', tagsParam === tag ? '' : tag)}
                className={`text-xs px-2.5 py-1 rounded-full transition-colors duration-200 ${
                  tagsParam === tag
                    ? 'bg-cyber-800 text-cyber-300 border border-cyber-700'
                    : 'bg-dark-900 text-dark-600 border border-dark-800 hover:text-dark-400'
                }`}
              >
                #{tag}
              </button>
            ))}
          </div>
        )}

        {/* Active filters display */}
        {(search || category || tagsParam) && (
          <div className="flex items-center gap-2 flex-wrap text-sm">
            <span className="text-dark-600">Filters:</span>
            {search && (
              <span className="badge-cyber flex items-center gap-1">
                Search: {search}
                <button onClick={() => { setSearchInput(''); updateParam('search', ''); }}
                  className="ml-1 hover:text-white">×</button>
              </span>
            )}
            {category && (
              <span className="badge-cyber flex items-center gap-1">
                {category}
                <button onClick={() => updateParam('category', '')}
                  className="ml-1 hover:text-white">×</button>
              </span>
            )}
            {tagsParam && (
              <span className="badge-cyber flex items-center gap-1">
                #{tagsParam}
                <button onClick={() => updateParam('tags', '')}
                  className="ml-1 hover:text-white">×</button>
              </span>
            )}
          </div>
        )}
      </div>

      {/* ── Articles Grid ─────────────────────────────────────────────────── */}
      {loading ? (
        <div className="flex justify-center py-20">
          <LoadingSpinner size="lg" />
        </div>
      ) : articles.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-5xl mb-4">🔍</div>
          <h3 className="text-xl text-dark-300 mb-2">No articles found</h3>
          <p className="text-dark-600">Try adjusting your filters or search terms</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {articles.map((article) => (
            <ArticleCard key={article._id} article={article} />
          ))}
        </div>
      )}

      {/* ── Pagination ────────────────────────────────────────────────────── */}
      {pagination.pages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-10">
          <button
            onClick={() => handlePageChange(page - 1)}
            disabled={page === 1}
            className="btn-secondary py-1.5 px-3 disabled:opacity-50"
          >
            ← Prev
          </button>
          {Array.from({ length: pagination.pages }, (_, i) => i + 1)
            .filter((p) => Math.abs(p - page) <= 2 || p === 1 || p === pagination.pages)
            .map((p, idx, arr) => (
              <React.Fragment key={p}>
                {idx > 0 && arr[idx - 1] !== p - 1 && (
                  <span className="text-dark-600 px-1">…</span>
                )}
                <button
                  onClick={() => handlePageChange(p)}
                  className={`w-9 h-9 rounded-lg text-sm transition-colors ${
                    p === page
                      ? 'bg-cyber-700 text-white'
                      : 'bg-dark-900 text-dark-400 hover:bg-dark-800 border border-dark-700'
                  }`}
                >
                  {p}
                </button>
              </React.Fragment>
            ))}
          <button
            onClick={() => handlePageChange(page + 1)}
            disabled={page === pagination.pages}
            className="btn-secondary py-1.5 px-3 disabled:opacity-50"
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
};

export default Blog;
