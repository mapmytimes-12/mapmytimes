import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { format } from "date-fns";
import { Play, Clock, Calendar, ChevronRight } from "lucide-react";
import clsx from "clsx";

import { getShowBySlug, getVideoById, getVideosByShow } from "@/lib/supabase/queries";
import SectionHeader from "@/components/ui/SectionHeader";

interface EpisodeDetailPageProps {
  params: {
    slug: string;
    id: string;
  };
}

export default async function EpisodeDetailPage({ params }: EpisodeDetailPageProps) {
  const show = await getShowBySlug(params.slug);
  if (!show) notFound();

  const episode = await getVideoById(params.id);
  if (!episode) notFound();
  if (episode.showId && episode.showId !== show.id) notFound();

  const episodes = await getVideosByShow(show.id);
  const currentIndex = episodes.findIndex((e) => e.id === episode.id);

  const prevEpisode = currentIndex >= 0 ? episodes[currentIndex + 1] : null;
  const nextEpisode = currentIndex > 0 ? episodes[currentIndex - 1] : null;

  const airDate = episode.publishedAt ? format(new Date(episode.publishedAt), "MMMM d, yyyy") : "";
  const episodeNumber = episode.episodeNumber ?? (currentIndex >= 0 ? currentIndex + 1 : undefined);

  return (
    <main className="max-w-[1280px] mx-auto px-6 py-10 space-y-10 min-h-screen transition-colors duration-300">
      {/* Breadcrumb */}
      <nav className="text-[11px] font-black uppercase tracking-widest text-gray dark:text-gray-lt flex items-center gap-2">
        <Link href="/shows" className="hover:text-red transition-colors">Shows</Link>
        <ChevronRight size={14} className="text-gray-lt" />
        <Link href={`/shows/${params.slug}`} className="hover:text-red transition-colors">{show.name}</Link>
        <ChevronRight size={14} className="text-gray-lt" />
        <span className="text-ink dark:text-white line-clamp-1">{episode.title}</span>
      </nav>

      {/* Player */}
      <div className="relative bg-ink dark:bg-black w-full aspect-video rounded-3xl overflow-hidden shadow-2xl border border-gray-lt/10 dark:border-white/5">
        {episode.thumbnailUrl && (
          <Image
            src={episode.thumbnailUrl}
            alt={episode.title}
            fill
            className="object-cover opacity-80"
            priority
            sizes="(max-width: 1024px) 100vw, 1200px"
          />
        )}
        <div className="absolute inset-0 flex items-center justify-center">
          <button className="bg-red w-16 h-16 rounded-full flex items-center justify-center shadow-[0_0_0_12px_rgba(217,35,27,0.25)] hover:scale-105 transition-transform">
            <Play size={26} fill="currentColor" className="text-white ml-1" />
          </button>
        </div>
        {episode.duration && (
          <div className="absolute bottom-3 right-3 bg-black/70 text-white text-[10px] font-black px-2.5 py-1 rounded flex items-center gap-1.5 border border-white/10 uppercase tracking-widest">
            <Clock size={10} /> {episode.duration}
          </div>
        )}
      </div>

      {/* Episode info */}
      <div className="space-y-3">
        <h1 className="font-playfair text-3xl md:text-4xl font-black text-ink dark:text-white">
          {episode.title}
        </h1>
        <div className="flex flex-wrap items-center gap-3 text-[11px] font-black uppercase tracking-widest text-gray dark:text-gray-lt">
          {typeof episodeNumber === "number" && <span>Episode {episodeNumber}</span>}
          <span className="text-gray-lt/40">•</span>
          <span className="flex items-center gap-1.5">
            <Calendar size={12} className="text-gray-lt" />
            {airDate}
          </span>
          {episode.duration && (
            <>
              <span className="text-gray-lt/40">•</span>
              <span>{episode.duration}</span>
            </>
          )}
        </div>
        {episode.description && (
          <p className="text-[15px] text-gray dark:text-gray-lt leading-relaxed max-w-3xl">
            {episode.description}
          </p>
        )}
      </div>

      {/* Prev / Next */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-[#1C1C1C] border border-gray-lt/10 dark:border-white/5 rounded-3xl p-6 shadow-sm">
          <p className="text-[10px] font-black uppercase tracking-widest text-gray dark:text-gray-lt mb-4">
            Previous Episode
          </p>
          {prevEpisode ? (
            <Link href={`/shows/${params.slug}/episode/${prevEpisode.id}`} className="flex gap-4 group">
              <div className="relative w-28 aspect-video rounded-2xl overflow-hidden bg-ink dark:bg-black border border-gray-lt/10 dark:border-white/10 shrink-0">
                {prevEpisode.thumbnailUrl && <Image src={prevEpisode.thumbnailUrl} alt={prevEpisode.title} fill className="object-cover group-hover:scale-105 transition-transform duration-500" sizes="112px" />}
              </div>
              <div className="space-y-1">
                <h3 className="font-playfair text-lg font-black text-ink dark:text-white group-hover:text-red transition-colors line-clamp-2">
                  {prevEpisode.title}
                </h3>
                <p className="text-[11px] text-gray dark:text-gray-lt font-bold uppercase tracking-widest">
                  {prevEpisode.publishedAt ? format(new Date(prevEpisode.publishedAt), "MMM d, yyyy") : ""}
                </p>
              </div>
            </Link>
          ) : (
            <p className="text-sm text-gray dark:text-gray-lt">No previous episode.</p>
          )}
        </div>

        <div className="bg-white dark:bg-[#1C1C1C] border border-gray-lt/10 dark:border-white/5 rounded-3xl p-6 shadow-sm text-right">
          <p className="text-[10px] font-black uppercase tracking-widest text-gray dark:text-gray-lt mb-4">
            Next Episode
          </p>
          {nextEpisode ? (
            <Link href={`/shows/${params.slug}/episode/${nextEpisode.id}`} className="flex gap-4 group justify-end">
              <div className="space-y-1">
                <h3 className="font-playfair text-lg font-black text-ink dark:text-white group-hover:text-red transition-colors line-clamp-2">
                  {nextEpisode.title}
                </h3>
                <p className="text-[11px] text-gray dark:text-gray-lt font-bold uppercase tracking-widest">
                  {nextEpisode.publishedAt ? format(new Date(nextEpisode.publishedAt), "MMM d, yyyy") : ""}
                </p>
                <span className="inline-block mt-3 bg-red text-white text-[10px] font-black uppercase tracking-widest px-4 py-2 rounded-xl shadow-lg shadow-red/20">
                  Watch Next
                </span>
              </div>
              <div className="relative w-28 aspect-video rounded-2xl overflow-hidden bg-ink dark:bg-black border border-gray-lt/10 dark:border-white/10 shrink-0">
                {nextEpisode.thumbnailUrl && <Image src={nextEpisode.thumbnailUrl} alt={nextEpisode.title} fill className="object-cover group-hover:scale-105 transition-transform duration-500" sizes="112px" />}
              </div>
            </Link>
          ) : (
            <p className="text-sm text-gray dark:text-gray-lt">No next episode.</p>
          )}
        </div>
      </div>

      {/* All Episodes Accordion */}
      <div className="pt-6 border-t border-gray-lt/10 dark:border-white/5">
        <SectionHeader title="All Episodes" />
        <details className="mt-6 bg-white dark:bg-[#1C1C1C] border border-gray-lt/10 dark:border-white/5 rounded-3xl shadow-sm overflow-hidden">
          <summary className="cursor-pointer px-8 py-6 text-sm font-black uppercase tracking-widest text-ink dark:text-white hover:text-red transition-colors">
            Expand Episode List
          </summary>
          <div className="divide-y divide-gray-lt/5 dark:divide-white/5">
            {episodes.map((ep, idx) => (
              <Link
                key={ep.id}
                href={`/shows/${params.slug}/episode/${ep.id}`}
                className={clsx(
                  "flex items-center justify-between px-8 py-5 hover:bg-paper-warm/30 dark:hover:bg-white/5 transition-colors",
                  ep.id === episode.id && "bg-paper-warm/40 dark:bg-white/5"
                )}
              >
                <div className="min-w-0">
                  <p className="text-[11px] font-black uppercase tracking-widest text-gray dark:text-gray-lt">
                    Episode {ep.episodeNumber ?? idx + 1}
                  </p>
                  <p className="text-sm font-black text-ink dark:text-white line-clamp-1">{ep.title}</p>
                </div>
                <div className="flex items-center gap-4 text-[11px] font-bold text-gray dark:text-gray-lt shrink-0">
                  <span className="flex items-center gap-1.5">
                    <Clock size={12} className="text-gray-lt" />
                    {ep.duration || "--"}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Calendar size={12} className="text-gray-lt" />
                    {ep.publishedAt ? format(new Date(ep.publishedAt), "MMM d") : "--"}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </details>
      </div>
    </main>
  );
}
