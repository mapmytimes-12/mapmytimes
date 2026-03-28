import Image from "next/image";
import Link from "next/link";
import { Article } from "@/types";

interface HindiSidebarWidgetProps {
  articles: Article[];
}

export default function HindiSidebarWidget({ articles }: HindiSidebarWidgetProps) {
  return (
    <div className="bg-white dark:bg-[#1C1C1C] border border-gray-lt/10 dark:border-white/10 rounded shadow-sm overflow-hidden transition-colors duration-300">
      <div className="bg-red text-white px-4 py-3 text-[13px] font-bold flex items-center gap-2">
        <span className="text-lg">📰</span> हिंदी में पढ़ें
      </div>
      <div className="divide-y divide-gray-50 dark:divide-white/10">
        {articles.map((article) => (
          <Link
            key={article.id}
            href={`/article/${article.slug}`}
            className="flex gap-3 p-3 group hover:bg-paper dark:hover:bg-white/5 transition-colors"
          >
            <div className="relative w-[90px] h-[60px] shrink-0 rounded overflow-hidden">
              {article.featureImageUrl && (
                <Image
                  src={article.featureImageUrl}
                  alt={article.title}
                  fill
                  className="object-cover group-hover:scale-110 transition-transform duration-500"
                />
              )}
            </div>
            <h4 className="font-deva text-[13px] font-bold leading-snug text-ink dark:text-white group-hover:text-red transition-colors line-clamp-2">
              {article.title}
            </h4>
          </Link>
        ))}
      </div>
    </div>
  );
}
