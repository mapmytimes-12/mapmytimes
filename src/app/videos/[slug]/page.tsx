import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Play, Clock, Eye, Calendar } from "lucide-react";
import { format } from "date-fns";
import clsx from "clsx";

import ShareBar from "@/components/news/ShareBar";
import SectionHeader from "@/components/ui/SectionHeader";
import VideoCard from "@/components/news/VideoCard";
import TrendingWidget from "@/components/ui/TrendingWidget";
import NewsletterWidget from "@/components/ui/NewsletterWidget";
import LiveBadge from "@/components/ui/LiveBadge";
import { getVideoBySlug, getVideosByShow, getVideoSlugs } from "@/lib/supabase/queries";

interface VideoDetailPageProps {
  params: {
    slug: string;
  };
}

export async function generateStaticParams() {
  const slugs = await getVideoSlugs(200);
  return slugs.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: VideoDetailPageProps): Promise<Metadata> {
  const video = await getVideoBySlug(params.slug);
  if (!video) return { title: "Video Not Found" };

  return {
    title: video.title,
    description: video.description || "",
    openGraph: {
      title: video.title,
      description: video.description || "",
      images: video.thumbnailUrl ? [video.thumbnailUrl] : ["/og-image.png"],
    },
  };
}

export default async function VideoDetailPage({ params }: VideoDetailPageProps) {
  const video = await getVideoBySlug(params.slug);
  if (!video) notFound();

  const moreFromShow = video.showId
    ? (await getVideosByShow(video.showId)).filter((v) => v.id !== video.id).slice(0, 3)
    : [];

  const publishedLabel = video.publishedAt ? format(new Date(video.publishedAt), "MMM d, yyyy") : "";

  return (
    <main className="max-w-[1280px] mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-8 min-h-screen transition-colors duration-300">
      {/* LEFT */}
      <div className="space-y-8">
        <div className="space-y-4">
          <div className="relative bg-ink dark:bg-black w-full aspect-video rounded-2xl overflow-hidden shadow-2xl border border-gray-lt/10 dark:border-white/5">
            {video.thumbnailUrl && (
              <Image
                src={video.thumbnailUrl}
                alt={video.title}
                fill
                className="object-cover opacity-80"
                priority
                sizes="(max-width: 1024px) 100vw, 940px"
              />
            )}

            <div className="absolute inset-0 flex items-center justify-center">
              <button className="bg-red w-16 h-16 rounded-full flex items-center justify-center shadow-[0_0_0_12px_rgba(217,35,27,0.25)] hover:scale-105 transition-transform">
                <Play size={26} fill="currentColor" className="text-white ml-1" />
              </button>
            </div>

            {video.duration && (
              <div className="absolute bottom-3 right-3 bg-black/70 text-white text-[10px] font-black px-2.5 py-1 rounded flex items-center gap-1.5 border border-white/10 uppercase tracking-widest">
                <Clock size={10} /> {video.duration}
              </div>
            )}
          </div>

          <h1 className="font-playfair text-2xl md:text-3xl font-black text-ink dark:text-white">
            {video.title}
          </h1>

          <div className="flex flex-wrap items-center gap-3 text-[11px] font-black uppercase tracking-widest text-gray dark:text-gray-lt">
            {video.show?.name && (
              <span className="bg-gold text-ink px-3 py-1 rounded-full shadow-sm">
                {video.show.name}
              </span>
            )}
            <span className="flex items-center gap-1.5">
              <Calendar size={12} className="text-gray-lt" />
              {publishedLabel}
            </span>
            <span className="text-gray-lt/40">•</span>
            <span className="flex items-center gap-1.5">
              <Eye size={12} className="text-gray-lt" />
              {(video.views || 0).toLocaleString()} views
            </span>
            {video.duration && (
              <>
                <span className="text-gray-lt/40">•</span>
                <span>{video.duration}</span>
              </>
            )}
          </div>

          <ShareBar url={`https://mapmytimes.com/videos/${video.slug}`} title={video.title} />

          {video.description && (
            <p className="text-[15px] text-gray dark:text-gray-lt leading-relaxed">
              {video.description}
            </p>
          )}

          {video.tags && video.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-2">
              {video.tags.map((tag) => (
                <span
                  key={tag}
                  className="bg-paper-warm dark:bg-[#1C1C1C] border border-gray-lt/10 dark:border-white/5 px-4 py-1.5 rounded-full text-[11px] font-bold text-gray dark:text-gray-lt hover:text-red transition-colors cursor-pointer"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-6">
          <SectionHeader title="More from this Show" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {moreFromShow.map((v) => (
              <VideoCard key={v.id} video={v} />
            ))}
          </div>
        </div>
      </div>

      {/* RIGHT */}
      <aside className="space-y-8">
        <div className="sticky top-28 space-y-8">
          <div className="bg-white dark:bg-[#1C1C1C] border border-gray-lt/10 dark:border-white/5 rounded-3xl p-6 shadow-sm space-y-5">
            <div className="flex items-center gap-4">
              <div className="relative w-16 h-16 rounded-2xl overflow-hidden bg-paper-warm dark:bg-black border border-gray-lt/10 dark:border-white/10 shrink-0">
                {video.show?.imageUrl ? (
                  <Image
                    src={video.show.imageUrl}
                    alt={video.show.name}
                    fill
                    className="object-cover"
                    sizes="64px"
                  />
                ) : null}
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-playfair text-xl font-black text-ink dark:text-white italic">
                    {video.show?.name || "Show"}
                  </h3>
                  {video.show?.isLive && <LiveBadge />}
                </div>
                <p className="text-[11px] font-black uppercase tracking-widest text-gray dark:text-gray-lt">
                  {video.show?.time || "Daily"}
                </p>
              </div>
            </div>

            <Link
              href="/live"
              className={clsx(
                "block text-center bg-red text-white font-black uppercase tracking-widest py-3 rounded-2xl hover:bg-red-dark transition-all shadow-lg shadow-red/20",
                !video.show?.isLive && "opacity-90"
              )}
            >
              Watch Live
            </Link>
          </div>

          <TrendingWidget />
          <NewsletterWidget />
        </div>
      </aside>
    </main>
  );
}
