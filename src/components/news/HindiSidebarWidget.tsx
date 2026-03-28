import Image from "next/image";
import Link from "next/link";
import { Article } from "@/types";
import clsx from "clsx";

interface HindiSidebarWidgetProps {
  articles: Article[];
}

export default function HindiSidebarWidget({ articles }: HindiSidebarWidgetProps) {
  return (
    <div className="bg-white border rounded shadow-sm overflow-hidden">
      <div className="bg-red text-white px-4 py-3 text-[13px] font-bold flex items-center gap-2">
        <span className="text-lg">📰</span> हिंदी में पढ़ें
      </div>
      <div className="divide-y divide-gray-50">
        {articles.map((article) => (
          <Link
            key={article.id}
            href={`/article/${article.slug}`}
            className="flex gap-3 p-3 group hover:bg-paper transition-colors"
          >
            <div className="relative w-[90px] h-[60px] shrink-0 rounded overflow-hidden">
              {article.imageUrl && (
                <Image
                  src={article.imageUrl}
                  alt={article.title}
                  fill
                  className="object-cover group-hover:scale-110 transition-transform duration-500"
                />
              )}
            </div>
            <h4 className="font-deva text-[13px] font-bold leading-snug group-hover:text-red transition-colors line-clamp-2">
              {article.title}
            </h4>
          </Link>
        ))}
      </div>
    </div>
  );
}
