import Image from "next/image";
import Link from "next/link";
import { Article } from "@/types";
import CategoryBadge from "@/components/ui/CategoryBadge";
import { format } from "date-fns";
import clsx from "clsx";

interface HeroGridProps {
  featured: Article;
  sideArticles: Article[];
}

export default function HeroGrid({ featured, sideArticles }: HeroGridProps) {
  const featuredDate = featured.publishedAt 
    ? format(new Date(featured.publishedAt), "MMMM d, yyyy") 
    : "";

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] grid-rows-[auto_auto] lg:grid-rows-1 gap-px bg-gray-lt/20 dark:bg-white/10 border-y border-gray-lt/20 dark:border-white/10 transition-colors duration-300">
      {/* Left: Featured (Main Hero) */}
      <Link 
        href={`/article/${featured.slug}`}
        className="relative group overflow-hidden h-[400px] lg:h-[520px] bg-ink dark:bg-black"
      >
        {featured.featureImageUrl && (
          <Image
            src={featured.featureImageUrl}
            alt={featured.title}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-700 opacity-90"
            priority
            sizes="(max-width: 1024px) 100vw, 940px"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
        <div className="absolute bottom-0 p-6 lg:p-10 space-y-4 w-full">
          {featured.category && (
            <CategoryBadge category={featured.category.name} className="!bg-red !text-white" />
          )}
          <h1 className={clsx(
            "text-2xl lg:text-[32px] font-black text-white leading-tight max-w-3xl",
            featured.language === "HI" ? "font-deva" : "font-playfair"
          )}>
            {featured.language === "HI" ? featured.titleHindi || featured.title : featured.title}
          </h1>
          <div className="flex items-center gap-3 text-white/65 text-xs font-medium">
            <span>{featured.author?.name}</span>
            <span className="w-1 h-1 bg-white/40 rounded-full" />
            <span>{featuredDate}</span>
          </div>
        </div>
      </Link>

      {/* Right: Side Articles */}
      <div className="flex flex-col bg-gray-lt/20 dark:bg-white/10 gap-px lg:h-[520px]">
        {sideArticles.slice(0, 3).map((article, index) => (
          <Link
            key={article.id}
            href={`/article/${article.slug}`}
            className="flex bg-white dark:bg-[#1C1C1C] h-full lg:h-[calc(520px/3)] group hover:bg-paper dark:hover:bg-[#252525] transition-colors overflow-hidden"
          >
            <div className="relative w-[120px] h-full shrink-0">
              {article.featureImageUrl && (
                <Image
                  src={article.featureImageUrl}
                  alt={article.title}
                  fill
                  className="object-cover group-hover:scale-110 transition-transform duration-500"
                  sizes="120px"
                />
              )}
            </div>
            <div className="p-4 flex flex-col justify-center gap-1.5 flex-1">
              {article.category && (
                <span className="text-[10px] font-bold text-red uppercase tracking-wider">
                  {article.category.name}
                </span>
              )}
              <h3 className={clsx(
                "text-[14.5px] font-bold leading-snug line-clamp-2 group-hover:text-red transition-colors dark:text-white/90",
                article.language === "HI" ? "font-deva" : "font-playfair"
              )}>
                {article.language === "HI" ? article.titleHindi || article.title : article.title}
              </h3>
              <span className="text-[11px] text-gray-lt dark:text-gray-lt">
                {article.publishedAt ? format(new Date(article.publishedAt), "h:mm a") : ""}
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
