import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Edit3, Tag, X } from 'lucide-react';
import api from '../utils/api';
import MarkdownEditor from '../components/MarkdownEditor.jsx';
import Loader from '../components/Loader.jsx';
import toast from 'react-hot-toast';

export default function ArticleEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [content, setContent] = useState('');
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isCTF, setIsCTF] = useState(false);

  const { register, handleSubmit, watch, reset, formState: { errors } } = useForm();
  const watchType = watch('type');

  useEffect(() => {
    Promise.all([
      api.get('/categories'),
      api.get(`/articles/${id}`).catch(() => null),
    ]).then(([catsRes, artRes]) => {
      setCategories(catsRes.data.categories);
      if (artRes) {
        const a = artRes.data.article;
        reset({
          title: a.title,
          type: a.type,
          category: a.category?._id || '',
          difficulty: a.difficulty || '',
          status: a.status,
          excerpt: a.excerpt || '',
          platform: a.metadata?.platform || '',
          points: a.metadata?.points || '',
          solvedAt: a.metadata?.solvedAt ? a.metadata.solvedAt.slice(0, 10) : '',
        });
        setContent(a.content);
        setTags(a.tags || []);
        setIsCTF(a.type === 'ctf-writeup');
      }
    }).catch(() => toast.error('Failed to load article'))
      .finally(() => setLoading(false));
  }, [id]);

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
      const { data: res } = await api.put(`/articles/${id}`, payload);
      toast.success('Article updated!');
      navigate(`/articles/${res.article.slug}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update article');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="flex justify-center items-center min-h-[60vh]"><Loader size="lg" /></div>;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-100 flex items-center gap-3">
          <Edit3 className="w-7 h-7 text-cyan-400" /> Edit Article
        </h1>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="md:col-span-2">
            <label className="cyber-label">Title *</label>
            <input {...register('title', { required: true, maxLength: 200 })} className="cyber-input" />
          </div>
          <div>
            <label className="cyber-label">Type *</label>
            <select {...register('type')} className="cyber-input">
              <option value="article">Article</option>
              <option value="ctf-writeup">CTF Writeup</option>
              <option value="attack-analysis">Attack Analysis</option>
            </select>
          </div>
          <div>
            <label className="cyber-label">Category *</label>
            <select {...register('category', { required: true })} className="cyber-input">
              <option value="">Select category</option>
              {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
          </div>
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
          <div>
            <label className="cyber-label">Status</label>
            <select {...register('status')} className="cyber-input">
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
          </div>
        </div>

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

        <div>
          <label className="cyber-label">Excerpt</label>
          <textarea {...register('excerpt')} rows={2} className="cyber-input resize-none" />
        </div>

        <div>
          <label className="cyber-label">Tags</label>
          <div className="flex gap-2 mb-2">
            <input value={tagInput} onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag(); } }}
              placeholder="Add a tag..." className="cyber-input flex-1" />
            <button type="button" onClick={addTag} className="cyber-btn px-3 py-2">
              <Tag className="w-4 h-4" />
            </button>
          </div>
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {tags.map((t) => (
                <span key={t} className="flex items-center gap-1.5 bg-gray-700 text-gray-300 text-xs px-2.5 py-1 rounded-full">
                  #{t}
                  <button type="button" onClick={() => removeTag(t)} className="text-gray-500 hover:text-red-400"><X className="w-3 h-3" /></button>
                </span>
              ))}
            </div>
          )}
        </div>

        <div>
          <label className="cyber-label">Content * (Markdown)</label>
          <MarkdownEditor value={content} onChange={setContent} />
        </div>

        <div className="flex gap-4 pt-4">
          <button type="submit" disabled={submitting} className="cyber-btn px-8 py-2.5 disabled:opacity-50">
            <Edit3 className="w-4 h-4" />
            {submitting ? 'Saving...' : 'Save Changes'}
          </button>
          <button type="button" onClick={() => navigate(-1)} className="cyber-btn-outline px-6 py-2.5">
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
