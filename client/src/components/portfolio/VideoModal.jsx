import { ExternalLink, X } from 'lucide-react';

export default function VideoModal({ video, onClose }) {
  if (!video) return null;

  const rawUrl = video.embedUrl || video.videoUrl || '';
  const isEmbed =
    Boolean(video.embedUrl) ||
    rawUrl.includes('instagram.com') ||
    rawUrl.includes('youtube.com') ||
    rawUrl.includes('youtu.be');

  const getEmbedSrc = (url) => {
    if (!url) return '';
    try {
      const parsed = new URL(url);

      if (parsed.hostname.includes('youtube.com')) {
        if (parsed.pathname.startsWith('/shorts/')) {
          const id = parsed.pathname.split('/shorts/')[1]?.split('/')[0];
          return `https://www.youtube.com/embed/${id}`;
        }
        const v = parsed.searchParams.get('v');
        if (v) return `https://www.youtube.com/embed/${v}`;
      }

      if (parsed.hostname.includes('youtu.be')) {
        const id = parsed.pathname.replace('/', '').split('/')[0];
        return `https://www.youtube.com/embed/${id}`;
      }

      if (parsed.hostname.includes('instagram.com')) {
        const cleanPath = parsed.pathname.replace(/\/$/, '');
        if (cleanPath.endsWith('/embed')) {
          return `https://www.instagram.com${cleanPath}`;
        }
        return `https://www.instagram.com${cleanPath}/embed`;
      }
    } catch {
      // Fallback to raw URL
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
              src={getEmbedSrc(rawUrl)}
              title={video.title}
              className="w-full h-full border-0"
              allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
              allowFullScreen
            />
          ) : (
            <video src={video.videoUrl} controls autoPlay className="w-full h-full object-contain" />
          )}
        </div>

        <div className="p-5 flex flex-wrap items-center justify-between gap-4 text-sm text-gray-400">
          <p className="flex-1 min-w-[200px]">{video.description || 'Promotional video campaign'}</p>
          <div className="flex items-center gap-3">
            {video.brandName && (
              <span className="px-3 py-1 rounded-full bg-brand-dark border border-brand-border text-white text-xs">
                Brand: {video.brandName}
              </span>
            )}
            {rawUrl && (
              <a
                href={rawUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-brand-gold text-brand-dark font-semibold text-xs hover:bg-brand-goldHover transition"
              >
                Watch Original <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
