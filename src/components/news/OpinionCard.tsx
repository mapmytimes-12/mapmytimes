import Image from "next/image";
import { Article } from "@/types";
import clsx from "clsx";

interface OpinionCardProps {
  article: Article;
}

export default function OpinionCard({ article }: OpinionCardProps) {
  const isHindi = article.language === "HI";

  return (
    <div className="bg-white dark:bg-[#1C1C1C] border border-gray-lt/20 dark:border-white/10 rounded-xl p-6 relative overflow-hidden group hover:shadow-lg dark:hover:shadow-black/30 transition-all">
      {/* Decorative Quote Mark */}
      <span className="absolute top-2 right-4 font-playfair text-[72px] text-red/15 leading-none select-none">
        "
      </span>

      <div className="relative z-10 flex flex-col h-full">
        {/* Author Info */}
        <div className="flex items-center gap-3 mb-5">
          <div className="relative w-10 h-10 rounded-full overflow-hidden border border-gray-lt/20">
            {article.author?.avatarUrl ? (
              <Image
                src={article.author.avatarUrl}
                alt={article.author.name}
                fill
                className="object-cover"
              />
            ) : (
              <div className="w-full h-full bg-paper dark:bg-[#141414] flex items-center justify-center text-red font-bold text-sm">
                {article.author?.name?.charAt(0)}
              </div>
            )}
          </div>
          <div>
            <h4 className="text-[13px] font-bold text-ink dark:text-white leading-none">
              {article.author?.name}
            </h4>
            <p className="text-[11px] text-gray-lt dark:text-white/40 mt-1 uppercase tracking-wider font-medium">
              {article.author?.role || "Columnist"}
            </p>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 space-y-3">
          <h3 className={clsx(
            "text-[17px] font-bold leading-tight group-hover:text-red transition-colors text-ink dark:text-white",
            isHindi ? "font-deva" : "font-playfair"
          )}>
            {article.title}
          </h3>
          <p className="text-[13px] text-gray dark:text-[#B0ADA6] line-clamp-3 leading-relaxed">
            {article.excerpt}
          </p>
        </div>
      </div>
    </div>
  );
}
