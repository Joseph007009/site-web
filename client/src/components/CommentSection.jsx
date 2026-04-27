import { useState, useEffect } from 'react';
import { Send, Reply, Trash2, AlertCircle } from 'lucide-react';
import { formatRelativeDate, getInitials } from '../utils/helpers';
import api from '../utils/api';
import useAuth from '../hooks/useAuth';
import toast from 'react-hot-toast';
import Loader from './Loader.jsx';

function CommentItem({ comment, onDelete, onReply, isAdmin }) {
  const { user } = useAuth();
  const canDelete = user && (user._id === comment.author?._id || isAdmin);

  return (
    <div className="flex gap-3">
      <div className="w-8 h-8 flex-shrink-0 rounded-full bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center text-xs font-bold text-cyan-400">
        {getInitials(comment.author?.username)}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-2 mb-1">
          <span className="text-sm font-medium text-gray-200">{comment.author?.username}</span>
          <span className="text-xs text-gray-500">{formatRelativeDate(comment.createdAt)}</span>
        </div>
        <p className="text-sm text-gray-300 leading-relaxed whitespace-pre-wrap">{comment.content}</p>
        <div className="flex gap-3 mt-2">
          {user && (
            <button
              onClick={() => onReply(comment._id, comment.author?.username)}
              className="text-xs text-gray-500 hover:text-cyan-400 flex items-center gap-1 transition-colors"
            >
              <Reply className="w-3 h-3" /> Reply
            </button>
          )}
          {canDelete && (
            <button
              onClick={() => onDelete(comment._id)}
              className="text-xs text-gray-500 hover:text-red-400 flex items-center gap-1 transition-colors"
            >
              <Trash2 className="w-3 h-3" /> Delete
            </button>
          )}
        </div>
        {comment.replies && comment.replies.length > 0 && (
          <div className="mt-3 ml-4 space-y-4 border-l-2 border-gray-700 pl-4">
            {comment.replies.map((reply) => (
              <CommentItem
                key={reply._id}
                comment={reply}
                onDelete={onDelete}
                onReply={onReply}
                isAdmin={isAdmin}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function CommentSection({ articleId }) {
  const { user, isAdmin } = useAuth();
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [content, setContent] = useState('');
  const [replyTo, setReplyTo] = useState(null);

  useEffect(() => {
    loadComments();
  }, [articleId]);

  const loadComments = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/comments/article/${articleId}`);
      setComments(data.comments);
    } catch {
      toast.error('Failed to load comments');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;
    setSubmitting(true);
    try {
      await api.post('/comments', {
        content: content.trim(),
        articleId,
        parentComment: replyTo?.id || null,
      });
      setContent('');
      setReplyTo(null);
      toast.success('Comment posted');
      loadComments();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to post comment');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (commentId) => {
    if (!window.confirm('Delete this comment?')) return;
    try {
      await api.delete(`/comments/${commentId}`);
      toast.success('Comment deleted');
      loadComments();
    } catch {
      toast.error('Failed to delete comment');
    }
  };

  const handleReply = (commentId, username) => {
    setReplyTo({ id: commentId, username });
    document.getElementById('comment-input')?.focus();
  };

  return (
    <div className="mt-8">
      <h3 className="text-lg font-semibold text-gray-100 mb-6 flex items-center gap-2">
        Comments <span className="text-sm text-gray-500 font-normal">({comments.length})</span>
      </h3>

      {user ? (
        <form onSubmit={handleSubmit} className="mb-8">
          {replyTo && (
            <div className="flex items-center gap-2 mb-2 text-xs text-cyan-400 bg-cyan-500/10 border border-cyan-500/20 rounded px-3 py-1.5">
              <Reply className="w-3 h-3" />
              Replying to @{replyTo.username}
              <button type="button" onClick={() => setReplyTo(null)} className="ml-auto text-gray-500 hover:text-gray-300">
                ×
              </button>
            </div>
          )}
          <div className="flex gap-3">
            <div className="w-8 h-8 flex-shrink-0 rounded-full bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center text-xs font-bold text-cyan-400">
              {getInitials(user.username)}
            </div>
            <div className="flex-1">
              <textarea
                id="comment-input"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Share your thoughts..."
                rows={3}
                className="cyber-input resize-none text-sm"
                maxLength={2000}
              />
              <div className="flex items-center justify-between mt-2">
                <span className="text-xs text-gray-500">{content.length}/2000</span>
                <button
                  type="submit"
                  disabled={submitting || !content.trim()}
                  className="cyber-btn text-sm py-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Send className="w-3.5 h-3.5" />
                  {submitting ? 'Posting...' : 'Post Comment'}
                </button>
              </div>
            </div>
          </div>
        </form>
      ) : (
        <div className="flex items-center gap-2 text-sm text-gray-400 bg-gray-800 rounded-lg p-4 mb-6 border border-gray-700">
          <AlertCircle className="w-4 h-4 text-cyan-400 flex-shrink-0" />
          <span>
            <a href="/login" className="text-cyan-400 hover:underline">Sign in</a> to leave a comment.
          </span>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-8">
          <Loader />
        </div>
      ) : comments.length === 0 ? (
        <div className="text-center py-10 text-gray-500">
          <p>No comments yet. Be the first to share your thoughts!</p>
        </div>
      ) : (
        <div className="space-y-6">
          {comments.map((comment) => (
            <CommentItem
              key={comment._id}
              comment={comment}
              onDelete={handleDelete}
              onReply={handleReply}
              isAdmin={isAdmin}
            />
          ))}
        </div>
      )}
    </div>
  );
}
