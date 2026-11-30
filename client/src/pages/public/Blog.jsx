import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Calendar } from 'lucide-react';
import api from '../../services/api';
import Reveal from '../../components/common/Reveal';

const blogCategories = ['All', 'Industry Tips', 'Behind the Scenes', 'Social Media Trends', 'Client Spotlights'];

export default function Blog() {
  const [blogs, setBlogs] = useState([]);
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const query = category === 'All' ? '' : `?category=${encodeURIComponent(category)}`;
    api
      .get(`/blogs${query}`)
      .then((r) => setBlogs(r.data.blogs || []))
      .catch(() => setBlogs([]))
      .finally(() => setLoading(false));
  }, [category]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="mb-10">
        <span className="text-xs font-semibold uppercase tracking-widest text-brand-gold">Resources</span>
        <h1 className="text-4xl font-extrabold mt-2 mb-3">Blog &amp; Creator Insights</h1>
        <p className="text-gray-400 max-w-2xl">
          Marketing tips for store owners, behind-the-scenes stories, and Instagram growth trends.
        </p>
      </div>

      <div className="flex flex-wrap gap-2 mb-10">
        {blogCategories.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`px-4 py-2 rounded-full text-xs font-semibold transition ${
              category === cat
                ? 'bg-brand-gold text-brand-dark'
                : 'bg-brand-card border border-brand-border text-gray-300 hover:border-brand-gold'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-72 rounded-2xl bg-brand-card border border-brand-border animate-pulse" />
          ))}
        </div>
      ) : blogs.length === 0 ? (
        <div className="bg-brand-card border border-brand-border rounded-2xl p-14 text-center text-gray-400">
          <BookOpen className="w-10 h-10 text-brand-gold mx-auto mb-3" />
          <p className="text-white font-semibold mb-1">No articles published yet</p>
          <p className="text-sm">New stories and tips will appear here once published from the dashboard.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {blogs.map((post, idx) => (
            <Reveal key={post._id} delay={(idx % 6) * 80}>
              <Link
                to={`/blog/${post.slug}`}
                className="group bg-brand-card border border-brand-border rounded-2xl overflow-hidden flex flex-col h-full card-float"
              >
              <div className="aspect-video bg-brand-dark overflow-hidden">
                {post.coverImage ? (
                  <img
                    src={post.coverImage}
                    alt={post.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-brand-dark to-brand-gold/15">
                    <BookOpen className="w-8 h-8 text-brand-gold/70" />
                  </div>
                )}
              </div>
              <div className="p-5 flex-1 flex flex-col">
                <span className="text-xs font-semibold text-brand-gold">{post.category}</span>
                <h2 className="text-lg font-bold text-white mt-1 mb-2 line-clamp-2">{post.title}</h2>
                <p className="text-sm text-gray-400 line-clamp-2 flex-1">{post.excerpt}</p>
                <div className="flex items-center gap-2 text-xs text-gray-500 mt-4 pt-3 border-t border-brand-border">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{new Date(post.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
              </Link>
            </Reveal>
          ))}
        </div>
      )}
    </div>
  );
}
