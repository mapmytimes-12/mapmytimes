import { Video } from "@/types";
import { Play, Clock } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { format } from "date-fns";

interface VideoCardProps {
  video: Video;
}

export default function VideoCard({ video }: VideoCardProps) {
  return (
    <Link href={`/videos/${video.slug}`} className="group space-y-3 block">
      <div className="relative aspect-video rounded-2xl overflow-hidden border border-gray-lt/10 dark:border-white/10 shadow-sm bg-ink/5 dark:bg-black">
        {video.thumbnailUrl && (
          <Image 
            src={video.thumbnailUrl} 
            alt={video.title} 
            fill 
            className="object-cover group-hover:scale-105 transition-transform duration-500"
            sizes="(max-width: 768px) 100vw, 360px"
          />
        )}
        
        {/* Hover Overlay */}
        <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors flex items-center justify-center">
          <div className="w-12 h-12 bg-red text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 scale-75 group-hover:scale-100 transition-all duration-300 shadow-xl">
            <Play size={20} fill="currentColor" className="ml-1" />
          </div>
        </div>

        {/* Duration Badge */}
        {video.duration && (
          <div className="absolute bottom-3 right-3 bg-black/80 backdrop-blur-md text-white text-[10px] font-black px-2 py-1 rounded flex items-center gap-1.5 border border-white/10 uppercase tracking-widest">
            <Clock size={10} /> {video.duration}
          </div>
        )}
      </div>

      <div className="space-y-1">
        <h3 className="font-bold text-ink dark:text-white/90 text-[15px] leading-tight group-hover:text-red transition-colors line-clamp-2">
          {video.title}
        </h3>
        <div className="flex items-center gap-2 text-[10px] font-black text-gray dark:text-gray-lt uppercase tracking-widest">
          <span>{video.show?.name || 'Live Show'}</span>
          <span className="text-gray-lt/40">•</span>
          <span>{format(new Date(video.publishedAt), "MMM d, yyyy")}</span>
        </div>
      </div>
    </Link>
  );
}
