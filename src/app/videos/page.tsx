import { getVideosByShow, getShows } from "@/lib/supabase/queries";
import Image from "next/image";
import Link from "next/link";
import { Play, Clock, Calendar } from "lucide-react";
import { format } from "date-fns";
import clsx from "clsx";
import { Suspense } from "react";
import LoadingSpinner from "@/components/ui/LoadingSpinner";

interface VideosPageProps {
  searchParams: {
    show?: string;
  };
}

async function VideoContent({ searchParams }: VideosPageProps) {
  const [videos, shows] = await Promise.all([
    getVideosByShow(searchParams.show),
    getShows(),
  ]);

  const featuredVideo = videos[0];
  const remainingVideos = videos.slice(1);
  const activeShow = searchParams.show || "";

  return (
    <>
      {/* Featured Video Hero */}
      {featuredVideo && (
        <div className="relative h-[420px] md:h-[520px] rounded-[32px] overflow-hidden group bg-ink dark:bg-black shadow-2xl mb-12 border border-gray-lt/10 dark:border-white/5">
          {featuredVideo.thumbnailUrl && (
            <Image
              src={featuredVideo.thumbnailUrl}
              alt={featuredVideo.title}
              fill
              className="object-cover opacity-80 group-hover:scale-105 transition-transform duration-1000"
              priority
              sizes="100vw"
            />
          )}
          
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
          
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="bg-red w-20 h-20 rounded-full flex items-center justify-center shadow-[0_0_0_12px_rgba(217,35,27,0.25)] group-hover:scale-110 transition-transform cursor-pointer">
              <Play size={32} className="text-white fill-current ml-1" />
            </div>
          </div>
          
          <div className="absolute bottom-0 p-8 lg:p-12 w-full max-w-4xl space-y-4">
            <div className="flex gap-3 mb-2">
              <span className="bg-gold text-ink text-[10px] font-bold tracking-widest uppercase px-3 py-1 rounded shadow-sm">
                {featuredVideo.show?.name || "Featured Show"}
              </span>
              <span className="bg-white/10 backdrop-blur-md text-white text-[10px] font-bold tracking-widest uppercase px-3 py-1 rounded">
                {featuredVideo.duration}
              </span>
            </div>
            <h1 className="text-white font-playfair text-3xl md:text-5xl font-black leading-tight">
              {featuredVideo.title}
            </h1>
            <p className="text-white/60 text-sm md:text-base max-w-2xl font-medium">
              {format(new Date(featuredVideo.publishedAt), "MMMM d, yyyy")} • MapMyTimes Original
            </p>
          </div>
        </div>
      )}

      {/* Show Filter Tabs */}
      <div className="flex gap-2 mb-10 overflow-x-auto no-scrollbar pb-2 justify-center border-b border-gray-lt/10 dark:border-white/5">
        <Link
          href="/videos"
          className={clsx(
            "px-6 py-3 rounded-t-lg text-sm font-bold transition-all whitespace-nowrap border-b-2",
            activeShow === ""
              ? "text-red border-red bg-red/5 dark:bg-red/10"
              : "text-gray dark:text-gray-lt border-transparent hover:text-ink dark:hover:text-white"
          )}
        >
          All Shows
        </Link>
        {shows.map((show) => (
          <Link
            key={show.id}
            href={`/videos?show=${show.id}`}
            className={clsx(
              "px-6 py-3 rounded-t-lg text-sm font-bold transition-all whitespace-nowrap border-b-2",
              activeShow === show.id
                ? "text-red border-red bg-red/5 dark:bg-red/10"
                : "text-gray dark:text-gray-lt border-transparent hover:text-ink dark:hover:text-white"
            )}
          >
            {show.name}
          </Link>
        ))}
      </div>

      {/* Video Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {remainingVideos.map((video) => (
          <div key={video.id} className="group cursor-pointer">
            <div className="relative aspect-video rounded-2xl overflow-hidden shadow-lg bg-ink dark:bg-black border border-gray-lt/10 dark:border-white/5">
              {video.thumbnailUrl && (
                <Image
                  src={video.thumbnailUrl}
                  alt={video.title}
                  fill
                  className="object-cover group-hover:scale-110 transition-transform duration-700 opacity-90"
                  sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
                />
              )}
              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/20">
                <div className="bg-red w-12 h-12 rounded-full flex items-center justify-center shadow-xl transform scale-75 group-hover:scale-100 transition-transform">
                  <Play size={20} className="text-white fill-current ml-1" />
                </div>
              </div>
              <div className="absolute bottom-3 right-3 bg-black/70 backdrop-blur-md text-white text-[9px] font-bold px-2 py-1 rounded">
                {video.duration}
              </div>
            </div>
            <div className="mt-4 space-y-2">
              <span className="text-red text-[10px] font-bold uppercase tracking-widest">{video.show?.name}</span>
              <h3 className="text-lg font-bold leading-snug group-hover:text-red transition-colors dark:text-white/90 font-playfair">
                {video.title}
              </h3>
              <p className="text-[11px] text-gray dark:text-gray-lt font-medium">
                {format(new Date(video.publishedAt), "MMMM d, yyyy")}
              </p>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

export default function VideosPage({ searchParams }: VideosPageProps) {
  return (
    <main className="max-w-[1280px] mx-auto px-6 py-10 min-h-screen">
      <Suspense fallback={<div className="flex items-center justify-center py-20"><LoadingSpinner size="lg" /></div>}>
        <VideoContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
