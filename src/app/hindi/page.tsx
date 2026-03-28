import { getFeaturedArticle, getPublishedArticles } from "@/lib/api/contentApi";
import HeroGrid from "@/components/news/HeroGrid";
import NewsCard from "@/components/ui/NewsCard";
import SectionHeader from "@/components/ui/SectionHeader";
import TrendingWidget from "@/components/ui/TrendingWidget";
import NewsletterWidget from "@/components/ui/NewsletterWidget";
import Link from "next/link";
import clsx from "clsx";
import { Suspense } from "react";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import type { Article, PageResponse } from "@/types";

const hindiCategories = [
  { name: "राजनीति", slug: "politics" },
  { name: "व्यापार", slug: "business" },
  { name: "खेल", slug: "sports" },
  { name: "विश्व", slug: "world" },
  { name: "मध्यप्रदेश", slug: "madhya-pradesh" },
];

async function HindiContent() {
  let featured: Article | null = null;
  let latestRes: PageResponse<Article> | null = null;
  try {
    const res = await Promise.all([getFeaturedArticle(), getPublishedArticles(0, 12)]);
    featured = (res[0] as Article) || null;
    latestRes = res[1] as PageResponse<Article>;
  } catch {
    featured = null;
    latestRes = { content: [], totalElements: 0, totalPages: 0, size: 0, number: 0, first: true, last: true };
  }

  const latestHindi = ((latestRes as PageResponse<Article>)?.content || []).filter(
    (a) => a.language === "HI" || a.language === "BOTH"
  );
  const mainFeatured = latestHindi[0] || (featured as Article | null);
  const sideArticles = latestHindi.slice(1, 4);
  const gridArticles = latestHindi.slice(4, 10);

  return (
    <main className="max-w-[1280px] mx-auto px-6 py-8 space-y-10">
      {/* Category Filter Row */}
      <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2">
        {hindiCategories.map((cat) => (
          <Link
            key={cat.slug}
            href={`/category/${cat.slug}`}
            className="bg-white dark:bg-[#1C1C1C] border border-gray-lt/20 dark:border-white/10 px-6 py-2 rounded-full text-[14px] font-bold text-gray dark:text-gray-lt hover:border-red hover:text-red transition-all shadow-sm whitespace-nowrap font-deva"
          >
            {cat.name}
          </Link>
        ))}
      </div>

      {/* Hero Section */}
      {mainFeatured && (
        <HeroGrid featured={mainFeatured} sideArticles={sideArticles} />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-10">
        {/* MAIN */}
        <div className="space-y-12">
          <section>
            <SectionHeader title="मुख्य समाचार" titleHindi="Latest News" />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {gridArticles.map((article: Article) => (
                <NewsCard key={article.id} article={article} variant="default" />
              ))}
            </div>
          </section>
        </div>

        {/* SIDEBAR */}
        <aside className="space-y-8 font-deva">
          <TrendingWidget className="font-deva" />
          
          {/* Hindi Newsletter */}
          <div className="bg-paper-warm dark:bg-[#1C1C1C] border border-gray-lt/10 dark:border-white/5 rounded-2xl p-6 shadow-sm">
            <h3 className="font-deva text-2xl font-black text-ink dark:text-white mb-3">
              सुबह की खबरें पाएं
            </h3>
            <p className="text-[14px] text-gray dark:text-gray-lt mb-6 leading-relaxed">
              दिन की शुरुआत करें हमारी चुनिंदा खबरों के साथ, जो सीधे आपके इनबॉक्स में पहुंचेंगी।
            </p>
            <NewsletterWidget className="!border-0 !p-0 !shadow-none !bg-transparent" />
          </div>
        </aside>
      </div>
    </main>
  );
}

export default function HindiPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><LoadingSpinner size="lg" /></div>}>
      <HindiContent />
    </Suspense>
  );
}
