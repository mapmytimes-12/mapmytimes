import Image from "next/image";
import Link from "next/link";
import { Article } from "@/types";
import CategoryBadge from "./CategoryBadge";
import VerdictBadge from "./VerdictBadge";
import SaveButton from "./SaveButton";
import clsx from "clsx";
import { format } from "date-fns";

interface NewsCardProps {
  article: Article;
  variant?: 'default' | 'wide' | 'mini' | 'featured';
  className?: string;
  showVerdict?: boolean;
}

export default function NewsCard({ 
  article, 
  variant = 'default',
  className,
  showVerdict = false
}: NewsCardProps) {
  const isHindi = article.lang === 'hi';
  const formattedDate = article.publishedAt 
    ? format(new Date(article.publishedAt), "MMM d, yyyy") 
    : "";

  if (variant === 'mini') {
    return (
      <div className={clsx("border-b dark:border-white/10 py-3 group relative", className)}>
        <Link 
          href={`/article/${article.slug}`}
          className="block pr-10"
        >
          <div className="space-y-2">
            {article.category && (
              <CategoryBadge category={article.category.name} variant="outline" />
            )}
            <h3 className={clsx(
              "text-[15px] font-bold leading-snug group-hover:text-red transition-colors dark:text-white/90",
              isHindi ? "font-deva" : "font-playfair"
            )}>
              {article.title}
            </h3>
            <div className="text-[11px] text-gray-lt dark:text-gray-lt/60 flex items-center gap-2">
              <span>{article.author?.name}</span>
              <span className="w-1 h-1 bg-gray-lt dark:bg-gray-lt/30 rounded-full" />
              <span>{formattedDate}</span>
            </div>
          </div>
        </Link>
        <SaveButton 
          articleId={article.id} 
          className="absolute right-0 top-1/2 -translate-y-1/2 scale-75"
        />
      </div>
    );
  }

  if (variant === 'wide') {
    return (
      <div className={clsx(
        "flex flex-col sm:flex-row gap-4 bg-white dark:bg-[#1C1C1C] rounded-2xl border border-gray-100 dark:border-white/10 overflow-hidden hover:shadow-xl dark:hover:shadow-black/30 transition-all group relative",
        className
      )}>
        <Link 
          href={`/article/${article.slug}`}
          className="flex flex-col sm:flex-row gap-4 w-full"
        >
          <div className="relative w-full sm:w-[240px] h-48 shrink-0 overflow-hidden">
            {article.imageUrl && (
              <Image
                src={article.imageUrl}
                alt={article.title}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-500"
                sizes="(max-width: 640px) 100vw, 240px"
              />
            )}
            {showVerdict && article.verdict && (
              <VerdictBadge verdict={article.verdict} className="absolute top-3 left-3 z-10" />
            )}
          </div>
          <div className="p-5 flex flex-col justify-between flex-1">
            <div className="space-y-3">
              {article.category && (
                <CategoryBadge category={article.category.name} />
              )}
              <h3 className={clsx(
                "text-xl font-bold leading-tight group-hover:text-red transition-colors text-ink dark:text-white",
                isHindi ? "font-deva" : "font-playfair"
              )}>
                {article.title}
              </h3>
              <p className="text-[13px] text-gray dark:text-[#B0ADA6] line-clamp-2 leading-relaxed">
                {article.excerpt}
              </p>
            </div>
            <div className="mt-4 pt-4 border-t border-gray-100 dark:border-white/10 text-[11px] text-gray-lt dark:text-white/40 flex items-center gap-2">
              <span className="font-bold uppercase tracking-wider">{article.author?.name}</span>
              <span className="w-1 h-1 bg-gray-lt dark:bg-gray-lt/30 rounded-full" />
              <span>{formattedDate}</span>
            </div>
          </div>
        </Link>
        <SaveButton 
          articleId={article.id} 
          className="absolute top-3 right-3 z-20 shadow-xl"
        />
      </div>
    );
  }

  if (variant === 'featured') {
    return (
      <div className={clsx(
        "relative overflow-hidden group block h-[450px] sm:h-[550px] rounded-[32px] bg-ink dark:bg-black",
        className
      )}>
        <Link 
          href={`/article/${article.slug}`}
          className="block w-full h-full"
        >
          <div className="absolute inset-0">
            {article.imageUrl && (
              <Image
                src={article.imageUrl}
                alt={article.title}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-700 opacity-80"
                sizes="(max-width: 1280px) 100vw, 1200px"
                priority
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
          </div>
          <div className="absolute bottom-0 p-8 sm:p-12 space-y-4 w-full">
            {article.category && (
              <CategoryBadge category={article.category.name} className="!bg-red !text-white" />
            )}
            <h2 className={clsx(
              "text-3xl sm:text-4xl lg:text-5xl font-black text-white leading-tight max-w-4xl",
              isHindi ? "font-deva" : "font-playfair"
            )}>
              {article.title}
            </h2>
            <p className="text-white/80 text-sm sm:text-base line-clamp-2 max-w-2xl font-medium">
              {article.excerpt}
            </p>
            <div className="pt-2 text-[11px] sm:text-xs text-white/60 font-bold uppercase tracking-[0.2em] flex items-center gap-3">
              <span>{article.author?.name}</span>
              <span className="w-1.5 h-1.5 bg-red rounded-full" />
              <span>{formattedDate}</span>
            </div>
          </div>
        </Link>
        <SaveButton 
          articleId={article.id} 
          className="absolute top-6 right-6 z-20 shadow-2xl !bg-white/10 !text-white hover:!bg-white/20 backdrop-blur-md"
        />
      </div>
    );
  }

  // Default variant
  return (
    <div className={clsx(
      "bg-white dark:bg-[#1C1C1C] rounded-[24px] border border-gray-100 dark:border-white/10 overflow-hidden hover:-translate-y-1 hover:shadow-2xl dark:hover:shadow-black/30 transition-all group block relative",
      className
    )}>
      <Link 
        href={`/article/${article.slug}`}
        className="block w-full"
      >
        <div className="relative h-48 sm:h-52 overflow-hidden">
          {article.imageUrl && (
            <Image
              src={article.imageUrl}
              alt={article.title}
              fill
              className="object-cover group-hover:scale-110 transition-transform duration-700"
              sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
            />
          )}
        </div>
        <div className="p-6 space-y-4">
          {article.category && (
            <CategoryBadge category={article.category.name} />
          )}
          <h3 className={clsx(
            "text-[17px] font-bold leading-snug group-hover:text-red transition-colors text-ink dark:text-white",
            isHindi ? "font-deva" : "font-playfair"
          )}>
            {article.title}
          </h3>
          <p className="text-[12.5px] text-gray dark:text-[#B0ADA6] line-clamp-2 leading-relaxed">
            {article.excerpt}
          </p>
          <div className="pt-4 border-t border-gray-100 dark:border-white/10 text-[11px] text-gray-lt dark:text-white/40 flex items-center gap-2 font-bold uppercase tracking-wider">
            <span>{article.author?.name}</span>
            <span className="w-1 h-1 bg-gray-lt dark:bg-gray-lt/30 rounded-full" />
            <span>{formattedDate}</span>
          </div>
        </div>
      </Link>
      <SaveButton 
        articleId={article.id} 
        className="absolute top-3 right-3 z-20 shadow-lg"
      />
    </div>
  );
}
