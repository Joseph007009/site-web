import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatDate, getCategoryBadgeClass } from '../../utils/helpers';

// ─── Stat Card ────────────────────────────────────────────────────────────────
const StatCard = ({ label, value, sub, icon, color = 'cyber' }) => {
  const colorMap = {
    cyber: 'text-cyber-400 bg-cyber-900/20 border-cyber-800/30',
    blue: 'text-blue-400 bg-blue-900/20 border-blue-800/30',
    green: 'text-green-400 bg-green-900/20 border-green-800/30',
    red: 'text-red-400 bg-red-900/20 border-red-800/30',
    yellow: 'text-yellow-400 bg-yellow-900/20 border-yellow-800/30',
  };
  return (
    <div className="card-cyber">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-dark-500 text-sm mb-1">{label}</p>
          <p className="text-3xl font-bold text-white">{value}</p>
          {sub && <p className="text-xs text-dark-600 mt-1">{sub}</p>}
        </div>
        <div className={`w-10 h-10 rounded-lg border flex items-center justify-center text-lg ${colorMap[color]}`}>
          {icon}
        </div>
      </div>
    </div>
  );
};

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/stats')
      .then(({ data }) => setStats(data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Admin Dashboard</h1>
          <p className="text-dark-500 text-sm mt-0.5">Platform overview and management</p>
        </div>
        <Link to="/admin/articles/new" className="btn-primary flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          New Article
        </Link>
      </div>

      {/* Quick Links */}
      <div className="flex gap-2 mb-8 flex-wrap">
        {[
          { to: '/admin/articles', label: 'Articles' },
          { to: '/admin/users', label: 'Users' },
          { to: '/admin/logs', label: 'Logs' },
        ].map(({ to, label }) => (
          <Link key={to} to={to} className="btn-secondary text-sm py-1.5 px-4">
            {label}
          </Link>
        ))}
      </div>

      {/* Stat Cards */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <StatCard label="Total Users" value={stats.users.total} icon="👤" color="blue" />
          <StatCard label="Published" value={stats.articles.published}
            sub={`${stats.articles.draft} drafts`} icon="📄" color="cyber" />
          <StatCard label="Total Views" value={stats.articles.totalViews?.toLocaleString()} icon="👁️" color="green" />
          <StatCard label="Comments" value={stats.comments.total}
            sub={stats.comments.pending > 0 ? `${stats.comments.pending} pending` : undefined}
            icon="💬" color={stats.comments.pending > 0 ? 'yellow' : 'cyber'} />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Articles */}
        <div className="card">
          <h2 className="text-lg font-semibold text-dark-200 mb-4">Top Articles</h2>
          {stats?.topArticles?.length ? (
            <div className="space-y-3">
              {stats.topArticles.map((article, idx) => (
                <div key={article._id} className="flex items-center gap-3">
                  <span className="text-lg text-dark-700 font-bold w-6">{idx + 1}</span>
                  <div className="flex-1 min-w-0">
                    <Link
                      to={`/blog/${article.slug}`}
                      className="text-sm text-dark-200 hover:text-cyber-400 transition-colors line-clamp-1"
                    >
                      {article.title}
                    </Link>
                    <p className="text-xs text-dark-600">
                      {article.views} views · {article.category}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-dark-600 text-sm">No articles yet</p>
          )}
        </div>

        {/* Category Stats */}
        <div className="card">
          <h2 className="text-lg font-semibold text-dark-200 mb-4">By Category</h2>
          {stats?.categoryStats?.length ? (
            <div className="space-y-2">
              {stats.categoryStats.map(({ _id: cat, count, views }) => (
                <div key={cat} className="flex items-center gap-3">
                  <span className={getCategoryBadgeClass(cat)}>{cat}</span>
                  <div className="flex-1 h-1.5 bg-dark-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-cyber-600 rounded-full"
                      style={{ width: `${Math.min(100, (count / stats.articles.published) * 100)}%` }}
                    />
                  </div>
                  <span className="text-xs text-dark-600 w-8 text-right">{count}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-dark-600 text-sm">No data yet</p>
          )}
        </div>

        {/* Recent Activity */}
        <div className="card lg:col-span-2">
          <h2 className="text-lg font-semibold text-dark-200 mb-4">Recent Activity</h2>
          {stats?.recentActivity?.length ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-dark-600 text-xs border-b border-dark-800">
                    <th className="text-left pb-2 font-medium">Title</th>
                    <th className="text-left pb-2 font-medium">Author</th>
                    <th className="text-left pb-2 font-medium">Status</th>
                    <th className="text-left pb-2 font-medium">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-dark-800">
                  {stats.recentActivity.map((a) => (
                    <tr key={a._id} className="hover:bg-dark-800/50 transition-colors">
                      <td className="py-2.5 pr-4">
                        <span className="text-dark-300 line-clamp-1">{a.title}</span>
                      </td>
                      <td className="py-2.5 pr-4 text-dark-500">
                        {a.author?.username || 'Unknown'}
                      </td>
                      <td className="py-2.5 pr-4">
                        <span className={`badge text-xs ${a.status === 'published' ? 'badge-green' : 'badge-yellow'}`}>
                          {a.status}
                        </span>
                      </td>
                      <td className="py-2.5 text-dark-600">{formatDate(a.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-dark-600 text-sm">No activity yet</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
