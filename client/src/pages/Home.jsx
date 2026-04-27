import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Shield, Terminal, Zap, ArrowRight, BookOpen, Trophy, Target, Users } from 'lucide-react';
import api from '../utils/api';
import ArticleCard from '../components/ArticleCard.jsx';
import Loader from '../components/Loader.jsx';

const StatCard = ({ icon: Icon, value, label, color }) => (
  <div className="flex flex-col items-center p-6 bg-gray-800/50 border border-gray-700 rounded-xl">
    <Icon className={`w-8 h-8 mb-2`} style={{ color }} />
    <span className="text-2xl font-bold text-gray-100">{value}</span>
    <span className="text-sm text-gray-400 mt-1">{label}</span>
  </div>
);

const CategoryIcon = ({ icon, color, name, description, count }) => (
  <Link
    to={`/articles`}
    className="cyber-card p-5 flex items-start gap-4 hover:shadow-lg transition-all duration-300 group"
  >
    <div
      className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 transition-transform group-hover:scale-110"
      style={{ backgroundColor: `${color}20`, border: `1px solid ${color}40` }}
    >
      <Shield className="w-5 h-5" style={{ color }} />
    </div>
    <div className="min-w-0">
      <h3 className="text-gray-100 font-semibold text-sm group-hover:text-cyan-400 transition-colors">{name}</h3>
      {description && <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{description}</p>}
      <span className="text-xs text-gray-500 mt-1 inline-block">{count} articles</span>
    </div>
  </Link>
);

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [recent, setRecent] = useState([]);
  const [categories, setCategories] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [articlesRes, catsRes] = await Promise.all([
          api.get('/articles', { params: { limit: 9, status: 'published' } }),
          api.get('/categories'),
        ]);
        const all = articlesRes.data.articles;
        setFeatured(all.slice(0, 3));
        setRecent(all.slice(3, 9));
        setCategories(catsRes.data.categories.slice(0, 8));
        setStats({
          articles: articlesRes.data.total,
          ctf: all.filter((a) => a.type === 'ctf-writeup').length,
          categories: catsRes.data.count,
        });
      } catch {}
      finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="bg-gray-900">
      {/* Hero */}
      <section className="relative overflow-hidden gradient-cyber border-b border-gray-800">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg%20width%3D%2260%22%20height%3D%2260%22%20viewBox%3D%220%200%2060%2060%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cg%20fill%3D%22none%22%20fill-rule%3D%22evenodd%22%3E%3Cg%20fill%3D%22%2300d4ff%22%20fill-opacity%3D%220.03%22%3E%3Cpath%20d%3D%22M36%2034v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6%2034v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6%204V0H4v4H0v2h4v4h2V6h4V4H6z%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3C%2Fsvg%3E')] opacity-40" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 relative z-10">
          <div className="max-w-3xl">
            <div className="flex items-center gap-2 mb-6">
              <span className="inline-flex items-center gap-1.5 bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-medium px-3 py-1 rounded-full">
                <Terminal className="w-3 h-3" />
                Cybersecurity Knowledge Platform
              </span>
            </div>
            <h1 className="text-5xl md:text-6xl font-extrabold mb-6 leading-tight">
              <span className="text-gray-100">Level up your</span>
              <br />
              <span className="gradient-cyber-text text-glow-cyan">cyber skills</span>
            </h1>
            <p className="text-xl text-gray-400 mb-8 leading-relaxed max-w-2xl">
              Deep-dive into CTF writeups, attack analysis, and cybersecurity research. Built by hackers, for hackers.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link to="/articles" className="cyber-btn text-base px-6 py-3">
                <Zap className="w-5 h-5" />
                Start Exploring
              </Link>
              <Link to="/register" className="cyber-btn-outline text-base px-6 py-3">
                Join Community
                <ArrowRight className="w-5 h-5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-20">
        {/* Stats */}
        {stats && (
          <section>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <StatCard icon={BookOpen} value={stats.articles} label="Articles" color="#00d4ff" />
              <StatCard icon={Trophy} value={stats.ctf} label="CTF Writeups" color="#00ff88" />
              <StatCard icon={Target} value={stats.categories} label="Categories" color="#a855f7" />
              <StatCard icon={Users} value="∞" label="Community" color="#ff9500" />
            </div>
          </section>
        )}

        {/* Featured Articles */}
        {loading ? (
          <div className="flex justify-center py-16">
            <Loader size="lg" text="Loading content..." />
          </div>
        ) : (
          <>
            {featured.length > 0 && (
              <section>
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-100">Featured Articles</h2>
                    <p className="text-gray-400 text-sm mt-1">Latest publications from our community</p>
                  </div>
                  <Link to="/articles" className="cyber-btn-outline text-sm py-1.5">
                    View All <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {featured.map((a) => <ArticleCard key={a._id} article={a} />)}
                </div>
              </section>
            )}

            {/* Categories */}
            {categories.length > 0 && (
              <section>
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-100">Explore Categories</h2>
                    <p className="text-gray-400 text-sm mt-1">Find content by topic</p>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {categories.map((cat) => (
                    <CategoryIcon key={cat._id} {...cat} />
                  ))}
                </div>
              </section>
            )}

            {/* Recent */}
            {recent.length > 0 && (
              <section>
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-100">Recent Articles</h2>
                    <p className="text-gray-400 text-sm mt-1">Fresh content from the community</p>
                  </div>
                  <Link to="/articles" className="cyber-btn-outline text-sm py-1.5">
                    View All <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {recent.map((a) => <ArticleCard key={a._id} article={a} />)}
                </div>
              </section>
            )}

            {featured.length === 0 && recent.length === 0 && (
              <section className="text-center py-20">
                <Shield className="w-16 h-16 text-gray-700 mx-auto mb-4" />
                <h2 className="text-xl font-semibold text-gray-400 mb-2">No articles yet</h2>
                <p className="text-gray-500">Check back soon for cybersecurity content.</p>
              </section>
            )}
          </>
        )}
      </div>
    </div>
  );
}
