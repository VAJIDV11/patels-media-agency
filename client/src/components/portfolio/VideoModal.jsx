import { X } from 'lucide-react';

export default function VideoModal({ video, onClose }) {
  if (!video) return null;

  const isEmbed =
    video.embedUrl ||
    video.videoUrl?.includes('instagram.com') ||
    video.videoUrl?.includes('youtube.com') ||
    video.videoUrl?.includes('youtu.be');

  const getEmbedSrc = (url) => {
    if (!url) return '';
    if (url.includes('youtube.com/watch?v=')) {
      const id = url.split('v=')[1]?.split('&')[0];
      return `https://www.youtube.com/embed/${id}`;
    }
    if (url.includes('youtu.be/')) {
      const id = url.split('youtu.be/')[1]?.split('?')[0];
      return `https://www.youtube.com/embed/${id}`;
    }
    if (url.includes('instagram.com/') && !url.includes('/embed')) {
      return `${url.replace(/\/$/, '')}/embed`;
    }
    return url;
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="max-w-3xl w-full bg-brand-card border border-brand-border rounded-2xl overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-brand-border">
          <div>
            <span className="text-xs font-semibold text-brand-gold uppercase">{video.category}</span>
            <h3 className="text-lg font-bold text-white">{video.title}</h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-brand-dark transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="bg-black aspect-video w-full">
          {isEmbed ? (
            <iframe
              src={getEmbedSrc(video.embedUrl || video.videoUrl)}
              title={video.title}
              className="w-full h-full border-0"
              allowFullScreen
            />
          ) : (
            <video src={video.videoUrl} controls autoPlay className="w-full h-full object-contain" />
          )}
        </div>

        <div className="p-5 flex flex-wrap items-center justify-between gap-4 text-sm text-gray-400">
          <p>{video.description || 'Promotional video campaign'}</p>
          {video.brandName && (
            <span className="px-3 py-1 rounded-full bg-brand-dark border border-brand-border text-white text-xs">
              Brand: {video.brandName}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
