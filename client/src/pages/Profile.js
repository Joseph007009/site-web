import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { formatDate } from '../utils/helpers';

const Profile = () => {
  const { user, updateUser, logout } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('bookmarks');
  const [bookmarks, setBookmarks] = useState([]);
  const [loadingBookmarks, setLoadingBookmarks] = useState(true);
  const [profileForm, setProfileForm] = useState({ bio: user?.bio || '', avatar: user?.avatar || '' });
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });

  useEffect(() => {
    const loadBookmarks = async () => {
      try {
        const { data } = await api.get('/auth/me');
        setBookmarks(data.user.bookmarks || []);
      } catch (_) {}
      finally { setLoadingBookmarks(false); }
    };
    loadBookmarks();
  }, []);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.put('/auth/profile', profileForm);
      updateUser(data.user);
      setMsg({ type: 'success', text: 'Profile updated!' });
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Failed to update' });
    } finally {
      setSaving(false);
      setTimeout(() => setMsg({ type: '', text: '' }), 3000);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      setMsg({ type: 'error', text: 'Passwords do not match' });
      return;
    }
    setSaving(true);
    try {
      await api.put('/auth/change-password', {
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      });
      setMsg({ type: 'success', text: 'Password changed successfully' });
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Failed to change password' });
    } finally {
      setSaving(false);
      setTimeout(() => setMsg({ type: '', text: '' }), 3000);
    }
  };

  const handleRemoveBookmark = async (articleId) => {
    await api.post(`/articles/${articleId}/bookmark`);
    setBookmarks((prev) => prev.filter((b) => (b._id || b) !== articleId));
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <div className="w-16 h-16 rounded-full bg-cyber-800 flex items-center justify-center 
                        text-2xl font-bold text-cyber-300">
          {user?.username?.[0]?.toUpperCase()}
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">{user?.username}</h1>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-dark-500 text-sm">{user?.email}</span>
            <span className={`badge text-xs ${user?.role === 'admin' ? 'badge-cyber' : 'badge-blue'}`}>
              {user?.role}
            </span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-dark-800 mb-6">
        {['bookmarks', 'settings', 'security'].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm font-medium capitalize border-b-2 transition-colors duration-200 ${
              tab === t
                ? 'border-cyber-500 text-cyber-400'
                : 'border-transparent text-dark-500 hover:text-dark-300'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Alert */}
      {msg.text && (
        <div className={`mb-4 p-3 rounded-lg text-sm ${
          msg.type === 'success'
            ? 'bg-green-900/30 border border-green-800/50 text-green-400'
            : 'bg-red-900/30 border border-red-800/50 text-red-400'
        }`}>
          {msg.text}
        </div>
      )}

      {/* ── Bookmarks tab ────────────────────────────────────────────── */}
      {tab === 'bookmarks' && (
        <div>
          <h2 className="text-lg font-semibold text-dark-200 mb-4">
            Bookmarked Articles ({bookmarks.length})
          </h2>
          {loadingBookmarks ? (
            <div className="flex justify-center py-8">
              <LoadingSpinner />
            </div>
          ) : bookmarks.length === 0 ? (
            <div className="text-center py-12 text-dark-600">
              <p>No bookmarks yet.</p>
              <Link to="/blog" className="text-cyber-400 hover:underline mt-2 block text-sm">
                Browse articles →
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {bookmarks.map((article) => (
                <div
                  key={article._id || article}
                  className="flex items-center justify-between p-4 bg-dark-900 border border-dark-700 
                             rounded-xl hover:border-dark-600 transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <Link
                      to={`/blog/${article.slug}`}
                      className="text-dark-200 hover:text-cyber-400 font-medium transition-colors line-clamp-1"
                    >
                      {article.title || 'Deleted article'}
                    </Link>
                    {article.category && (
                      <span className="text-xs text-dark-600 mt-0.5 block">
                        {article.category} · {formatDate(article.publishedAt || article.createdAt)}
                      </span>
                    )}
                  </div>
                  <button
                    onClick={() => handleRemoveBookmark(article._id || article)}
                    className="ml-4 text-dark-700 hover:text-red-400 transition-colors flex-shrink-0"
                    title="Remove bookmark"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 
                           4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── Settings tab ─────────────────────────────────────────────── */}
      {tab === 'settings' && (
        <form onSubmit={handleProfileSave} className="max-w-lg space-y-4">
          <h2 className="text-lg font-semibold text-dark-200 mb-4">Profile Settings</h2>
          <div>
            <label className="label">Username</label>
            <input type="text" value={user?.username} disabled className="input opacity-50 cursor-not-allowed" />
          </div>
          <div>
            <label className="label">Email</label>
            <input type="email" value={user?.email} disabled className="input opacity-50 cursor-not-allowed" />
          </div>
          <div>
            <label className="label">Bio</label>
            <textarea
              value={profileForm.bio}
              onChange={(e) => setProfileForm((p) => ({ ...p, bio: e.target.value }))}
              className="input resize-none"
              rows={3}
              maxLength={500}
              placeholder="Tell something about yourself..."
            />
          </div>
          <div>
            <label className="label">Avatar URL</label>
            <input
              type="url"
              value={profileForm.avatar}
              onChange={(e) => setProfileForm((p) => ({ ...p, avatar: e.target.value }))}
              className="input"
              placeholder="https://example.com/avatar.jpg"
            />
          </div>
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </form>
      )}

      {/* ── Security tab ─────────────────────────────────────────────── */}
      {tab === 'security' && (
        <div className="max-w-lg space-y-6">
          <h2 className="text-lg font-semibold text-dark-200 mb-4">Security Settings</h2>
          <form onSubmit={handlePasswordChange} className="space-y-4">
            <div>
              <label className="label">Current Password</label>
              <input
                type="password"
                value={pwForm.currentPassword}
                onChange={(e) => setPwForm((p) => ({ ...p, currentPassword: e.target.value }))}
                className="input"
                placeholder="••••••••"
              />
            </div>
            <div>
              <label className="label">New Password</label>
              <input
                type="password"
                value={pwForm.newPassword}
                onChange={(e) => setPwForm((p) => ({ ...p, newPassword: e.target.value }))}
                className="input"
                placeholder="••••••••"
              />
            </div>
            <div>
              <label className="label">Confirm New Password</label>
              <input
                type="password"
                value={pwForm.confirmPassword}
                onChange={(e) => setPwForm((p) => ({ ...p, confirmPassword: e.target.value }))}
                className="input"
                placeholder="••••••••"
              />
            </div>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Changing...' : 'Change Password'}
            </button>
          </form>

          <div className="pt-6 border-t border-dark-800">
            <h3 className="text-dark-300 font-medium mb-3">Danger Zone</h3>
            <button
              onClick={() => { if (window.confirm('Are you sure you want to logout?')) logout(); navigate('/'); }}
              className="btn-danger text-sm"
            >
              Sign Out
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;
