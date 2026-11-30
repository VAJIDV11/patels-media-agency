import { useEffect, useState } from 'react';
import { Film, Play } from 'lucide-react';
import api from '../../services/api';
import VideoModal from '../../components/portfolio/VideoModal';
import Reveal from '../../components/common/Reveal';

const categories = [
  'All',
  'Store Promotion',
  'Instagram Reels',
  'Food & Cafe',
  'Fashion & Lifestyle',
  'Brand Sponsorship',
  'Events',
];

export default function Portfolio() {
  const [videos, setVideos] = useState([]);
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [activeVideo, setActiveVideo] = useState(null);

  useEffect(() => {
    setLoading(true);
    const query = category === 'All' ? '' : `?category=${encodeURIComponent(category)}`;
    api
      .get(`/videos${query}`)
      .then((r) => setVideos(r.data.videos || []))
      .catch(() => setVideos([]))
      .finally(() => setLoading(false));
  }, [category]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="mb-10">
        <span className="text-xs font-semibold uppercase tracking-widest text-brand-gold">Portfolio</span>
        <h1 className="text-4xl font-extrabold mt-2 mb-3">Our Promotional Work</h1>
        <p className="text-gray-400 max-w-2xl">
          Explore our store promotions, Instagram Reels, and sponsored brand campaigns.
        </p>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2 mb-10">
        {categories.map((cat) => (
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
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-64 rounded-2xl bg-brand-card border border-brand-border animate-pulse" />
          ))}
        </div>
      ) : videos.length === 0 ? (
        <div className="bg-brand-card border border-brand-border rounded-2xl p-14 text-center text-gray-400">
          <Film className="w-10 h-10 text-brand-gold mx-auto mb-3" />
          <p className="text-white font-semibold mb-1">No videos found in this category</p>
          <p className="text-sm">Check back soon or select another category above.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {videos.map((video, idx) => (
            <Reveal key={video._id} delay={(idx % 6) * 70}>
              <button
                onClick={() => setActiveVideo(video)}
                className="w-full text-left group bg-brand-card border border-brand-border rounded-2xl overflow-hidden card-float"
              >
              <div className="aspect-video bg-brand-dark relative overflow-hidden">
                {video.thumbnailUrl ? (
                  <img
                    src={video.thumbnailUrl}
                    alt={video.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-brand-dark to-brand-gold/20">
                    <Film className="w-10 h-10 text-brand-gold/70" />
                  </div>
                )}
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                  <span className="w-12 h-12 rounded-full bg-brand-gold text-brand-dark flex items-center justify-center">
                    <Play className="w-5 h-5 fill-current" />
                  </span>
                </div>
              </div>
              <div className="p-5">
                <div className="flex items-center justify-between text-xs text-brand-gold font-semibold">
                  <span>{video.category}</span>
                  <span className="text-gray-500">{video.platform}</span>
                </div>
                <h3 className="text-lg font-bold text-white mt-1 line-clamp-1">{video.title}</h3>
                <p className="text-xs text-gray-400 mt-1">
                  {video.brandName ? `${video.brandName} • ` : ''}
                  {video.views || 0} views
                </p>
              </div>
              </button>
            </Reveal>
          ))}
        </div>
      )}

      <VideoModal video={activeVideo} onClose={() => setActiveVideo(null)} />
    </div>
  );
}
