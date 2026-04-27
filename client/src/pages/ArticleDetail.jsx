import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import { ArrowLeft, Eye, Clock, Bookmark, BookmarkCheck, Share2, Flag, Trophy, Calendar } from 'lucide-react';
import api from '../utils/api';
import useAuth from '../hooks/useAuth';
import Loader from '../components/Loader.jsx';
import CommentSection from '../components/CommentSection.jsx';
import CodeBlock from '../components/CodeBlock.jsx';
import ArticleCard from '../components/ArticleCard.jsx';
import { formatDate, formatReadTime, getTypeLabel, getTypeColor, getDifficultyColor, getDifficultyLabel, getInitials } from '../utils/helpers';
import toast from 'react-hot-toast';

export default function ArticleDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [article, setArticle] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bookmarked, setBookmarked] = useState(false);
  const [bookmarking, setBookmarking] = useState(false);

  useEffect(() => {
    setLoading(true);
    api.get(`/articles/${slug}`)
      .then(({ data }) => {
        setArticle(data.article);
        setRelated(data.related || []);
        if (user) setBookmarked(user.bookmarks?.some((b) => b === data.article._id || b._id === data.article._id));
      })
      .catch(() => navigate('/404'))
      .finally(() => setLoading(false));
  }, [slug, user]);

  const handleBookmark = async () => {
    if (!user) { toast.error('Sign in to bookmark articles'); return; }
    setBookmarking(true);
    try {
      const { data } = await api.post(`/users/${user._id}/bookmark/${article._id}`);
      setBookmarked(data.action === 'added');
      toast.success(data.action === 'added' ? 'Bookmarked!' : 'Bookmark removed');
    } catch { toast.error('Failed to update bookmark'); }
    finally { setBookmarking(false); }
  };

  const handleShare = () => {
    navigator.share
      ? navigator.share({ title: article.title, url: window.location.href }).catch(() => {})
      : navigator.clipboard.writeText(window.location.href).then(() => toast.success('Link copied!'));
  };

  if (loading) return <div className="flex justify-center items-center min-h-[60vh]"><Loader size="lg" /></div>;
  if (!article) return null;

  const typeClass = getTypeColor(article.type);
  const diffClass = getDifficultyColor(article.difficulty);
  const isCTF = article.type === 'ctf-writeup';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex gap-10">
        {/* Main content */}
        <article className="flex-1 min-w-0">
          {/* Back */}
          <button onClick={() => navigate(-1)} className="flex items-center gap-1.5 text-gray-400 hover:text-gray-200 text-sm mb-6 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back
          </button>

          {/* Badges */}
          <div className="flex flex-wrap gap-2 mb-4">
            <span className={`inline-flex items-center px-2.5 py-1 rounded text-xs font-medium border ${typeClass}`}>
              {getTypeLabel(article.type)}
            </span>
            {article.difficulty && (
              <span className={`inline-flex items-center px-2.5 py-1 rounded text-xs font-medium ${diffClass}`}>
                {getDifficultyLabel(article.difficulty)}
              </span>
            )}
            {article.category && (
              <span className="inline-flex items-center px-2.5 py-1 rounded text-xs font-medium"
                style={{ backgroundColor: `${article.category.color}20`, color: article.category.color }}>
                {article.category.name}
              </span>
            )}
          </div>

          {/* Title */}
          <h1 className="text-3xl md:text-4xl font-extrabold text-gray-100 leading-tight mb-4">{article.title}</h1>

          {/* Meta */}
          <div className="flex flex-wrap items-center gap-4 text-sm text-gray-400 mb-6 pb-6 border-b border-gray-800">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center text-xs font-bold text-cyan-400">
                {getInitials(article.author?.username)}
              </div>
              <span>{article.author?.username}</span>
            </div>
            <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />{formatDate(article.createdAt)}</span>
            <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{formatReadTime(article.readTime)}</span>
            <span className="flex items-center gap-1"><Eye className="w-3.5 h-3.5" />{article.views} views</span>
            <div className="flex items-center gap-2 ml-auto">
              <button onClick={handleBookmark} disabled={bookmarking}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all ${bookmarked ? 'bg-cyan-500/20 border-cyan-500 text-cyan-400' : 'border-gray-700 text-gray-400 hover:border-gray-600'}`}>
                {bookmarked ? <BookmarkCheck className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
                {bookmarked ? 'Bookmarked' : 'Bookmark'}
              </button>
              <button onClick={handleShare} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-700 text-gray-400 hover:border-gray-600 text-xs font-medium transition-all">
                <Share2 className="w-3.5 h-3.5" /> Share
              </button>
            </div>
          </div>

          {/* CTF metadata */}
          {isCTF && article.metadata && (
            <div className="bg-gray-800 border border-gray-700 rounded-xl p-5 mb-8 grid grid-cols-2 md:grid-cols-4 gap-4">
              {article.metadata.platform && (
                <div className="flex items-center gap-2">
                  <Flag className="w-4 h-4 text-cyan-400" />
                  <div><p className="text-xs text-gray-500">Platform</p><p className="text-sm font-medium text-gray-200">{article.metadata.platform}</p></div>
                </div>
              )}
              {article.metadata.points > 0 && (
                <div className="flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-yellow-400" />
                  <div><p className="text-xs text-gray-500">Points</p><p className="text-sm font-medium text-gray-200">{article.metadata.points} pts</p></div>
                </div>
              )}
              {article.difficulty && (
                <div>
                  <p className="text-xs text-gray-500">Difficulty</p>
                  <p className={`text-sm font-medium ${diffClass}`}>{getDifficultyLabel(article.difficulty)}</p>
                </div>
              )}
              {article.metadata.solvedAt && (
                <div>
                  <p className="text-xs text-gray-500">Solved At</p>
                  <p className="text-sm font-medium text-gray-200">{formatDate(article.metadata.solvedAt)}</p>
                </div>
              )}
            </div>
          )}

          {/* Markdown content */}
          <div className="prose prose-invert prose-sm md:prose-base max-w-none">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              rehypePlugins={[rehypeRaw]}
              components={{
                code({ node, inline, className, children, ...props }) {
                  const match = /language-(\w+)/.exec(className || '');
                  return !inline && match ? (
                    <CodeBlock language={match[1]} code={String(children).replace(/\n$/, '')} />
                  ) : (
                    <code className="bg-gray-800 px-1.5 py-0.5 rounded text-cyan-300 text-sm font-mono" {...props}>
                      {children}
                    </code>
                  );
                },
              }}
            >
              {article.content}
            </ReactMarkdown>
          </div>

          {/* Tags */}
          {article.tags?.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-8 pt-6 border-t border-gray-800">
              {article.tags.map((tag) => (
                <Link key={tag} to={`/articles?search=${tag}`}
                  className="text-xs text-gray-500 bg-gray-800 hover:text-cyan-400 hover:border-cyan-500/30 border border-gray-700 px-3 py-1 rounded-full transition-colors">
                  #{tag}
                </Link>
              ))}
            </div>
          )}

          {/* Comments */}
          <div className="mt-12 pt-8 border-t border-gray-800">
            <CommentSection articleId={article._id} />
          </div>
        </article>

        {/* Sidebar */}
        <aside className="hidden lg:block w-72 flex-shrink-0 space-y-6">
          {/* Author */}
          <div className="cyber-card p-5">
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Author</h3>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center text-sm font-bold text-cyan-400">
                {getInitials(article.author?.username)}
              </div>
              <div>
                <p className="font-medium text-gray-200">{article.author?.username}</p>
                {article.author?.bio && <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{article.author.bio}</p>}
              </div>
            </div>
          </div>

          {/* Related */}
          {related.length > 0 && (
            <div className="cyber-card p-5">
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Related</h3>
              <div className="space-y-3">
                {related.map((r) => (
                  <Link key={r._id} to={`/articles/${r.slug}`} className="block group">
                    <p className="text-sm text-gray-300 group-hover:text-cyan-400 transition-colors line-clamp-2">{r.title}</p>
                    <p className="text-xs text-gray-500 mt-1">{formatDate(r.createdAt)}</p>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
