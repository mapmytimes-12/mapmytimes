"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useParams } from "next/navigation";
import clsx from "clsx";
import { format } from "date-fns";
import { Bell, Calendar, Clock } from "lucide-react";

import { createClient } from "@/utils/supabase/client";
import { Show, Video } from "@/types";
import { useToast } from "@/components/ui/Toast";
import SectionHeader from "@/components/ui/SectionHeader";

const DAYS: { key: string; label: string }[] = [
  { key: "mon", label: "Mon" },
  { key: "tue", label: "Tue" },
  { key: "wed", label: "Wed" },
  { key: "thu", label: "Thu" },
  { key: "fri", label: "Fri" },
  { key: "sat", label: "Sat" },
  { key: "sun", label: "Sun" },
];

const TIME_SLOTS = ["7:00 PM", "8:00 PM", "9:00 PM", "10:00 PM"];

function extractTimeSlot(timeText?: string | null) {
  if (!timeText) return null;
  const match = timeText.match(/(\d{1,2}:\d{2}\s*(AM|PM))/i);
  return match ? match[1].toUpperCase() : null;
}

export default function ShowSchedulePage() {
  const { showToast } = useToast();
  const [supabase, setSupabase] = useState<any>(null);
  const params = useParams<{ slug: string }>();
  const slug = params.slug;

  const [show, setShow] = useState<Show | null>(null);
  const [episodes, setEpisodes] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);

  const [subEmail, setSubEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);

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
        const { data: showData, error: showError } = await supabase
          .from("shows")
          .select("*")
          .ilike("name", `%${slug}%`)
          .maybeSingle() as { data: any | null; error: any };

        if (showError) throw showError;
        if (!showData) return;

        const mappedShow: Show = {
          id: showData.id,
          name: showData.name,
          nameHindi: showData.name_hindi,
          time: showData.time,
          imageUrl: showData.image_url,
          isLive: showData.is_live,
        };

        if (!isActive) return;
        setShow(mappedShow);

        const { data: epData, error: epError } = await supabase
          .from("videos")
          .select("*")
          .eq("show_id", showData.id)
          .order("published_at", { ascending: false })
          .limit(30) as { data: any[] | null; error: any };

        if (epError) throw epError;
        const mappedEpisodes: Video[] = (epData || []).map((row) => ({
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
          show: mappedShow,
        }));

        if (isActive) setEpisodes(mappedEpisodes);
      } catch (e: any) {
        if (isActive) showToast(e.message || "Failed to load show schedule", "error");
      } finally {
        if (isActive) setLoading(false);
      }
    };

    run();
    return () => {
      isActive = false;
    };
  }, [showToast, slug, supabase]);

  const setReminder = (episode: Video) => {
    try {
      const key = "show_reminders";
      const existing = JSON.parse(localStorage.getItem(key) || "[]") as any[];
      const item = {
        id: episode.id,
        title: episode.title,
        showId: episode.showId,
        showName: show?.name,
        at: episode.publishedAt,
      };
      const next = [item, ...existing.filter((x) => x.id !== episode.id)].slice(0, 50);
      localStorage.setItem(key, JSON.stringify(next));
      showToast("Reminder saved", "success");
    } catch {
      showToast("Could not save reminder", "error");
    }
  };

  const subscribeToShow = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subEmail.trim() || !show) return;
    setSubmitting(true);
    try {
      localStorage.setItem(`show_subscribed_${show.id}`, "true");
      showToast("Subscribed to show updates!", "success");
      setSubEmail("");
    } catch (err) {
      showToast("Failed to subscribe", "error");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-[1280px] mx-auto px-6 py-16 min-h-screen">
        <div className="bg-white dark:bg-[#1C1C1C] border border-gray-lt/10 dark:border-white/5 rounded-3xl p-10">
          <div className="h-8 w-60 bg-paper-warm dark:bg-black/30 rounded animate-pulse" />
          <div className="h-4 w-96 bg-paper-warm dark:bg-black/30 rounded mt-4 animate-pulse" />
        </div>
      </div>
    );
  }

  if (!show) {
    return (
      <div className="max-w-[1280px] mx-auto px-6 py-16 min-h-screen">
        <div className="bg-white dark:bg-[#1C1C1C] border border-gray-lt/10 dark:border-white/5 rounded-3xl p-16 text-center">
          <p className="text-gray dark:text-gray-lt font-medium">Show not found.</p>
        </div>
      </div>
    );
  }

  const currentDayKey = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"][new Date().getDay()];
  const highlightTime = extractTimeSlot(show.time);

  const upcoming = episodes.slice(0, 10);

  return (
    <main className="max-w-[1280px] mx-auto px-6 py-10 space-y-14 min-h-screen transition-colors duration-300">
      {/* Show header */}
      <div className="relative overflow-hidden rounded-[32px] bg-ink dark:bg-black border border-gray-lt/10 dark:border-white/5 shadow-2xl">
        <div className="relative h-[260px] md:h-[320px]">
          {show.imageUrl && (
            <Image
              src={show.imageUrl}
              alt={show.name}
              fill
              className="object-cover opacity-60"
              priority
              sizes="100vw"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />
          <div className="absolute bottom-0 left-0 w-full p-8 md:p-12 space-y-3">
            <p className="text-[10px] font-black uppercase tracking-widest text-gold">Show Schedule</p>
            <h1 className="font-playfair text-4xl md:text-6xl font-black text-white italic leading-none">
              {show.name}
            </h1>
            <p className="text-white/70 text-sm max-w-2xl">
              Weekly programming grid and upcoming episodes for {show.name}. Set reminders and subscribe for updates.
            </p>
          </div>
        </div>
      </div>

      {/* Weekly schedule table */}
      <div className="space-y-6">
        <SectionHeader title="Weekly Schedule" />
        <div className="bg-white dark:bg-[#1C1C1C] border border-gray-lt/10 dark:border-white/5 rounded-[32px] overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-[900px] w-full text-left">
              <thead>
                <tr className="bg-paper-warm dark:bg-black/30 border-b border-gray-lt/10 dark:border-white/5">
                  <th className="px-6 py-4 text-[10px] font-black uppercase tracking-[0.2em] text-gray dark:text-gray-lt">Time</th>
                  {DAYS.map((d) => (
                    <th key={d.key} className="px-6 py-4 text-[10px] font-black uppercase tracking-[0.2em] text-gray dark:text-gray-lt">
                      {d.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-lt/5 dark:divide-white/5">
                {TIME_SLOTS.map((slot, rowIdx) => (
                  <tr key={slot} className="hover:bg-paper-warm/20 dark:hover:bg-white/5 transition-colors">
                    <td className="px-6 py-5 text-xs font-black text-ink dark:text-white uppercase tracking-widest whitespace-nowrap">
                      {slot}
                    </td>
                    {DAYS.map((d, colIdx) => {
                      const ep = episodes[(rowIdx * DAYS.length + colIdx) % Math.max(episodes.length, 1)];
                      const isCurrent = d.key === currentDayKey && highlightTime && highlightTime === slot;
                      return (
                        <td
                          key={d.key}
                          className={clsx(
                            "px-6 py-5 align-top",
                            isCurrent && "bg-red text-white"
                          )}
                        >
                          <div className={clsx("space-y-1", isCurrent ? "text-white" : "text-ink dark:text-white")}>
                            <p className={clsx("text-sm font-black leading-snug", !isCurrent && "text-ink dark:text-white")}>
                              {ep?.title || "Episode"}
                            </p>
                            <p className={clsx("text-[12px] font-bold", isCurrent ? "text-white/80" : "text-gray dark:text-gray-lt")}>
                              {slot}
                            </p>
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Upcoming episodes list */}
      <div className="space-y-6">
        <SectionHeader title="Upcoming Episodes" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {upcoming.map((ep) => (
            <div key={ep.id} className="bg-white dark:bg-[#1C1C1C] border border-gray-lt/10 dark:border-white/5 rounded-3xl p-6 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 text-[11px] font-black uppercase tracking-widest text-gray dark:text-gray-lt">
                  <span className="flex items-center gap-1.5">
                    <Calendar size={12} className="text-red" />
                    {ep.publishedAt ? format(new Date(ep.publishedAt), "MMM d, yyyy") : "TBA"}
                  </span>
                  <span className="text-gray-lt/40">•</span>
                  <span className="flex items-center gap-1.5">
                    <Clock size={12} className="text-red" />
                    {highlightTime || "TBA"}
                  </span>
                </div>
                <button
                  onClick={() => setReminder(ep)}
                  className="bg-paper-warm dark:bg-white/5 border border-gray-lt/10 dark:border-white/5 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest text-ink dark:text-white hover:bg-red hover:text-white transition-all flex items-center gap-2"
                >
                  <Bell size={14} /> Set Reminder
                </button>
              </div>
              <h3 className="font-playfair text-xl font-black text-ink dark:text-white line-clamp-2">
                {ep.title}
              </h3>
              <p className="text-[13px] text-gray dark:text-gray-lt leading-relaxed line-clamp-2">
                {ep.description || "Episode description will be updated soon."}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Subscribe */}
      <div className="bg-ink dark:bg-black text-white rounded-[32px] p-10 md:p-12 border border-white/5 shadow-2xl">
        <div className="max-w-3xl space-y-4">
          <h2 className="font-playfair text-3xl md:text-4xl font-black italic">
            Subscribe to Show Updates
          </h2>
          <p className="text-white/70 text-sm leading-relaxed">
            Get episode reminders and behind-the-scenes updates for {show.name} delivered to your inbox.
          </p>
          <form onSubmit={subscribeToShow} className="flex flex-col sm:flex-row gap-3 pt-2">
            <input
              type="email"
              value={subEmail}
              onChange={(e) => setSubEmail(e.target.value)}
              placeholder="your@email.com"
              className="flex-1 bg-white/10 border border-white/20 rounded-2xl px-5 py-4 text-sm outline-none focus:border-red transition-all"
              required
            />
            <button
              type="submit"
              disabled={submitting}
              className="bg-red text-white px-8 py-4 rounded-2xl text-[11px] font-black uppercase tracking-widest hover:bg-red-dark transition-all shadow-lg shadow-red/20 disabled:opacity-60"
            >
              Subscribe
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
