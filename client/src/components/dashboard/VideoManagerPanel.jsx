import { useEffect, useState } from 'react';
import { Check, Film, Star, Trash2, Upload } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';

const categories = [
  'Store Promotion',
  'Instagram Reels',
  'Food & Cafe',
  'Fashion & Lifestyle',
  'Brand Sponsorship',
  'Events',
  'Other',
];

export default function VideoManagerPanel({ isAdmin }) {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [file, setFile] = useState(null);
  const [thumbFile, setThumbFile] = useState(null);
  const [form, setForm] = useState({
    title: '',
    category: 'Store Promotion',
    brandName: '',
    platform: 'Instagram',
    videoUrl: '',
    thumbnailUrl: '',
    description: '',
    isFeatured: false,
  });

  const loadVideos = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/videos?includeUnapproved=true&limit=50');
      setVideos(data.videos || []);
    } catch {
      toast.error('Could not load videos');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadVideos();
  }, []);

  const handleUpload = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (file) fd.append('video', file);
      if (thumbFile) fd.append('thumbnail', thumbFile);

      const { data } = await api.post('/videos', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success(data.message);
      setForm({
        title: '',
        category: 'Store Promotion',
        brandName: '',
        platform: 'Instagram',
        videoUrl: '',
        thumbnailUrl: '',
        description: '',
        isFeatured: false,
      });
      setFile(null);
      setThumbFile(null);
      loadVideos();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleField = async (video, field) => {
    try {
      await api.put(`/videos/${video._id}`, { [field]: !video[field] });
      toast.success('Updated');
      loadVideos();
    } catch {
      toast.error('Update failed');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/videos/${id}`);
      toast.success('Video deleted');
      loadVideos();
    } catch {
      toast.error('Delete failed');
    }
  };

  return (
    <div className="space-y-8">
      <form onSubmit={handleUpload} className="bg-brand-card border border-brand-border rounded-2xl p-6 space-y-4">
        <h2 className="text-lg font-bold flex items-center gap-2">
          <Upload className="w-5 h-5 text-brand-gold" />
          Add Promotional Video
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            type="text"
            required
            placeholder="Video Title *"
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
          <input
            type="text"
            placeholder="Brand / Store Name"
            value={form.brandName}
            onChange={(e) => setForm({ ...form, brandName: e.target.value })}
            className="bg-brand-dark border border-brand-border rounded-lg px-3.5 py-2 text-sm text-white"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="url"
            placeholder="Instagram / YouTube / Direct Video URL (or upload file below)"
            value={form.videoUrl}
            onChange={(e) => setForm({ ...form, videoUrl: e.target.value })}
            className="bg-brand-dark border border-brand-border rounded-lg px-3.5 py-2 text-sm text-white"
          />
          <input
            type="url"
            placeholder="Thumbnail Image URL (optional)"
            value={form.thumbnailUrl}
            onChange={(e) => setForm({ ...form, thumbnailUrl: e.target.value })}
            className="bg-brand-dark border border-brand-border rounded-lg px-3.5 py-2 text-sm text-white"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <div>
            <label className="block text-xs text-gray-400 mb-1">Upload Video File (optional if URL provided)</label>
            <input
              type="file"
              accept="video/*"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="text-xs text-gray-400 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-brand-dark file:text-brand-gold file:font-semibold"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1">Upload Thumbnail Image (optional if URL provided)</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setThumbFile(e.target.files?.[0] || null)}
              className="text-xs text-gray-400 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-brand-dark file:text-brand-gold file:font-semibold"
            />
          </div>
        </div>

        {isAdmin && (
          <label className="inline-flex items-center gap-2 text-sm text-gray-300">
            <input
              type="checkbox"
              checked={form.isFeatured}
              onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
              className="accent-brand-gold"
            />
            Feature on Home Page
          </label>
        )}

        <textarea
          rows={2}
          placeholder="Short description..."
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="w-full bg-brand-dark border border-brand-border rounded-lg px-3.5 py-2 text-sm text-white"
        />

        <button
          type="submit"
          disabled={submitting}
          className="px-5 py-2.5 rounded-xl bg-brand-gold hover:bg-brand-goldHover text-brand-dark font-bold text-sm disabled:opacity-50"
        >
          {submitting ? 'Uploading...' : 'Publish Video'}
        </button>
      </form>

      <div className="bg-brand-card border border-brand-border rounded-2xl p-6">
        <h3 className="text-lg font-bold mb-4">Portfolio Library ({videos.length})</h3>
        {loading ? (
          <p className="text-sm text-gray-400">Loading...</p>
        ) : videos.length === 0 ? (
          <p className="text-sm text-gray-400 flex items-center gap-2">
            <Film className="w-4 h-4 text-brand-gold" /> No videos uploaded yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs text-gray-400 border-b border-brand-border">
                <tr>
                  <th className="py-2.5 pr-4">Title</th>
                  <th className="py-2.5 pr-4">Category</th>
                  <th className="py-2.5 pr-4">Brand</th>
                  <th className="py-2.5 pr-4">Status</th>
                  <th className="py-2.5 pr-4">Featured</th>
                  {isAdmin && <th className="py-2.5 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border">
                {videos.map((v) => (
                  <tr key={v._id}>
                    <td className="py-3 pr-4 font-medium text-white">{v.title}</td>
                    <td className="py-3 pr-4 text-gray-400">{v.category}</td>
                    <td className="py-3 pr-4 text-gray-400">{v.brandName || '-'}</td>
                    <td className="py-3 pr-4">
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs ${
                          v.isApproved ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'
                        }`}
                      >
                        {v.isApproved ? 'Approved' : 'Pending'}
                      </span>
                    </td>
                    <td className="py-3 pr-4">
                      {isAdmin ? (
                        <label className="inline-flex items-center gap-2 cursor-pointer text-xs text-gray-300">
                          <input
                            type="checkbox"
                            checked={Boolean(v.isFeatured)}
                            onChange={() => toggleField(v, 'isFeatured')}
                            className="accent-brand-gold w-4 h-4"
                          />
                          <span className={v.isFeatured ? 'text-brand-gold font-semibold' : 'text-gray-500'}>
                            {v.isFeatured ? 'Featured' : 'No'}
                          </span>
                        </label>
                      ) : (
                        <span className="text-xs text-gray-400">{v.isFeatured ? 'Yes' : 'No'}</span>
                      )}
                    </td>
                    {isAdmin && (
                      <td className="py-3 text-right space-x-2">
                        <button
                          onClick={() => toggleField(v, 'isApproved')}
                          title="Toggle Approval"
                          className="p-1.5 rounded-lg border border-brand-border text-gray-300 hover:text-emerald-400"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => toggleField(v, 'isFeatured')}
                          title="Toggle Featured"
                          className={`p-1.5 rounded-lg border border-brand-border ${
                            v.isFeatured ? 'text-brand-gold' : 'text-gray-400'
                          }`}
                        >
                          <Star className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(v._id)}
                          title="Delete"
                          className="p-1.5 rounded-lg border border-brand-border text-gray-400 hover:text-red-400"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
