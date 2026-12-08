'use client';

interface HubTubePlayerProps {
  id: string;
  title?: string;
  poster?: string;
}

export default function HubTubePlayer({ id, title }: HubTubePlayerProps) {
  const embedSrc = `${id.startsWith('rt_') ? `https://embed.redtube.com/?id=${id.replace(/^rt_/, '')}&bgcolor=000000` : id.startsWith('ph_') ? `https://www.pornhub.com/embed/${id.replace(/^ph_/, '')}` : `https://www.eporner.com/embed/${id}/`}`;

  return (
    <div className="relative w-full aspect-video bg-black rounded-2xl overflow-hidden border border-gray-800 shadow-2xl">
      <iframe
        key={`main-embed-${id}`}
        src={embedSrc}
        title={title || 'IndianSexVideo.tv Video Player'}
        className="w-full h-full border-0"
        allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
        allowFullScreen
      />
    </div>
  );
}