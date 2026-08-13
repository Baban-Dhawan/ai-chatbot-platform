'use client';

export interface MediaViewerProps {
  type: 'image' | 'video';
  url: string;
  caption?: string;
}

export function MediaViewer({ type, url, caption }: MediaViewerProps) {
  return (
    <div className="my-2 rounded-xl overflow-hidden border border-slate-200 bg-slate-900 shadow-xs max-w-sm">
      {type === 'image' ? (
        <img src={url} alt={caption || 'Chat media'} className="w-full h-auto object-cover max-h-56" />
      ) : (
        <div className="relative aspect-video">
          {url.includes('youtube.com') || url.includes('youtu.be') ? (
            <iframe
              src={url.replace('watch?v=', 'embed/')}
              className="w-full h-full border-none"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <video controls className="w-full h-full object-cover">
              <source src={url} type="video/mp4" />
              Your browser does not support the video tag.
            </video>
          )}
        </div>
      )}
      {caption && <p className="text-[11px] text-slate-300 p-2 bg-slate-900/80 font-medium">{caption}</p>}
    </div>
  );
}