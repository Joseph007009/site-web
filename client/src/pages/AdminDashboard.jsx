import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { LayoutDashboard, FileText, Users, Activity, Eye, Plus, ArrowRight } from 'lucide-react';
import api from '../utils/api';
import Loader from '../components/Loader.jsx';
import { formatDate, getTypeLabel, getTypeColor } from '../utils/helpers';

const StatCard = ({ icon: Icon, label, value, color, href }) => (
  <Link to={href} className="cyber-card p-6 flex items-center gap-4 hover:shadow-lg transition-all group">
    <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: `${color}15`, border: `1px solid ${color}30` }}>
      <Icon className="w-6 h-6" style={{ color }} />
    </div>
    <div>
      <p className="text-2xl font-bold text-gray-100 group-hover:text-white">{value ?? '—'}</p>
      <p className="text-sm text-gray-400">{label}</p>
    </div>
  </Link>
);

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [recentArticles, setRecentArticles] = useState([]);
  const [recentUsers, setRecentUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/articles/stats'),
      api.get('/articles', { params: { limit: 5, all: 'true' } }),
      api.get('/users', { params: { limit: 5 } }),
    ]).then(([statsRes, artRes, userRes]) => {
      setStats(statsRes.data.stats);
      setRecentArticles(artRes.data.articles);
      setRecentUsers(userRes.data.users);
    }).catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center items-center min-h-[60vh]"><Loader size="lg" /></div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-100 flex items-center gap-3">
            <LayoutDashboard className="w-7 h-7 text-cyan-400" /> Admin Dashboard
          </h1>
          <p className="text-gray-400 mt-1">Platform overview and management</p>
        </div>
        <Link to="/articles/create" className="cyber-btn">
          <Plus className="w-4 h-4" /> New Article
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        <StatCard icon={FileText} label="Total Articles" value={stats?.totalArticles} color="#00d4ff" href="/admin/articles" />
        <StatCard icon={Activity} label="Published" value={stats?.published} color="#00ff88" href="/admin/articles" />
        <StatCard icon={Eye} label="Total Views" value={stats?.totalViews?.toLocaleString()} color="#a855f7" href="/admin/articles" />
        <StatCard icon={Users} label="Users" value={null} color="#ff9500" href="/admin/users" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Articles */}
        <div className="cyber-card">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-700">
            <h2 className="font-semibold text-gray-100">Recent Articles</h2>
            <Link to="/admin/articles" className="text-xs text-cyan-400 hover:text-cyan-300 flex items-center gap-1">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="divide-y divide-gray-700">
            {recentArticles.length === 0 ? (
              <p className="text-sm text-gray-500 px-5 py-4">No articles yet.</p>
            ) : recentArticles.map((a) => (
              <div key={a._id} className="px-5 py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <Link to={`/articles/${a.slug}`} className="text-sm text-gray-200 hover:text-cyan-400 transition-colors line-clamp-1">{a.title}</Link>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className={`text-xs px-1.5 py-0.5 rounded border ${getTypeColor(a.type)}`}>{getTypeLabel(a.type)}</span>
                    <span className="text-xs text-gray-500">{formatDate(a.createdAt)}</span>
                  </div>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full flex-shrink-0 ${a.status === 'published' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
                  {a.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Users */}
        <div className="cyber-card">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-700">
            <h2 className="font-semibold text-gray-100">Recent Users</h2>
            <Link to="/admin/users" className="text-xs text-cyan-400 hover:text-cyan-300 flex items-center gap-1">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="divide-y divide-gray-700">
            {recentUsers.length === 0 ? (
              <p className="text-sm text-gray-500 px-5 py-4">No users yet.</p>
            ) : recentUsers.map((u) => (
              <div key={u._id} className="px-5 py-3 flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center text-xs font-bold text-cyan-400 flex-shrink-0">
                  {u.username?.[0]?.toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-gray-200">{u.username}</p>
                  <p className="text-xs text-gray-500">{u.email}</p>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full flex-shrink-0 ${u.role === 'admin' ? 'bg-purple-500/20 text-purple-400' : 'bg-gray-700 text-gray-400'}`}>
                  {u.role}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { to: '/articles/create', label: 'New Article', icon: Plus, color: '#00d4ff' },
          { to: '/admin/articles', label: 'Manage Articles', icon: FileText, color: '#00ff88' },
          { to: '/admin/users', label: 'Manage Users', icon: Users, color: '#a855f7' },
          { to: '/admin/logs', label: 'View Logs', icon: Activity, color: '#ff9500' },
        ].map(({ to, label, icon: Icon, color }) => (
          <Link key={to} to={to} className="cyber-card p-4 flex flex-col items-center gap-2 text-center hover:shadow-lg transition-all group">
            <Icon className="w-6 h-6" style={{ color }} />
            <span className="text-sm text-gray-300 group-hover:text-white transition-colors">{label}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
