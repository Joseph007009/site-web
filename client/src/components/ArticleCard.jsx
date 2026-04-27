import { Link } from 'react-router-dom';
import { Eye, Clock, Tag } from 'lucide-react';
import { formatDate, getTypeLabel, getTypeColor, getDifficultyColor, getDifficultyLabel, formatReadTime, getInitials } from '../utils/helpers';

export default function ArticleCard({ article }) {
  const typeClass = getTypeColor(article.type);
  const diffClass = getDifficultyColor(article.difficulty);

  return (
    <Link to={`/articles/${article.slug}`} className="block group">
      <div className="cyber-card p-5 h-full flex flex-col gap-3 hover:shadow-lg hover:shadow-cyan-500/5 transition-all duration-300">
        {/* Header badges */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${typeClass}`}>
            {getTypeLabel(article.type)}
          </span>
          {article.difficulty && (
            <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${diffClass}`}>
              {getDifficultyLabel(article.difficulty)}
            </span>
          )}
          {article.category && (
            <span
              className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium"
              style={{ backgroundColor: `${article.category.color}20`, color: article.category.color }}
            >
              {article.category.name}
            </span>
          )}
        </div>

        {/* Title */}
        <h3 className="text-gray-100 font-semibold text-base group-hover:text-cyan-400 transition-colors leading-snug line-clamp-2">
          {article.title}
        </h3>

        {/* Excerpt */}
        {article.excerpt && (
          <p className="text-gray-400 text-sm leading-relaxed line-clamp-2 flex-1">
            {article.excerpt}
          </p>
        )}

        {/* Tags */}
        {article.tags && article.tags.length > 0 && (
          <div className="flex items-center gap-1.5 flex-wrap">
            <Tag className="w-3 h-3 text-gray-500" />
            {article.tags.slice(0, 3).map((tag) => (
              <span key={tag} className="text-xs text-gray-500 bg-gray-700/50 px-1.5 py-0.5 rounded">
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between pt-2 border-t border-gray-700/50 mt-auto">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center text-xs font-bold text-cyan-400">
              {getInitials(article.author?.username)}
            </div>
            <span className="text-xs text-gray-400">{article.author?.username}</span>
          </div>
          <div className="flex items-center gap-3 text-xs text-gray-500">
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {formatReadTime(article.readTime)}
            </span>
            <span className="flex items-center gap-1">
              <Eye className="w-3 h-3" />
              {article.views || 0}
            </span>
            <span>{formatDate(article.createdAt)}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
