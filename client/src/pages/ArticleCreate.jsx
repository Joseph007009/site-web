import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { PlusCircle, Tag, X } from 'lucide-react';
import api from '../utils/api';
import MarkdownEditor from '../components/MarkdownEditor.jsx';
import toast from 'react-hot-toast';

export default function ArticleCreate() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [content, setContent] = useState('');
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [isCTF, setIsCTF] = useState(false);

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm({
    defaultValues: { type: 'article', status: 'draft', difficulty: '' },
  });

  const watchType = watch('type');

  useEffect(() => {
    api.get('/categories').then(({ data }) => setCategories(data.categories)).catch(() => {});
  }, []);

  useEffect(() => {
    setIsCTF(watchType === 'ctf-writeup');
  }, [watchType]);

  const addTag = () => {
    const t = tagInput.trim().toLowerCase();
    if (t && !tags.includes(t) && tags.length < 10) {
      setTags([...tags, t]);
      setTagInput('');
    }
  };

  const removeTag = (t) => setTags(tags.filter((x) => x !== t));

  const onSubmit = async (data) => {
    if (!content.trim()) { toast.error('Content is required'); return; }
    if (!data.category) { toast.error('Please select a category'); return; }
    setSubmitting(true);
    try {
      const payload = {
        ...data,
        content,
        tags,
        difficulty: data.difficulty || null,
        metadata: isCTF ? {
          platform: data.platform || '',
          points: parseInt(data.points) || 0,
          solvedAt: data.solvedAt || null,
        } : undefined,
      };
      const { data: res } = await api.post('/articles', payload);
      toast.success('Article created!');
      navigate(`/articles/${res.article.slug}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create article');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-100 flex items-center gap-3">
          <PlusCircle className="w-7 h-7 text-cyan-400" /> Create Article
        </h1>
        <p className="text-gray-400 mt-1">Write and publish cybersecurity content.</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Title */}
          <div className="md:col-span-2">
            <label className="cyber-label">Title *</label>
            <input {...register('title', { required: 'Title is required', maxLength: { value: 200, message: 'Max 200 chars' } })}
              placeholder="Article title..." className="cyber-input" />
            {errors.title && <p className="mt-1 text-xs text-red-400">{errors.title.message}</p>}
          </div>

          {/* Type */}
          <div>
            <label className="cyber-label">Type *</label>
            <select {...register('type')} className="cyber-input">
              <option value="article">Article</option>
              <option value="ctf-writeup">CTF Writeup</option>
              <option value="attack-analysis">Attack Analysis</option>
            </select>
          </div>

          {/* Category */}
          <div>
            <label className="cyber-label">Category *</label>
            <select {...register('category', { required: true })} className="cyber-input">
              <option value="">Select category</option>
              {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
          </div>

          {/* Difficulty */}
          <div>
            <label className="cyber-label">Difficulty</label>
            <select {...register('difficulty')} className="cyber-input">
              <option value="">None</option>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
              <option value="insane">Insane</option>
            </select>
          </div>

          {/* Status */}
          <div>
            <label className="cyber-label">Status</label>
            <select {...register('status')} className="cyber-input">
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
          </div>
        </div>

        {/* CTF metadata */}
        {isCTF && (
          <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-5">
            <h3 className="text-sm font-semibold text-cyan-400 mb-4">CTF Metadata</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="cyber-label">Platform</label>
                <input {...register('platform')} placeholder="e.g. HackTheBox" className="cyber-input" />
              </div>
              <div>
                <label className="cyber-label">Points</label>
                <input {...register('points')} type="number" placeholder="0" min="0" className="cyber-input" />
              </div>
              <div>
                <label className="cyber-label">Solved At</label>
                <input {...register('solvedAt')} type="date" className="cyber-input" />
              </div>
            </div>
          </div>
        )}

        {/* Excerpt */}
        <div>
          <label className="cyber-label">Excerpt</label>
          <textarea {...register('excerpt', { maxLength: { value: 500, message: 'Max 500 chars' } })}
            placeholder="Short description of the article..." rows={2} className="cyber-input resize-none" />
          {errors.excerpt && <p className="mt-1 text-xs text-red-400">{errors.excerpt.message}</p>}
        </div>

        {/* Tags */}
        <div>
          <label className="cyber-label">Tags</label>
          <div className="flex gap-2 mb-2">
            <input value={tagInput} onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag(); } }}
              placeholder="Add a tag and press Enter..." className="cyber-input flex-1" />
            <button type="button" onClick={addTag} className="cyber-btn px-3 py-2">
              <Tag className="w-4 h-4" />
            </button>
          </div>
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {tags.map((t) => (
                <span key={t} className="flex items-center gap-1.5 bg-gray-700 text-gray-300 text-xs px-2.5 py-1 rounded-full">
                  #{t}
                  <button type="button" onClick={() => removeTag(t)} className="text-gray-500 hover:text-red-400 transition-colors">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Content */}
        <div>
          <label className="cyber-label">Content * (Markdown)</label>
          <MarkdownEditor value={content} onChange={setContent} />
        </div>

        {/* Submit */}
        <div className="flex gap-4 pt-4">
          <button type="submit" disabled={submitting} className="cyber-btn px-8 py-2.5 disabled:opacity-50 disabled:cursor-not-allowed">
            <PlusCircle className="w-4 h-4" />
            {submitting ? 'Creating...' : 'Create Article'}
          </button>
          <button type="button" onClick={() => navigate('/admin/articles')} className="cyber-btn-outline px-6 py-2.5">
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
