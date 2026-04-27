import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatDate, getCategoryBadgeClass } from '../../utils/helpers';

const AdminArticles = () => {
  const [articles, setArticles] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const fetchArticles = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page,
        limit: 15,
        status: statusFilter,
        ...(search && { search }),
      });
      const { data } = await api.get(`/articles?${params}`);
      setArticles(data.data.articles);
      setPagination(data.data.pagination);
    } catch (_) {}
    finally { setLoading(false); }
  }, [page, statusFilter, search]);

  useEffect(() => {
    fetchArticles();
  }, [fetchArticles]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this article? This action cannot be undone.')) return;
    try {
      await api.delete(`/articles/${id}`);
      setArticles((prev) => prev.filter((a) => a._id !== id));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete');
    }
  };

  const handleStatusToggle = async (article) => {
    const newStatus = article.status === 'published' ? 'draft' : 'published';
    try {
      const { data } = await api.put(`/articles/${article._id}`, { status: newStatus });
      setArticles((prev) => prev.map((a) => (a._id === article._id ? { ...a, status: data.data.status } : a)));
    } catch (err) {
      alert('Failed to update status');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Articles</h1>
          <p className="text-dark-500 text-sm">{pagination.total} total</p>
        </div>
        <Link to="/admin/articles/new" className="btn-primary flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          New Article
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <div className="relative flex-1 min-w-48">
          <input
            type="search"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search articles..."
            className="input pr-9 text-sm"
          />
          <svg className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-600"
            fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        {['all', 'published', 'draft'].map((s) => (
          <button
            key={s}
            onClick={() => { setStatusFilter(s); setPage(1); }}
            className={`px-4 py-2 rounded-lg text-sm capitalize transition-colors ${
              statusFilter === s
                ? 'bg-cyber-700 text-white border border-cyber-600'
                : 'bg-dark-900 text-dark-400 border border-dark-700 hover:border-dark-600'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Table */}
      {loading ? (
        <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
      ) : articles.length === 0 ? (
        <div className="text-center py-16 text-dark-600">No articles found.</div>
      ) : (
        <div className="bg-dark-900 border border-dark-700 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-dark-800 border-b border-dark-700">
              <tr className="text-dark-500 text-xs">
                <th className="text-left px-4 py-3 font-medium">Title</th>
                <th className="text-left px-4 py-3 font-medium">Category</th>
                <th className="text-left px-4 py-3 font-medium">Status</th>
                <th className="text-left px-4 py-3 font-medium">Views</th>
                <th className="text-left px-4 py-3 font-medium">Date</th>
                <th className="text-right px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-dark-800">
              {articles.map((article) => (
                <tr key={article._id} className="hover:bg-dark-800/50 transition-colors group">
                  <td className="px-4 py-3 max-w-xs">
                    <Link
                      to={`/blog/${article.slug}`}
                      className="text-dark-200 hover:text-cyber-400 transition-colors line-clamp-1 font-medium"
                    >
                      {article.title}
                    </Link>
                    {article.tags?.length > 0 && (
                      <p className="text-xs text-dark-700 mt-0.5 line-clamp-1">
                        {article.tags.slice(0, 3).map((t) => `#${t}`).join(' ')}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span className={getCategoryBadgeClass(article.category)}>{article.category}</span>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => handleStatusToggle(article)}
                      className={`badge cursor-pointer hover:opacity-80 transition-opacity ${
                        article.status === 'published' ? 'badge-green' : 'badge-yellow'
                      }`}
                    >
                      {article.status}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-dark-500">{article.views || 0}</td>
                  <td className="px-4 py-3 text-dark-600">
                    {formatDate(article.publishedAt || article.createdAt)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 
                                    transition-opacity">
                      <Link
                        to={`/admin/articles/${article._id}/edit`}
                        className="text-xs text-dark-500 hover:text-cyber-400 transition-colors"
                      >
                        Edit
                      </Link>
                      <button
                        onClick={() => handleDelete(article._id)}
                        className="text-xs text-dark-500 hover:text-red-400 transition-colors"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-6">
          <button onClick={() => setPage((p) => p - 1)} disabled={page === 1} className="btn-secondary py-1.5 px-3 disabled:opacity-50">
            ← Prev
          </button>
          <span className="text-dark-500 text-sm">Page {page} of {pagination.pages}</span>
          <button onClick={() => setPage((p) => p + 1)} disabled={page === pagination.pages} className="btn-secondary py-1.5 px-3 disabled:opacity-50">
            Next →
          </button>
        </div>
      )}
    </div>
  );
};

export default AdminArticles;
