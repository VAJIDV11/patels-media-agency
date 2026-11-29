import { useEffect, useState } from 'react';
import { BookOpen, Check, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';

const categories = ['Industry Tips', 'Behind the Scenes', 'Social Media Trends', 'Client Spotlights'];

export default function BlogManagerPanel({ isAdmin }) {
  const [blogs, setBlogs] = useState([]);
  const [form, setForm] = useState({
    title: '',
    category: 'Industry Tips',
    excerpt: '',
    coverImage: '',
    content: '',
    status: isAdmin ? 'Published' : 'Draft',
  });
  const [submitting, setSubmitting] = useState(false);

  const loadBlogs = async () => {
    try {
      const { data } = await api.get('/blogs?limit=50');
      setBlogs(data.blogs || []);
    } catch {
      toast.error('Could not load blog posts');
    }
  };

  useEffect(() => {
    loadBlogs();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data } = await api.post('/blogs', form);
      toast.success(data.message);
      setForm({
        title: '',
        category: 'Industry Tips',
        excerpt: '',
        coverImage: '',
        content: '',
        status: isAdmin ? 'Published' : 'Draft',
      });
      loadBlogs();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save blog');
    } finally {
      setSubmitting(false);
    }
  };

  const handlePublish = async (blog) => {
    try {
      const nextStatus = blog.status === 'Published' ? 'Draft' : 'Published';
      await api.put(`/blogs/${blog._id}`, { status: nextStatus });
      toast.success(`Post marked as ${nextStatus}`);
      loadBlogs();
    } catch {
      toast.error('Failed to update status');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/blogs/${id}`);
      toast.success('Post deleted');
      loadBlogs();
    } catch {
      toast.error('Delete failed');
    }
  };

  return (
    <div className="space-y-8">
      <form onSubmit={handleCreate} className="bg-brand-card border border-brand-border rounded-2xl p-6 space-y-4">
        <h2 className="text-lg font-bold flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-brand-gold" />
          Write Blog Article
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            required
            placeholder="Article Title *"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="bg-brand-dark border border-brand-border rounded-lg px-3.5 py-2 text-sm text-white"
          />
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="bg-brand-dark border border-brand-border rounded-lg px-3.5 py-2 text-sm text-white"
          >
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            placeholder="Short Excerpt"
            value={form.excerpt}
            onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
            className="bg-brand-dark border border-brand-border rounded-lg px-3.5 py-2 text-sm text-white"
          />
          <input
            type="url"
            placeholder="Cover Image URL (optional)"
            value={form.coverImage}
            onChange={(e) => setForm({ ...form, coverImage: e.target.value })}
            className="bg-brand-dark border border-brand-border rounded-lg px-3.5 py-2 text-sm text-white"
          />
        </div>
        <textarea
          rows={5}
          required
          placeholder="Article content..."
          value={form.content}
          onChange={(e) => setForm({ ...form, content: e.target.value })}
          className="w-full bg-brand-dark border border-brand-border rounded-lg px-3.5 py-2 text-sm text-white"
        />
        <button
          type="submit"
          disabled={submitting}
          className="px-5 py-2.5 rounded-xl bg-brand-gold hover:bg-brand-goldHover text-brand-dark font-bold text-sm"
        >
          {submitting ? 'Saving...' : isAdmin ? 'Publish Article' : 'Submit Draft'}
        </button>
      </form>

      <div className="bg-brand-card border border-brand-border rounded-2xl p-6">
        <h3 className="text-lg font-bold mb-4">Articles ({blogs.length})</h3>
        <div className="space-y-3">
          {blogs.map((b) => (
            <div
              key={b._id}
              className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-brand-dark border border-brand-border"
            >
              <div>
                <p className="font-semibold text-white">{b.title}</p>
                <p className="text-xs text-gray-400">
                  {b.category} • <span className="text-brand-gold">{b.status}</span>
                </p>
              </div>
              {isAdmin && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handlePublish(b)}
                    className="px-3 py-1.5 rounded-lg border border-brand-border text-xs text-gray-300 hover:border-brand-gold inline-flex items-center gap-1"
                  >
                    <Check className="w-3.5 h-3.5 text-brand-gold" />
                    {b.status === 'Published' ? 'Unpublish' : 'Publish'}
                  </button>
                  <button
                    onClick={() => handleDelete(b._id)}
                    className="p-1.5 rounded-lg border border-brand-border text-gray-400 hover:text-red-400"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
