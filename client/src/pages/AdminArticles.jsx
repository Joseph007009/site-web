import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Edit3, Trash2, Eye, EyeOff, ChevronLeft, ChevronRight } from 'lucide-react';
import api from '../utils/api';
import Loader from '../components/Loader.jsx';
import { formatDate, getTypeLabel, getTypeColor } from '../utils/helpers';
import toast from 'react-hot-toast';

export default function AdminArticles() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const load = async (p = 1) => {
    setLoading(true);
    try {
      const { data } = await api.get('/articles', { params: { all: 'true', page: p, limit: 15 } });
      setArticles(data.articles);
      setTotalPages(data.totalPages);
      setTotal(data.total);
      setPage(data.currentPage);
    } catch { toast.error('Failed to load articles'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(1); }, []);

  const toggleStatus = async (article) => {
    const newStatus = article.status === 'published' ? 'draft' : 'published';
    try {
      await api.put(`/articles/${article._id}`, { ...article, category: article.category?._id || article.category, status: newStatus });
      toast.success(`Article ${newStatus === 'published' ? 'published' : 'unpublished'}`);
      load(page);
    } catch { toast.error('Failed to update status'); }
  };

  const deleteArticle = async (id) => {
    if (!window.confirm('Delete this article? This cannot be undone.')) return;
    try {
      await api.delete(`/articles/${id}`);
      toast.success('Article deleted');
      load(page);
    } catch { toast.error('Failed to delete article'); }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-100">Articles</h1>
          <p className="text-gray-400 text-sm mt-1">{total} total articles</p>
        </div>
        <Link to="/articles/create" className="cyber-btn">
          <Plus className="w-4 h-4" /> New Article
        </Link>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Loader size="lg" /></div>
      ) : articles.length === 0 ? (
        <div className="text-center py-20 text-gray-500">No articles yet. <Link to="/articles/create" className="text-cyan-400 hover:underline">Create the first one.</Link></div>
      ) : (
        <>
          <div className="cyber-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-700 bg-gray-800/50">
                    <th className="text-left px-5 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">Title</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider hidden md:table-cell">Type</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider hidden lg:table-cell">Category</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider hidden lg:table-cell">Author</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider hidden md:table-cell">Date</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">Status</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider hidden sm:table-cell">Views</th>
                    <th className="px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-700/50">
                  {articles.map((a) => (
                    <tr key={a._id} className="hover:bg-gray-800/30 transition-colors">
                      <td className="px-5 py-3.5">
                        <Link to={`/articles/${a.slug}`} className="text-sm text-gray-200 hover:text-cyan-400 transition-colors line-clamp-1 max-w-[200px] block">
                          {a.title}
                        </Link>
                      </td>
                      <td className="px-4 py-3.5 hidden md:table-cell">
                        <span className={`text-xs px-1.5 py-0.5 rounded border ${getTypeColor(a.type)}`}>{getTypeLabel(a.type)}</span>
                      </td>
                      <td className="px-4 py-3.5 text-sm text-gray-400 hidden lg:table-cell">{a.category?.name || '—'}</td>
                      <td className="px-4 py-3.5 text-sm text-gray-400 hidden lg:table-cell">{a.author?.username || '—'}</td>
                      <td className="px-4 py-3.5 text-sm text-gray-500 hidden md:table-cell">{formatDate(a.createdAt)}</td>
                      <td className="px-4 py-3.5">
                        <span className={`text-xs px-2 py-0.5 rounded-full ${a.status === 'published' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
                          {a.status}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-sm text-gray-500 hidden sm:table-cell">{a.views}</td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-1">
                          <button onClick={() => toggleStatus(a)} title={a.status === 'published' ? 'Unpublish' : 'Publish'}
                            className="p-1.5 text-gray-400 hover:text-cyan-400 transition-colors rounded hover:bg-gray-700">
                            {a.status === 'published' ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                          <Link to={`/articles/${a._id}/edit`}
                            className="p-1.5 text-gray-400 hover:text-cyan-400 transition-colors rounded hover:bg-gray-700">
                            <Edit3 className="w-4 h-4" />
                          </Link>
                          <button onClick={() => deleteArticle(a._id)}
                            className="p-1.5 text-gray-400 hover:text-red-400 transition-colors rounded hover:bg-gray-700">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-6">
              <button onClick={() => load(page - 1)} disabled={page === 1}
                className="p-2 rounded-lg border border-gray-700 text-gray-400 hover:text-gray-200 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-sm text-gray-400">Page {page} of {totalPages}</span>
              <button onClick={() => load(page + 1)} disabled={page === totalPages}
                className="p-2 rounded-lg border border-gray-700 text-gray-400 hover:text-gray-200 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
