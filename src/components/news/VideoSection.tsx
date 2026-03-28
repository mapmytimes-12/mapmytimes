import Image from "next/image";
import { Play } from "lucide-react";
import { Video } from "@/types";
import { format } from "date-fns";

interface VideoSectionProps {
  videos: Video[];
}

export default function VideoSection({ videos }: VideoSectionProps) {
  const featuredVideo = videos[0];
  const sideVideos = videos.slice(1, 4);

  if (!featuredVideo) return null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-5">
      {/* Left: Featured Video */}
      <div className="group bg-ink rounded-xl overflow-hidden relative aspect-video lg:h-[320px]">
        {featuredVideo.thumbnailUrl && (
          <Image
            src={featuredVideo.thumbnailUrl}
            alt={featuredVideo.title}
            fill
            className="object-cover opacity-80 group-hover:scale-105 transition-transform duration-700"
          />
        )}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="bg-red w-16 h-16 rounded-full flex items-center justify-center shadow-[0_0_0_8px_rgba(217,35,27,0.25)] group-hover:scale-110 transition-transform">
            <Play size={24} className="text-white fill-current ml-1" />
          </div>
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent" />
        <div className="absolute bottom-0 p-6">
          <span className="text-gold text-[10px] font-bold tracking-widest uppercase mb-2 block">
            {featuredVideo.show?.name || "Featured Show"}
          </span>
          <h3 className="text-white text-xl font-bold leading-tight line-clamp-2">
            {featuredVideo.title}
          </h3>
        </div>
      </div>

      {/* Right: Video List */}
      <div className="flex flex-col gap-4">
        {sideVideos.map((video) => (
          <div key={video.id} className="flex gap-3 group cursor-pointer">
            <div className="relative w-[110px] aspect-video shrink-0 rounded overflow-hidden">
              {video.thumbnailUrl && (
                <Image
                  src={video.thumbnailUrl}
                  alt={video.title}
                  fill
                  className="object-cover group-hover:scale-110 transition-transform duration-500"
                />
              )}
              <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                <Play size={14} className="text-white fill-current" />
              </div>
              <span className="absolute bottom-1 right-1 bg-black/70 text-white text-[9px] px-1 rounded font-bold">
                {video.duration}
              </span>
            </div>
            <div className="flex flex-col justify-center gap-1">
              <h4 className="text-ink text-[13px] font-semibold leading-snug line-clamp-2 group-hover:text-red transition-colors">
                {video.title}
              </h4>
              <p className="text-[11px] text-gray-lt">
                {video.show?.name} • {format(new Date(video.publishedAt), "MMM d")}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
