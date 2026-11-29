import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, User } from 'lucide-react';
import api from '../../services/api';

export default function BlogPost() {
  const { slug } = useParams();
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/blogs/${slug}`)
      .then((r) => setBlog(r.data.blog))
      .catch(() => setBlog(null))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20">
        <div className="h-80 rounded-2xl bg-brand-card border border-brand-border animate-pulse" />
      </div>
    );
  }

  if (!blog) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold mb-3">Article Not Found</h1>
        <Link to="/blog" className="text-brand-gold hover:underline text-sm">
          ← Back to Blog
        </Link>
      </div>
    );
  }

  return (
    <article className="max-w-3xl mx-auto px-4 sm:px-6 py-16">
      <Link to="/blog" className="inline-flex items-center gap-1.5 text-sm text-brand-gold hover:underline mb-6">
        <ArrowLeft className="w-4 h-4" />
        Back to Blog
      </Link>

      <span className="block text-xs font-semibold uppercase tracking-widest text-brand-gold mb-2">
        {blog.category}
      </span>
      <h1 className="text-3xl sm:text-4xl font-extrabold mb-4">{blog.title}</h1>

      <div className="flex flex-wrap items-center gap-4 text-xs text-gray-400 mb-8 pb-6 border-b border-brand-border">
        <span className="inline-flex items-center gap-1.5">
          <User className="w-3.5 h-3.5 text-brand-gold" />
          {blog.author?.name || "Patel's Media"}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Calendar className="w-3.5 h-3.5 text-brand-gold" />
          {new Date(blog.createdAt).toLocaleDateString()}
        </span>
      </div>

      {blog.coverImage && (
        <img src={blog.coverImage} alt={blog.title} className="w-full rounded-2xl mb-8 border border-brand-border" />
      )}

      <div className="text-gray-300 leading-relaxed whitespace-pre-line text-base">{blog.content}</div>
    </article>
  );
}
