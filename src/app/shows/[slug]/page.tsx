import { getShowBySlug, getVideosByShow } from "@/lib/supabase/queries";
import { notFound } from "next/navigation";
import Image from "next/image";
import LiveBadge from "@/components/ui/LiveBadge";
import ShowTabs from "@/components/news/ShowTabs";
import VideoCard from "@/components/news/VideoCard";
import { Clock, Globe, Twitter, Youtube, Instagram } from "lucide-react";

interface ShowPageProps {
  params: {
    slug: string;
  };
}

export default async function ShowPage({ params }: ShowPageProps) {
  const show = await getShowBySlug(params.slug);

  if (!show) {
    notFound();
  }

  const episodes = await getVideosByShow(show.id);

  return (
    <main className="space-y-0">
      {/* HERO BANNER */}
      <div className="relative h-[400px] md:h-[500px] bg-ink overflow-hidden">
        {show.imageUrl && (
          <Image 
            src={show.imageUrl} 
            alt={show.name} 
            fill 
            className="object-cover opacity-50"
            priority
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/20 to-transparent" />
        
        <div className="absolute inset-0 flex items-end">
          <div className="max-w-[1280px] mx-auto px-6 pb-16 w-full space-y-6">
            <div className="flex items-center gap-4">
              <span className="bg-red text-paper text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded shadow-lg">Original Show</span>
              {show.isLive && <LiveBadge />}
            </div>
            <div className="space-y-2">
              <h1 className="font-playfair text-5xl md:text-7xl font-black text-paper italic leading-none">{show.name}</h1>
              {show.nameHindi && <p className="font-deva text-2xl md:text-3xl text-paper/60">{show.nameHindi}</p>}
            </div>
            <div className="flex items-center gap-6 text-paper/80 text-xs font-black uppercase tracking-[0.2em]">
              <span className="flex items-center gap-2"><Clock size={16} className="text-red" /> {show.time || 'Daily 9:00 PM'}</span>
              <span className="flex items-center gap-2"><Globe size={16} className="text-red" /> Ground Reports</span>
            </div>
          </div>
        </div>
      </div>

      {/* CONTENT AREA */}
      <div className="max-w-[1280px] mx-auto px-6 py-16">
        <ShowTabs 
          episodes={
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {episodes.length > 0 ? (
                episodes.map((episode) => (
                  <VideoCard key={episode.id} video={episode} />
                ))
              ) : (
                <div className="col-span-full py-20 text-center border-2 border-dashed border-gray-lt/20 rounded-3xl">
                  <p className="text-gray font-medium">No episodes found for this show yet.</p>
                </div>
              )}
            </div>
          }
          about={
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_350px] gap-16">
              <div className="space-y-8">
                <div className="space-y-4">
                  <h3 className="font-playfair text-3xl font-black text-ink italic">About {show.name}</h3>
                  <div className="prose max-w-none text-gray leading-relaxed text-lg">
                    <p>
                      Launched in 2024, {show.name} has quickly become MapMyTimes' flagship analytical program. 
                      Focused on the socio-economic landscape of Tier 2 India, the show provides a deep dive 
                      into stories that often miss the mainstream spotlight.
                    </p>
                    <p>
                      Each episode features exclusive ground reports, data-driven analysis, and insightful 
                      conversations with experts and community leaders. Our mission is to bridge the gap 
                      between policy and people.
                    </p>
                  </div>
                </div>
                
                <div className="pt-8 border-t border-gray-lt/10">
                  <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-gray mb-6">Host Profiles</h4>
                  <div className="flex flex-wrap gap-8">
                    {[1, 2].map((i) => (
                      <div key={i} className="flex items-center gap-4 group">
                        <div className="w-16 h-16 rounded-full bg-paper-warm border-2 border-paper shadow-sm overflow-hidden grayscale group-hover:grayscale-0 transition-all">
                          <Image src={`/images/host-${i}.jpg`} alt="Host" width={64} height={64} className="object-cover" />
                        </div>
                        <div>
                          <span className="block text-sm font-black text-ink uppercase">Vikram Aditya</span>
                          <span className="text-[10px] font-bold text-red uppercase tracking-widest">Lead Anchor</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <aside className="bg-paper-warm p-8 rounded-3xl space-y-8 border border-gray-lt/10">
                <div className="space-y-4">
                  <h4 className="text-xs font-black uppercase tracking-widest text-ink">Connect with the Show</h4>
                  <div className="flex gap-3">
                    {[Twitter, Youtube, Instagram].map((Icon, i) => (
                      <button key={i} className="w-10 h-10 rounded-full bg-paper flex items-center justify-center text-ink hover:bg-red hover:text-paper transition-all shadow-sm">
                        <Icon size={18} />
                      </button>
                    ))}
                  </div>
                </div>
                <div className="space-y-4 pt-8 border-t border-gray-lt/10 text-center">
                  <p className="text-[11px] font-bold text-gray leading-relaxed uppercase tracking-wider">
                    Join our WhatsApp channel for live updates and behind-the-scenes content.
                  </p>
                  <button className="w-full bg-red text-paper font-black uppercase tracking-widest py-3 rounded-xl hover:bg-ink transition-all shadow-lg shadow-red/20 text-xs">
                    Join Community
                  </button>
                </div>
              </aside>
            </div>
          }
          schedule={
            <div className="bg-paper border border-gray-lt/10 rounded-3xl overflow-hidden shadow-sm">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-paper-warm border-b border-gray-lt/10 text-[10px] font-black uppercase tracking-[0.2em] text-gray">
                    <th className="px-8 py-4">Day</th>
                    <th className="px-8 py-4">Time (IST)</th>
                    <th className="px-8 py-4">Segment</th>
                    <th className="px-8 py-4">Format</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-lt/5">
                  {[
                    { day: 'Monday', time: '9:00 PM', segment: 'Politics Deep-Dive', format: 'Panel Discussion' },
                    { day: 'Tuesday', time: '9:00 PM', segment: 'Economic Outlook', format: 'Expert Interview' },
                    { day: 'Wednesday', time: '9:00 PM', segment: 'Social Impact', format: 'Ground Report' },
                    { day: 'Thursday', time: '9:00 PM', segment: 'Tech in Tier 2', format: 'Documentary' },
                    { day: 'Friday', time: '9:00 PM', segment: 'Weekly Wrap', format: 'Analytical Review' },
                  ].map((row, i) => (
                    <tr key={i} className="hover:bg-paper-warm/30 transition-colors">
                      <td className="px-8 py-5 text-sm font-black text-ink uppercase tracking-tight">{row.day}</td>
                      <td className="px-8 py-5 text-xs font-bold text-red">{row.time}</td>
                      <td className="px-8 py-5 text-sm font-medium text-gray">{row.segment}</td>
                      <td className="px-8 py-5">
                        <span className="text-[9px] font-black uppercase tracking-widest bg-paper-warm px-2 py-1 rounded text-gray border border-gray-lt/20">
                          {row.format}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          }
        />
      </div>
    </main>
  );
}
