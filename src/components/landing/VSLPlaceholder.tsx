import { memo, useState } from "react";
import { Play } from "lucide-react";

interface VSLPlaceholderProps {
  videoSrc?: string;
  poster?: string;
}

export const VSLPlaceholder = memo(function VSLPlaceholder({
  videoSrc,
  poster,
}: VSLPlaceholderProps) {
  const [isPlaying, setIsPlaying] = useState(false);

  // Se tem vídeo configurado, renderiza player
  if (videoSrc) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="relative aspect-video rounded-2xl overflow-hidden shadow-2xl border border-emerald-500/30 bg-neutral-900">
          <video
            className="w-full h-full object-cover"
            controls={isPlaying}
            autoPlay={!isPlaying}
            muted={!isPlaying}
            loop={!isPlaying}
            playsInline
            poster={poster}
            onClick={() => setIsPlaying(true)}
          >
            <source src={videoSrc} type="video/mp4" />
            Seu navegador não suporta vídeo HTML5.
          </video>
        </div>
      </div>
    );
  }

  // Fallback placeholder enquanto vídeo não está disponível
  return (
    <div className="max-w-4xl mx-auto">
      <div className="relative aspect-video rounded-2xl overflow-hidden shadow-2xl border border-emerald-500/30 bg-gradient-to-br from-neutral-900 via-neutral-800 to-neutral-900 group cursor-pointer">
        {/* Decor pattern */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(16,185,129,0.3)_0%,transparent_50%)]" />
        </div>

        {/* Centered play button + texto */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6">
          <div className="relative mb-5">
            <div className="absolute inset-0 bg-emerald-500 rounded-full blur-xl opacity-40 group-hover:opacity-60 transition-opacity" />
            <div className="relative w-20 h-20 md:w-24 md:h-24 rounded-full bg-emerald-500 flex items-center justify-center shadow-2xl group-hover:scale-110 transition-transform">
              <Play size={36} className="text-white ml-1.5" fill="white" />
            </div>
          </div>

          <h3 className="text-xl md:text-2xl font-semibold text-white mb-2">
            Veja como funciona em 60 segundos
          </h3>
          <p className="text-sm md:text-base text-neutral-300 max-w-md">
            Quem assiste até o fim tem <span className="text-emerald-400 font-semibold">3x mais chance</span> de fechar.
          </p>
        </div>

        {/* Badge canto superior */}
        <div className="absolute top-4 left-4">
          <div className="flex items-center gap-1.5 bg-red-500/90 text-white text-xs font-bold px-2.5 py-1 rounded-full backdrop-blur-sm">
            <div className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
            AO VIVO
          </div>
        </div>

        {/* Simulacao de duracao */}
        <div className="absolute bottom-4 right-4">
          <div className="bg-black/60 backdrop-blur-sm text-white text-xs px-2 py-1 rounded">
            1:00
          </div>
        </div>
      </div>
    </div>
  );
});
