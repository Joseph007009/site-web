import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import ArticleCard from '../components/blog/ArticleCard';
import LoadingSpinner from '../components/common/LoadingSpinner';

const CATEGORIES = [
  'Cybersecurity', 'Networking', 'Cryptography', 'OSINT',
  'Reverse Engineering', 'Web Security', 'Forensics',
  'Malware Analysis', 'CTF Writeup', 'Attack Analysis',
];

const Home = () => {
  const [featuredArticles, setFeaturedArticles] = useState([]);
  const [recentArticles, setRecentArticles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchArticles = async () => {
      try {
        const { data } = await api.get('/articles?limit=6&sort=-publishedAt');
        const articles = data.data.articles;
        setFeaturedArticles(articles.slice(0, 3));
        setRecentArticles(articles.slice(3));
      } catch (_) {}
      finally { setLoading(false); }
    };
    fetchArticles();
  }, []);

  return (
    <div className="bg-grid min-h-screen">
      {/* ── Hero ─────────────────────────────────────────────────────── */}
      <section className="relative py-24 px-4 overflow-hidden">
        {/* Glow effects */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px]
                        bg-cyber-600/5 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-4xl mx-auto text-center relative z-10">
          {/* Status badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full 
                          bg-cyber-900/40 border border-cyber-800/50 text-cyber-400 text-sm mb-6">
            <span className="w-2 h-2 bg-cyber-400 rounded-full animate-pulse" />
            Knowledge Platform Online
          </div>

          <h1 className="text-5xl sm:text-6xl font-bold text-white mb-6 leading-tight">
            CyberMind
            <span className="text-cyber-400 text-glow"> X</span>
          </h1>

          <p className="text-xl text-dark-400 max-w-2xl mx-auto mb-8 leading-relaxed">
            A personal knowledge base for cybersecurity research, CTF writeups, 
            attack analyses, and technical education.
          </p>

          <div className="flex items-center justify-center gap-4 flex-wrap">
            <Link to="/blog" className="btn-primary px-6 py-3 text-base">
              Explore Articles
            </Link>
            <Link to="/blog?category=CTF+Writeup" className="btn-secondary px-6 py-3 text-base">
              CTF Writeups
            </Link>
          </div>

          {/* Stat pills */}
          <div className="flex items-center justify-center gap-6 mt-12 flex-wrap">
            {[
              { icon: '📄', label: 'Articles', value: '10+' },
              { icon: '🏴', label: 'CTF Writeups', value: '5+' },
              { icon: '🔍', label: 'Attack Analyses', value: '3+' },
            ].map(({ icon, label, value }) => (
              <div key={label} className="flex items-center gap-2 text-dark-500">
                <span>{icon}</span>
                <span className="text-dark-300 font-medium">{value}</span>
                <span className="text-dark-600">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Categories ───────────────────────────────────────────────── */}
      <section className="py-12 px-4 border-t border-dark-800">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-sm font-medium text-dark-500 uppercase tracking-wider mb-4">
            Browse by category
          </h2>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <Link
                key={cat}
                to={`/blog?category=${encodeURIComponent(cat)}`}
                className="px-4 py-2 rounded-lg bg-dark-900 border border-dark-700 text-sm text-dark-400
                           hover:border-cyber-700 hover:text-cyber-400 hover:bg-dark-800 
                           transition-all duration-200"
              >
                {cat}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── Featured Articles ─────────────────────────────────────────── */}
      <section className="py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-semibold text-dark-100">Latest Articles</h2>
            <Link to="/blog" className="text-sm text-cyber-400 hover:underline">
              View all →
            </Link>
          </div>

          {loading ? (
            <div className="flex justify-center py-16">
              <LoadingSpinner size="lg" />
            </div>
          ) : featuredArticles.length === 0 ? (
            <div className="text-center py-16 text-dark-600">
              <p className="text-lg">No articles published yet.</p>
              <p className="text-sm mt-1">Check back soon!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredArticles.map((article) => (
                <ArticleCard key={article._id} article={article} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── Recent Articles ───────────────────────────────────────────── */}
      {recentArticles.length > 0 && (
        <section className="py-12 px-4 border-t border-dark-800">
          <div className="max-w-7xl mx-auto">
            <h2 className="text-xl font-semibold text-dark-200 mb-6">More Articles</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {recentArticles.map((article) => (
                <ArticleCard key={article._id} article={article} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── CTA ──────────────────────────────────────────────────────── */}
      <section className="py-16 px-4 border-t border-dark-800">
        <div className="max-w-2xl mx-auto text-center">
          <div className="inline-block px-3 py-1 rounded-full bg-cyber-900/30 border border-cyber-800/50 
                          text-cyber-500 text-xs font-mono mb-4">
            // CyberMind X Vision
          </div>
          <h2 className="text-3xl font-bold text-dark-100 mb-4">
            Building the future SOC platform
          </h2>
          <p className="text-dark-500 mb-6">
            This platform is evolving toward an intelligent SOC-like knowledge management system 
            with AI-powered threat analysis and real-time log monitoring.
          </p>
          <Link to="/blog" className="btn-primary">
            Start Reading
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;
