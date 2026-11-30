import { ExternalLink, X } from 'lucide-react';

export default function VideoModal({ video, onClose }) {
  if (!video) return null;

  const rawUrl = video.embedUrl || video.videoUrl || '';
  const isEmbed =
    Boolean(video.embedUrl) ||
    rawUrl.includes('instagram.com') ||
    rawUrl.includes('youtube.com') ||
    rawUrl.includes('youtu.be');

  const isVertical =
    rawUrl.includes('instagram.com') ||
    rawUrl.includes('/shorts/') ||
    video.platform === 'Instagram';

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
        className={`${
          isVertical ? 'max-w-md' : 'max-w-3xl'
        } w-full bg-brand-card border border-brand-border rounded-2xl overflow-hidden shadow-2xl flex flex-col max-h-[92vh]`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-brand-border shrink-0">
          <div className="min-w-0 pr-3">
            <span className="text-xs font-semibold text-brand-gold uppercase">{video.category}</span>
            <h3 className="text-base font-bold text-white truncate">{video.title}</h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-brand-dark transition shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div
          className={`bg-black w-full flex items-center justify-center overflow-hidden ${
            isVertical ? 'h-[68vh] max-h-[640px]' : 'aspect-video'
          }`}
        >
          {isEmbed ? (
            <iframe
              src={getEmbedSrc(rawUrl)}
              title={video.title}
              className={`border-0 ${isVertical ? 'w-full h-full' : 'w-full h-full'}`}
              allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
              allowFullScreen
            />
          ) : (
            <video src={video.videoUrl} controls autoPlay className="w-full h-full object-contain" />
          )}
        </div>

        <div className="p-4 flex flex-wrap items-center justify-between gap-3 text-sm text-gray-400 border-t border-brand-border shrink-0">
          <p className="flex-1 min-w-[160px] text-xs line-clamp-2">
            {video.description || 'Promotional video campaign'}
          </p>
          <div className="flex items-center gap-2">
            {video.brandName && (
              <span className="px-2.5 py-1 rounded-full bg-brand-dark border border-brand-border text-white text-xs">
                {video.brandName}
              </span>
            )}
            {rawUrl && (
              <a
                href={rawUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-gold text-brand-dark font-semibold text-xs hover:bg-brand-goldHover transition"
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
