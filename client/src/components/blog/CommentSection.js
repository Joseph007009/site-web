import React, { useState, useEffect, useCallback } from 'react';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import { timeAgo } from '../../utils/helpers';
import LoadingSpinner from '../common/LoadingSpinner';

// ─── Single Comment ───────────────────────────────────────────────────────────
const CommentItem = ({ comment, onDelete, onReply, currentUser }) => {
  const [showReply, setShowReply] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isOwner = currentUser && currentUser._id === comment.author?._id;

  const handleReplySubmit = async (e) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    setSubmitting(true);
    try {
      await onReply(replyText, comment._id);
      setReplyText('');
      setShowReply(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="group">
      <div className="flex gap-3">
        {/* Avatar */}
        <div className="w-8 h-8 rounded-full bg-cyber-800 flex-shrink-0 flex items-center justify-center 
                        text-sm font-semibold text-cyber-300">
          {comment.author?.username?.[0]?.toUpperCase() || '?'}
        </div>

        <div className="flex-1 min-w-0">
          {/* Header */}
          <div className="flex items-center gap-2 mb-1">
            <span className="text-sm font-medium text-dark-200">
              {comment.author?.username || 'Unknown'}
            </span>
            {comment.author?.role === 'admin' && (
              <span className="badge-cyber text-xs">Admin</span>
            )}
            <span className="text-xs text-dark-600">{timeAgo(comment.createdAt)}</span>
            {comment.isEdited && (
              <span className="text-xs text-dark-700 italic">(edited)</span>
            )}
          </div>

          {/* Content */}
          <p className="text-sm text-dark-300 leading-relaxed whitespace-pre-wrap break-words">
            {comment.content}
          </p>

          {/* Actions */}
          <div className="flex items-center gap-3 mt-2">
            {currentUser && (
              <button
                onClick={() => setShowReply(!showReply)}
                className="text-xs text-dark-600 hover:text-cyber-400 transition-colors"
              >
                Reply
              </button>
            )}
            {isOwner && (
              <button
                onClick={() => onDelete(comment._id)}
                className="text-xs text-dark-700 hover:text-red-400 transition-colors opacity-0 
                           group-hover:opacity-100"
              >
                Delete
              </button>
            )}
          </div>

          {/* Reply form */}
          {showReply && (
            <form onSubmit={handleReplySubmit} className="mt-3">
              <textarea
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Write a reply..."
                rows={2}
                className="input text-sm resize-none"
                maxLength={2000}
              />
              <div className="flex gap-2 mt-2">
                <button type="submit" disabled={submitting || !replyText.trim()}
                  className="btn-primary text-xs py-1 px-3">
                  {submitting ? 'Posting...' : 'Reply'}
                </button>
                <button type="button" onClick={() => setShowReply(false)}
                  className="btn-ghost text-xs py-1 px-3">
                  Cancel
                </button>
              </div>
            </form>
          )}

          {/* Replies */}
          {comment.replies?.length > 0 && (
            <div className="mt-4 pl-4 border-l-2 border-dark-800 space-y-4">
              {comment.replies.map((reply) => (
                <CommentItem
                  key={reply._id}
                  comment={reply}
                  onDelete={onDelete}
                  onReply={onReply}
                  currentUser={currentUser}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ─── Comment Section ──────────────────────────────────────────────────────────
const CommentSection = ({ articleId }) => {
  const { isAuthenticated, user } = useAuth();
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const fetchComments = useCallback(async () => {
    try {
      const { data } = await api.get(`/comments?articleId=${articleId}`);
      setComments(data.data.comments);
    } catch (err) {
      setError('Failed to load comments');
    } finally {
      setLoading(false);
    }
  }, [articleId]);

  useEffect(() => {
    fetchComments();
  }, [fetchComments]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    setSubmitting(true);
    setError(null);
    try {
      const { data } = await api.post('/comments', {
        content: newComment.trim(),
        articleId,
      });
      setComments((prev) => [data.data, ...prev]);
      setNewComment('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to post comment');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReply = async (content, parentCommentId) => {
    const { data } = await api.post('/comments', {
      content: content.trim(),
      articleId,
      parentCommentId,
    });
    // Add reply to parent comment
    setComments((prev) =>
      prev.map((c) =>
        c._id === parentCommentId
          ? { ...c, replies: [...(c.replies || []), data.data] }
          : c
      )
    );
  };

  const handleDelete = async (commentId) => {
    if (!window.confirm('Delete this comment?')) return;
    try {
      await api.delete(`/comments/${commentId}`);
      setComments((prev) => prev.filter((c) => c._id !== commentId));
    } catch {
      setError('Failed to delete comment');
    }
  };

  return (
    <section className="mt-12 pt-8 border-t border-dark-800">
      <h3 className="text-xl font-semibold text-dark-100 mb-6">
        Comments ({comments.length})
      </h3>

      {/* Comment Form */}
      {isAuthenticated ? (
        <form onSubmit={handleSubmit} className="mb-8">
          <textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Share your thoughts..."
            rows={3}
            className="input resize-none mb-3"
            maxLength={2000}
          />
          {error && <p className="text-red-400 text-sm mb-2">{error}</p>}
          <button
            type="submit"
            disabled={submitting || !newComment.trim()}
            className="btn-primary"
          >
            {submitting ? 'Posting...' : 'Post Comment'}
          </button>
        </form>
      ) : (
        <div className="mb-8 p-4 bg-dark-900 border border-dark-700 rounded-xl text-center">
          <p className="text-dark-400 text-sm">
            <a href="/login" className="text-cyber-400 hover:underline">Log in</a> to join the discussion
          </p>
        </div>
      )}

      {/* Comments List */}
      {loading ? (
        <div className="flex justify-center py-8">
          <LoadingSpinner />
        </div>
      ) : comments.length === 0 ? (
        <p className="text-center text-dark-600 py-8">
          No comments yet. Be the first to comment!
        </p>
      ) : (
        <div className="space-y-6">
          {comments.map((comment) => (
            <CommentItem
              key={comment._id}
              comment={comment}
              onDelete={handleDelete}
              onReply={handleReply}
              currentUser={user}
            />
          ))}
        </div>
      )}
    </section>
  );
};

export default CommentSection;
