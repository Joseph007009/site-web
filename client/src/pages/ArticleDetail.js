import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import MarkdownRenderer from '../components/blog/MarkdownRenderer';
import CommentSection from '../components/blog/CommentSection';
import LoadingSpinner from '../components/common/LoadingSpinner';
import {
  formatDateFull, getCategoryBadgeClass, getArticleTypeBadge, getDifficultyClass,
} from '../utils/helpers';

// ─── CTF Writeup Meta Panel ───────────────────────────────────────────────────
const CTFMetaPanel = ({ ctfMeta }) => (
  <div className="bg-dark-900 border border-cyber-800/40 rounded-xl p-5 mb-8">
    <div className="flex items-center gap-2 mb-4">
      <span className="text-xl">🏴</span>
      <h3 className="font-semibold text-cyber-400">CTF Information</h3>
    </div>
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
      {ctfMeta.eventName && (
        <div><p className="text-dark-600 text-xs mb-1">Event</p>
          <p className="text-dark-200 font-medium">{ctfMeta.eventName}</p></div>
      )}
      {ctfMeta.challengeName && (
        <div><p className="text-dark-600 text-xs mb-1">Challenge</p>
          <p className="text-dark-200 font-medium">{ctfMeta.challengeName}</p></div>
      )}
      {ctfMeta.difficulty && (
        <div><p className="text-dark-600 text-xs mb-1">Difficulty</p>
          <span className={getDifficultyClass(ctfMeta.difficulty)}>{ctfMeta.difficulty}</span></div>
      )}
      {ctfMeta.points > 0 && (
        <div><p className="text-dark-600 text-xs mb-1">Points</p>
          <p className="text-cyber-400 font-bold">{ctfMeta.points} pts</p></div>
      )}
      {ctfMeta.category && (
        <div><p className="text-dark-600 text-xs mb-1">CTF Category</p>
          <p className="text-dark-200">{ctfMeta.category}</p></div>
      )}
    </div>
    {ctfMeta.tools?.length > 0 && (
      <div className="mt-4">
        <p className="text-dark-600 text-xs mb-2">Tools Used</p>
        <div className="flex flex-wrap gap-1.5">
          {ctfMeta.tools.map((tool) => (
            <span key={tool} className="badge bg-dark-800 text-dark-400 border border-dark-700">{tool}</span>
          ))}
        </div>
      </div>
    )}
  </div>
);

// ─── Attack Analysis Meta Panel ───────────────────────────────────────────────
const AttackMetaPanel = ({ attackMeta }) => (
  <div className="bg-dark-900 border border-red-800/40 rounded-xl p-5 mb-8">
    <div className="flex items-center gap-2 mb-4">
      <span className="text-xl">⚠️</span>
      <h3 className="font-semibold text-red-400">Attack Details</h3>
    </div>
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
      {attackMeta.attackVector && (
        <div><p className="text-dark-600 text-xs mb-1">Attack Vector</p>
          <p className="text-dark-200">{attackMeta.attackVector}</p></div>
      )}
      {attackMeta.cvssScore !== null && attackMeta.cvssScore !== undefined && (
        <div><p className="text-dark-600 text-xs mb-1">CVSS Score</p>
          <p className={`font-bold ${attackMeta.cvssScore >= 9 ? 'text-red-400' : 
            attackMeta.cvssScore >= 7 ? 'text-orange-400' : 
            attackMeta.cvssScore >= 4 ? 'text-yellow-400' : 'text-green-400'}`}>
            {attackMeta.cvssScore}
          </p></div>
      )}
      {attackMeta.cveId && (
        <div><p className="text-dark-600 text-xs mb-1">CVE ID</p>
          <p className="text-dark-200 font-mono">{attackMeta.cveId}</p></div>
      )}
    </div>
    {attackMeta.mitreTechniques?.length > 0 && (
      <div className="mt-4">
        <p className="text-dark-600 text-xs mb-2">MITRE ATT&CK Techniques</p>
        <div className="flex flex-wrap gap-1.5">
          {attackMeta.mitreTechniques.map((t) => (
            <span key={t} className="badge badge-red font-mono">{t}</span>
          ))}
        </div>
      </div>
    )}
    {attackMeta.mitigation && (
      <div className="mt-4 p-3 bg-green-900/20 border border-green-800/30 rounded-lg">
        <p className="text-dark-600 text-xs mb-1">Mitigation</p>
        <p className="text-dark-300 text-sm">{attackMeta.mitigation}</p>
      </div>
    )}
  </div>
);

// ─── Main component ───────────────────────────────────────────────────────────
const ArticleDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, isAdmin, user } = useAuth();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [liked, setLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);

  useEffect(() => {
    const fetchArticle = async () => {
      try {
        const { data } = await api.get(`/articles/${slug}`);
        setArticle(data.data);
        setLikesCount(data.data.likes?.length || 0);
        if (user) {
          setLiked(data.data.likes?.some((id) => id === user._id || id?._id === user._id));
          // Check bookmark
          const profile = await api.get('/auth/me');
          setIsBookmarked(profile.data.user.bookmarks?.some((b) => b._id === data.data._id || b === data.data._id));
        }
      } catch {
        navigate('/404');
      } finally {
        setLoading(false);
      }
    };
    fetchArticle();
  }, [slug, navigate, user]);

  const handleLike = async () => {
    if (!isAuthenticated) { navigate('/login'); return; }
    try {
      const { data } = await api.post(`/articles/${article._id}/like`);
      setLiked(data.liked);
      setLikesCount(data.likesCount);
    } catch (_) {}
  };

  const handleBookmark = async () => {
    if (!isAuthenticated) { navigate('/login'); return; }
    try {
      const { data } = await api.post(`/articles/${article._id}/bookmark`);
      setIsBookmarked(data.bookmarked);
    } catch (_) {}
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this article?')) return;
    await api.delete(`/articles/${article._id}`);
    navigate('/admin/articles');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <LoadingSpinner size="xl" />
      </div>
    );
  }

  if (!article) return null;

  const typeBadge = getArticleTypeBadge(article.articleType);

  return (
    <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* ── Breadcrumb ──────────────────────────────────────────────── */}
      <nav className="flex items-center gap-2 text-sm text-dark-600 mb-6">
        <Link to="/" className="hover:text-cyber-400">Home</Link>
        <span>/</span>
        <Link to="/blog" className="hover:text-cyber-400">Blog</Link>
        <span>/</span>
        <span className="text-dark-400 truncate max-w-xs">{article.title}</span>
      </nav>

      {/* ── Article Header ───────────────────────────────────────────── */}
      <header className="mb-8">
        {/* Badges */}
        <div className="flex flex-wrap gap-2 mb-4">
          <span className={getCategoryBadgeClass(article.category)}>{article.category}</span>
          {article.articleType !== 'standard' && (
            <span className={`${typeBadge.class} badge`}>{typeBadge.label}</span>
          )}
          {article.status === 'draft' && (
            <span className="badge badge-yellow">Draft</span>
          )}
        </div>

        <h1 className="text-3xl sm:text-4xl font-bold text-white mb-4 leading-tight">
          {article.title}
        </h1>

        {/* Meta row */}
        <div className="flex flex-wrap items-center gap-4 text-sm text-dark-500 mb-4">
          {article.author && (
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-cyber-800 flex items-center justify-center
                              text-xs font-semibold text-cyber-300">
                {article.author.username?.[0]?.toUpperCase()}
              </div>
              <span className="text-dark-300">{article.author.username}</span>
            </div>
          )}
          <span>{formatDateFull(article.publishedAt || article.createdAt)}</span>
          <span className="flex items-center gap-1">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 
                   5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 
                   3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
            {article.readingTime} min read
          </span>
          <span className="flex items-center gap-1">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7
                   -1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
            {article.views} views
          </span>
        </div>

        {/* Action bar */}
        <div className="flex items-center justify-between flex-wrap gap-3 py-3 
                        border-y border-dark-800">
          <div className="flex items-center gap-2">
            {/* Like */}
            <button
              onClick={handleLike}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm 
                          transition-all duration-200 ${
                liked
                  ? 'bg-cyber-900 text-cyber-400 border border-cyber-700'
                  : 'bg-dark-900 text-dark-500 border border-dark-700 hover:border-dark-600'
              }`}
            >
              <svg className="w-4 h-4" fill={liked ? 'currentColor' : 'none'}
                stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 
                     00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
              {likesCount}
            </button>

            {/* Bookmark */}
            <button
              onClick={handleBookmark}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm 
                          transition-all duration-200 ${
                isBookmarked
                  ? 'bg-yellow-900/30 text-yellow-400 border border-yellow-700'
                  : 'bg-dark-900 text-dark-500 border border-dark-700 hover:border-dark-600'
              }`}
              title={isBookmarked ? 'Remove bookmark' : 'Bookmark'}
            >
              <svg className="w-4 h-4" fill={isBookmarked ? 'currentColor' : 'none'}
                stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
              </svg>
            </button>
          </div>

          {/* Admin actions */}
          {(isAdmin || user?._id === article.author?._id) && (
            <div className="flex items-center gap-2">
              <Link
                to={`/admin/articles/${article._id}/edit`}
                className="btn-secondary text-xs py-1.5 px-3"
              >
                Edit
              </Link>
              <button onClick={handleDelete} className="btn-danger text-xs py-1.5 px-3">
                Delete
              </button>
            </div>
          )}
        </div>
      </header>

      {/* ── Structured Meta Panels ───────────────────────────────────── */}
      {article.articleType === 'ctf_writeup' && article.ctfMeta && (
        <CTFMetaPanel ctfMeta={article.ctfMeta} />
      )}
      {article.articleType === 'attack_analysis' && article.attackMeta && (
        <AttackMetaPanel attackMeta={article.attackMeta} />
      )}

      {/* ── Content ──────────────────────────────────────────────────── */}
      <div className="mb-8">
        <MarkdownRenderer content={article.content} />
      </div>

      {/* ── Tags ─────────────────────────────────────────────────────── */}
      {article.tags?.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-8 pt-6 border-t border-dark-800">
          {article.tags.map((tag) => (
            <Link
              key={tag}
              to={`/blog?tags=${tag}`}
              className="badge bg-dark-800 text-dark-400 border border-dark-700 
                         hover:text-cyber-400 hover:border-cyber-800 transition-colors"
            >
              #{tag}
            </Link>
          ))}
        </div>
      )}

      {/* ── Comments ─────────────────────────────────────────────────── */}
      <CommentSection articleId={article._id} />
    </article>
  );
};

export default ArticleDetail;
