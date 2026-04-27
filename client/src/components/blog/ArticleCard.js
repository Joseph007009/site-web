import React from 'react';
import { Link } from 'react-router-dom';
import { formatDate, getCategoryBadgeClass, getArticleTypeBadge, truncate } from '../../utils/helpers';

const ArticleCard = ({ article, showAuthor = true }) => {
  const typeBadge = getArticleTypeBadge(article.articleType);

  return (
    <article className="card-cyber flex flex-col h-full group">
      {/* Header */}
      <div className="flex items-start justify-between gap-2 mb-3">
        <div className="flex flex-wrap gap-1.5">
          <span className={getCategoryBadgeClass(article.category)}>
            {article.category}
          </span>
          {article.articleType !== 'standard' && (
            <span className={typeBadge.class + ' badge'}>{typeBadge.label}</span>
          )}
        </div>
        <span className="text-xs text-dark-600 whitespace-nowrap">
          {article.readingTime} min read
        </span>
      </div>

      {/* Title */}
      <Link to={`/blog/${article.slug}`} className="block mb-2">
        <h2 className="text-lg font-semibold text-dark-100 group-hover:text-cyber-400
                       transition-colors duration-200 line-clamp-2">
          {article.title}
        </h2>
      </Link>

      {/* Excerpt */}
      <p className="text-sm text-dark-400 leading-relaxed flex-1 mb-4 line-clamp-3">
        {truncate(article.excerpt, 160)}
      </p>

      {/* Tags */}
      {article.tags?.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-4">
          {article.tags.slice(0, 4).map((tag) => (
            <Link
              key={tag}
              to={`/blog?tags=${tag}`}
              className="text-xs px-2 py-0.5 rounded bg-dark-800 text-dark-500 
                         hover:text-cyber-400 hover:bg-dark-700 transition-colors duration-200"
            >
              #{tag}
            </Link>
          ))}
          {article.tags.length > 4 && (
            <span className="text-xs px-2 py-0.5 text-dark-600">
              +{article.tags.length - 4}
            </span>
          )}
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between text-xs text-dark-600 
                      pt-3 border-t border-dark-800">
        <div className="flex items-center gap-3">
          {showAuthor && article.author && (
            <div className="flex items-center gap-1.5">
              <div className="w-5 h-5 rounded-full bg-cyber-800 flex items-center justify-center text-xs">
                {article.author.username?.[0]?.toUpperCase()}
              </div>
              <span className="text-dark-500">{article.author.username}</span>
            </div>
          )}
          <span>{formatDate(article.publishedAt || article.createdAt)}</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7
                   -1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
            {article.views || 0}
          </span>
          <span className="flex items-center gap-1">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 
                   01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 
                   9-8s9 3.582 9 8z" />
            </svg>
            {article.commentCount || 0}
          </span>
        </div>
      </div>
    </article>
  );
};

export default ArticleCard;
