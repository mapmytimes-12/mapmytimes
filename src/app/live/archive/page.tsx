"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import clsx from "clsx";
import { format, subDays, isSameDay, parseISO } from "date-fns";
import { Calendar, Play, Clock, Filter } from "lucide-react";

import { createClient } from "@/utils/supabase/client";
import { Video } from "@/types";
import { useToast } from "@/components/ui/Toast";
import SectionHeader from "@/components/ui/SectionHeader";

const SHOW_FILTERS = [
  { label: "All", value: "" },
  { label: "MapMyMorning", value: "MapMyMorning" },
  { label: "India24", value: "India24" },
  { label: "World24", value: "World24" },
  { label: "MapMyEvening", value: "MapMyEvening" },
];

export default function LiveArchivePage() {
  const { showToast } = useToast();
  const [supabase, setSupabase] = useState<any>(null);

  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedDate, setSelectedDate] = useState<string>("");
  const [selectedShow, setSelectedShow] = useState<string>("");

  useEffect(() => {
    try {
      setSupabase(createClient());
    } catch {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!supabase) return;
    let isActive = true;

    const run = async () => {
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from("videos")
          .select("*, shows(*)")
          .eq("type", "live_archive")
          .order("published_at", { ascending: false })
          .limit(120) as { data: any[] | null; error: any };

        if (error) throw error;

        const mapped: Video[] = (data || []).map((row) => ({
          id: row.id,
          title: row.title,
          slug: row.slug,
          thumbnailUrl: row.thumbnail_url,
          duration: row.duration,
          showId: row.show_id,
          publishedAt: row.published_at,
          description: row.description,
          tags: row.tags,
          views: row.views || 0,
          type: row.type,
          episodeNumber: row.episode_number,
          seasonNumber: row.season_number,
          show: row.shows ? {
            id: row.shows.id,
            name: row.shows.name,
            nameHindi: row.shows.name_hindi,
            time: row.shows.time,
            imageUrl: row.shows.image_url,
            isLive: row.shows.is_live,
          } : undefined,
        }));

        if (isActive) setVideos(mapped);
      } catch (e: any) {
        if (isActive) showToast(e.message || "Failed to load archive", "error");
      } finally {
        if (isActive) setLoading(false);
      }
    };

    run();
    return () => {
      isActive = false;
    };
  }, [showToast, supabase]);

  const minDate = format(subDays(new Date(), 30), "yyyy-MM-dd");
  const maxDate = format(new Date(), "yyyy-MM-dd");

  const filtered = videos.filter((v) => {
    const showOk = !selectedShow || v.show?.name === selectedShow;
    const dateOk = !selectedDate || (v.publishedAt ? isSameDay(parseISO(v.publishedAt), new Date(selectedDate)) : false);
    return showOk && dateOk;
  });

  return (
    <main className="max-w-[1280px] mx-auto px-6 py-12 space-y-10 min-h-screen transition-colors duration-300">
      <div className="space-y-2">
        <h1 className="font-playfair text-4xl md:text-5xl font-black text-ink dark:text-white italic">
          Live Archive
        </h1>
        <p className="text-gray dark:text-gray-lt">
          Watch past broadcasts from the last 30 days.
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-[#1C1C1C] border border-gray-lt/10 dark:border-white/5 rounded-[32px] p-6 md:p-8 shadow-sm flex flex-col lg:flex-row lg:items-center gap-6 justify-between">
        <div className="flex items-center gap-3 text-[11px] font-black uppercase tracking-widest text-gray dark:text-gray-lt">
          <Filter size={16} className="text-red" />
          Filters
        </div>

        <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto">
          <div className="flex items-center gap-3 bg-paper-warm dark:bg-black/30 border border-gray-lt/10 dark:border-white/5 rounded-2xl px-4 py-3 w-full sm:w-auto">
            <Calendar size={16} className="text-red" />
            <input
              type="date"
              min={minDate}
              max={maxDate}
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="bg-transparent outline-none text-sm font-bold text-ink dark:text-white"
            />
            {selectedDate && (
              <button
                onClick={() => setSelectedDate("")}
                className="text-[10px] font-black uppercase tracking-widest text-red"
              >
                Clear
              </button>
            )}
          </div>

          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
            {SHOW_FILTERS.map((f) => (
              <button
                key={f.label}
                onClick={() => setSelectedShow(f.value)}
                className={clsx(
                  "px-5 py-3 rounded-full border text-[11px] font-black uppercase tracking-widest transition-all whitespace-nowrap",
                  selectedShow === f.value
                    ? "bg-ink dark:bg-white text-white dark:text-ink border-ink dark:border-white shadow-sm"
                    : "bg-white dark:bg-[#1C1C1C] text-gray dark:text-gray-lt border-gray-lt/20 dark:border-white/10 hover:border-ink dark:hover:border-white"
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Grid */}
      <div className="space-y-6">
        <SectionHeader title="Past Broadcasts" />

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="bg-white dark:bg-[#1C1C1C] border border-gray-lt/10 dark:border-white/5 rounded-3xl overflow-hidden shadow-sm">
                <div className="aspect-video bg-paper-warm dark:bg-black/30 animate-pulse" />
                <div className="p-6 space-y-3">
                  <div className="h-4 w-3/4 bg-paper-warm dark:bg-black/30 rounded animate-pulse" />
                  <div className="h-3 w-1/2 bg-paper-warm dark:bg-black/30 rounded animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((v) => {
              const dateLabel = v.publishedAt ? format(new Date(v.publishedAt), "MMM d") : "";
              return (
                <div key={v.id} className="bg-white dark:bg-[#1C1C1C] border border-gray-lt/10 dark:border-white/5 rounded-3xl overflow-hidden shadow-sm group">
                  <div className="relative aspect-video bg-ink dark:bg-black">
                    {v.thumbnailUrl && (
                      <Image src={v.thumbnailUrl} alt={v.title} fill className="object-cover opacity-90 group-hover:scale-105 transition-transform duration-700" sizes="(max-width: 768px) 100vw, 360px" />
                    )}
                    <div className="absolute top-3 left-3 bg-black/70 text-white text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full border border-white/10">
                      Live — {dateLabel}
                    </div>
                    {v.duration && (
                      <div className="absolute bottom-3 right-3 bg-black/70 text-white text-[10px] font-black px-2.5 py-1 rounded flex items-center gap-1.5 border border-white/10 uppercase tracking-widest">
                        <Clock size={10} /> {v.duration}
                      </div>
                    )}
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/20">
                      <div className="w-14 h-14 bg-red text-white rounded-full flex items-center justify-center shadow-2xl">
                        <Play size={22} fill="currentColor" className="ml-1" />
                      </div>
                    </div>
                  </div>

                  <div className="p-6 space-y-3">
                    <p className="text-[10px] font-black uppercase tracking-widest text-red">
                      {v.show?.name || "Live"}
                    </p>
                    <h3 className="font-playfair text-xl font-black text-ink dark:text-white group-hover:text-red transition-colors line-clamp-2">
                      {v.title}
                    </h3>
                    <Link
                      href={`/videos/${v.slug}`}
                      className="inline-flex items-center justify-center w-full bg-ink dark:bg-white text-white dark:text-ink font-black uppercase tracking-widest text-[11px] py-3 rounded-2xl hover:bg-red dark:hover:bg-red transition-all shadow-lg"
                    >
                      Watch
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-white dark:bg-[#1C1C1C] border-2 border-dashed border-gray-lt/20 dark:border-white/10 rounded-[32px] p-16 text-center">
            <p className="text-gray dark:text-gray-lt font-medium">No broadcasts found for the selected filters.</p>
          </div>
        )}
      </div>
    </main>
  );
}
