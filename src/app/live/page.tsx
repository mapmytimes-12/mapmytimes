import { getLiveShow, getShows } from "@/lib/supabase/queries";
import LiveBadge from "@/components/ui/LiveBadge";
import LiveChat from "@/components/news/LiveChat";
import { Play, Calendar, Users, Share2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { Suspense } from "react";
import LoadingSpinner from "@/components/ui/LoadingSpinner";

async function LiveContent() {
  const liveShow = await getLiveShow();
  const shows = await getShows();

  return (
    <main className="max-w-[1400px] mx-auto px-6 py-10 min-h-screen">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* PLAYER & CONTENT COLUMN */}
        <div className="flex-1 space-y-8">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <h1 className="font-playfair text-3xl font-black text-ink dark:text-white uppercase tracking-tight">
                MapMyTimes <span className="text-red">Live</span>
              </h1>
              <LiveBadge />
            </div>
            <div className="flex items-center gap-4">
              <button className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-gray dark:text-gray-lt hover:text-red transition-colors">
                <Share2 size={16} /> Share
              </button>
            </div>
          </div>

          {/* Player Area */}
          <div className="relative aspect-video bg-ink dark:bg-black rounded-[32px] overflow-hidden shadow-2xl group cursor-pointer border-4 border-ink dark:border-black">
            {/* Background Placeholder / Poster */}
            {liveShow?.imageUrl && (
              <Image 
                src={liveShow.imageUrl} 
                alt="Live Stream" 
                fill 
                className="object-cover opacity-40 grayscale group-hover:scale-105 transition-transform duration-700"
                sizes="100vw"
              />
            )}
            
            {/* Center Play UI */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-20 h-20 bg-red text-paper rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(217,35,27,0.5)] group-hover:scale-110 transition-transform">
                <Play size={32} fill="currentColor" className="ml-1" />
              </div>
            </div>

            {/* Overlay Info */}
            <div className="absolute bottom-0 left-0 w-full p-8 bg-gradient-to-t from-ink/90 to-transparent">
              <div className="flex items-center gap-3 mb-2">
                <span className="bg-red text-paper text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded">Now Playing</span>
                <h2 className="text-paper font-playfair text-2xl font-black italic">{liveShow?.name || 'Breaking News Update'}</h2>
              </div>
              <div className="flex items-center gap-6 text-paper/60 text-xs font-bold uppercase tracking-widest">
                <span className="flex items-center gap-1.5"><Users size={14} /> 12,450 Watching</span>
                <span className="flex items-center gap-1.5"><Calendar size={14} /> Daily 9:00 PM</span>
              </div>
            </div>
          </div>

          {/* Show Info Card */}
          <div className="bg-paper dark:bg-[#1C1C1C] p-8 rounded-[32px] border border-gray-lt/10 dark:border-white/5 shadow-sm flex flex-col md:flex-row gap-8 items-start">
            <div className="relative w-full md:w-48 aspect-video md:aspect-square rounded-2xl overflow-hidden border-2 border-paper-warm dark:border-white/10 shrink-0">
              <Image 
                src={liveShow?.imageUrl || '/images/show-placeholder.jpg'} 
                alt={liveShow?.name || 'Show'} 
                fill 
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 192px"
              />
            </div>
            <div className="space-y-4">
              <div className="space-y-1">
                <h3 className="font-playfair text-2xl font-black text-ink dark:text-white italic">{liveShow?.name || 'Newsroom Live'}</h3>
                <p className="text-red font-bold uppercase tracking-widest text-[11px]">{liveShow?.time || 'Mon-Fri 9:00 PM'}</p>
              </div>
              <p className="text-gray dark:text-gray-lt text-[15px] leading-relaxed max-w-2xl">
                Comprehensive analysis of the day's top stories from Tier 2 India. Our journalists bring you exclusive ground reports and expert opinions on politics, economy, and social issues.
              </p>
              <div className="flex gap-4 pt-2">
                <button className="bg-ink dark:bg-red text-paper px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-red dark:hover:bg-red-dark transition-all shadow-lg">Show Details</button>
                <button className="border border-gray-lt/30 dark:border-white/10 px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-paper-warm dark:hover:bg-white/5 transition-all text-gray dark:text-gray-lt">Schedule</button>
              </div>
            </div>
          </div>
        </div>

        {/* SIDEBAR COLUMN */}
        <aside className="w-full lg:w-[320px] flex flex-col gap-8 h-auto lg:h-[calc(100vh-160px)] lg:sticky lg:top-28">
          {/* Live Chat */}
          <div className="flex-1 min-h-[400px]">
            <LiveChat />
          </div>

          {/* Schedule Sidebar */}
          <div className="bg-ink dark:bg-black text-paper p-6 rounded-[32px] space-y-6 shadow-xl">
            <h3 className="text-xs font-black uppercase tracking-[0.2em] text-paper/40 border-b border-paper/10 pb-4">Up Next Today</h3>
            <div className="space-y-4">
              {shows.filter(s => s.id !== liveShow?.id).slice(0, 4).map((show) => (
                <div key={show.id} className="flex gap-4 group cursor-pointer">
                  <div className="relative w-16 h-12 rounded-xl overflow-hidden shrink-0">
                    {show.imageUrl && <Image src={show.imageUrl} alt={show.name} fill className="object-cover group-hover:scale-110 transition-transform duration-500" sizes="64px" />}
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-black text-red uppercase tracking-widest">{show.time}</p>
                    <h4 className="text-sm font-bold text-paper/90 group-hover:text-red transition-colors line-clamp-1">{show.name}</h4>
                  </div>
                </div>
              ))}
            </div>
            <Link href="/videos" className="block text-center text-[10px] font-black uppercase tracking-[0.2em] text-gold hover:text-paper transition-colors pt-2">
              View Full Schedule →
            </Link>
          </div>
        </aside>
      </div>
    </main>
  );
}

export default function LivePage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><LoadingSpinner size="lg" /></div>}>
      <LiveContent />
    </Suspense>
  );
}
