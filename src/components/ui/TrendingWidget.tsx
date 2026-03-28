import { getTrendingArticles } from "@/lib/supabase/queries";
import Link from "next/link";
import clsx from "clsx";

interface TrendingWidgetProps {
  className?: string;
}

export default async function TrendingWidget({ className }: TrendingWidgetProps) {
  const trendingArticles = await getTrendingArticles(5);

  if (trendingArticles.length === 0) return null;

  return (
    <div className={clsx("bg-white dark:bg-[#1C1C1C] border dark:border-white/10 rounded-2xl overflow-hidden shadow-sm transition-colors duration-300", className)}>
      <div className="bg-ink dark:bg-black text-white dark:text-white/90 px-4 py-3 text-[11.5px] font-bold tracking-widest uppercase flex items-center gap-2">
        <span>🔥</span> Trending Today
      </div>
      <div className="divide-y dark:divide-white/5">
        {trendingArticles.map((article, index) => {
          const isHindi = article.lang === 'hi';
          return (
            <Link
              key={article.id}
              href={`/article/${article.slug}`}
              className="flex items-start gap-4 p-4 hover:bg-paper dark:hover:bg-white/5 transition-all group"
            >
              <span className="font-playfair text-[22px] font-black text-paper-warm dark:text-white/5 [-webkit-text-stroke:1px_#B0ADA6] dark:[-webkit-text-stroke:1px_rgba(255,255,255,0.1)] leading-none pt-1">
                {index + 1}
              </span>
              <div className="space-y-1">
                <h4 className={clsx(
                  "text-[13px] font-semibold leading-snug group-hover:text-red transition-colors dark:text-white/90",
                  isHindi ? "font-deva" : "font-playfair"
                )}>
                  {article.title}
                </h4>
                <p className="text-[11px] text-gray-lt dark:text-gray-lt/60">
                  {article.author?.name} • {article.views} views
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
