import type { Article } from "@/types";
import { getBreakingArticles } from "@/lib/api/contentApi";
import TickerTrack from './TickerTrack';

export default async function BreakingTicker() {
  let headlines: string[] = [];
  try {
    const articles = (await getBreakingArticles()) as Article[];
    headlines = (articles || []).map((a) => a.title);
  } catch {
    headlines = ["MapMyTimes — Breaking news 24x7", "India ki awaaz, aapki khabar"];
  }
  const doubled = [...headlines, ...headlines]; // seamless loop

  return (
    <div className="sticky top-0 z-50 flex items-center h-9 bg-red dark:bg-red-dark overflow-hidden w-full transition-colors duration-300">
      {/* LEFT LABEL */}
      <div className="flex items-center gap-2 bg-ink dark:bg-black h-full px-4 flex-shrink-0 relative z-10">
        <span className="w-[7px] h-[7px] bg-red rounded-full animate-[blink_1s_infinite]" />
        <span className="hidden xs:inline text-white text-[11px] font-bold tracking-[0.12em] uppercase whitespace-nowrap">
          Breaking
        </span>
        {/* Arrow chevron */}
        <div className="absolute right-0 translate-x-full top-0 border-t-[18px] border-b-[18px] border-l-[12px] border-t-transparent border-b-transparent border-l-ink" />
      </div>

      {/* SCROLLING TRACK */}
      <TickerTrack>
        {doubled.map((headline, i) => (
          <span key={i} className="pr-16 text-white text-[11px] md:text-[12.5px] font-semibold tracking-[0.02em] flex items-center">
            <span className="text-gold text-[10px] mr-2 shrink-0">◆</span>
            {headline}
          </span>
        ))}
      </TickerTrack>
    </div>
  );
}
