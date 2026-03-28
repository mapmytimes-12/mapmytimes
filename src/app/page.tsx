import {
  getFeaturedArticle,
  getPublishedArticles,
  getArticlesByCategory,
} from "@/lib/api/contentApi";
import { getShows, getVideosByShow } from "@/lib/supabase/queries";
import HeroGrid from "@/components/news/HeroGrid";
import AdBanner from "@/components/ui/AdBanner";
import SectionHeader from "@/components/ui/SectionHeader";
import NewsCard from "@/components/ui/NewsCard";
import TrendingWidget from "@/components/ui/TrendingWidget";
import WeatherWidget from "@/components/ui/WeatherWidget";
import NewsletterWidget from "@/components/ui/NewsletterWidget";
import VideoSection from "@/components/news/VideoSection";
import OpinionCard from "@/components/news/OpinionCard";
import HindiSidebarWidget from "@/components/news/HindiSidebarWidget";
import LiveBadge from "@/components/ui/LiveBadge";
import Image from "next/image";
import Link from "next/link";
import { Metadata } from "next";
import clsx from "clsx";
import type { Article, PageResponse } from "@/types";

export const revalidate = 30; // 30 sec refresh

export const metadata: Metadata = {
  title: "MapMyTimes | India's Voice, Your Story",
  description: "Experience time in a new dimension with our beautifully crafted news portal. Journalism of integrity for India and the world.",
  openGraph: {
    title: "MapMyTimes | India's Voice, Your Story",
    description: "Deep insights into politics, economy, and culture.",
    type: "website",
  },
};

export default async function Home() {
  let featured: Article | null = null;
  let latestPage: PageResponse<Article> | null = null;
  let hindiPage: PageResponse<Article> | null = null;
  let shows: any[] = [];
  let videos: any[] = [];
  let opinionPage: PageResponse<Article> | null = null;

  try {
    const res = await Promise.all([
      getFeaturedArticle(),
      getPublishedArticles(0, 6),
      getPublishedArticles(0, 12),
      getShows(),
      getVideosByShow(),
      getArticlesByCategory("opinion", 0, 3),
    ]);
    featured = (res[0] as Article) || null;
    latestPage = res[1] as PageResponse<Article>;
    hindiPage = res[2] as PageResponse<Article>;
    shows = (res[3] as any[]) || [];
    videos = (res[4] as any[]) || [];
    opinionPage = res[5] as PageResponse<Article>;
  } catch {
    featured = null;
    latestPage = { content: [], totalElements: 0, totalPages: 0, size: 0, number: 0, first: true, last: true };
    hindiPage = { content: [], totalElements: 0, totalPages: 0, size: 0, number: 0, first: true, last: true };
    opinionPage = { content: [], totalElements: 0, totalPages: 0, size: 0, number: 0, first: true, last: true };
    shows = [];
    videos = [];
  }

  const latestNews = latestPage?.content || [];
  const sideHeroArticles = latestNews.slice(0, 3);
  const mainLatestNews = latestNews.slice(0, 6);
  const hindiArticles = (hindiPage?.content || []).filter(
    (a: Article) => a.language === "HI" || a.language === "BOTH"
  ).slice(0, 3);
  const opinionArticles = opinionPage?.content || [];

  return (
    <main className="max-w-[1280px] mx-auto px-6 py-6 space-y-10">
      {/* 1. Hero Grid */}
      {featured && <HeroGrid featured={featured} sideArticles={sideHeroArticles} />}

      {/* 2. Ad Banner */}
      <AdBanner size="leaderboard" />

      {/* 3. Main Content + Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-10">
        {/* MAIN */}
        <div className="space-y-12">
          {/* Latest News */}
          <section>
            <SectionHeader title="Latest News" link="/category/india" />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {mainLatestNews.map((article: Article) => (
                <NewsCard key={article.id} article={article} variant="default" />
              ))}
            </div>
          </section>

          {/* Watch Now */}
          <section>
            <SectionHeader title="Watch Now" className="mt-8" link="/live" />
            <VideoSection videos={videos} />
          </section>

          {/* Opinion & Analysis */}
          <section>
            <SectionHeader title="Opinion & Analysis" className="mt-8" link="/category/opinion" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {opinionArticles.map((article: Article) => (
                <OpinionCard key={article.id} article={article} />
              ))}
            </div>
          </section>
        </div>

        {/* SIDEBAR */}
        <aside className="space-y-8">
          <TrendingWidget />
          <WeatherWidget />
          <HindiSidebarWidget articles={hindiArticles} />
          <NewsletterWidget />
        </aside>
      </div>

      {/* 4. Shows Section (Full Width Breakout) */}
      <section className="relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] w-screen bg-ink py-16 px-6">
        <div className="max-w-[1280px] mx-auto">
          <SectionHeader 
            title="Our Shows" 
            className="text-white border-white/20 !border-b !pb-4 !mb-8" 
            linkLabel="Explore All Shows"
            link="/shows"
          />
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {shows.map((show) => (
              <div 
                key={show.id}
                className="group bg-white/5 border border-white/10 rounded-xl overflow-hidden hover:border-gold hover:-translate-y-1 transition-all duration-300"
              >
                <div className="relative h-[120px]">
                  {show.imageUrl && (
                    <Image
                      src={show.imageUrl}
                      alt={show.name}
                      fill
                      className="object-cover opacity-80 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500"
                    />
                  )}
                  {show.isLive && (
                    <div className="absolute top-2 right-2">
                      <LiveBadge />
                    </div>
                  )}
                </div>
                <div className="p-4 space-y-1">
                  <span className="text-gold text-[10px] font-bold uppercase tracking-widest block">
                    {show.time}
                  </span>
                  <h3 className="text-white font-playfair font-bold text-base group-hover:text-gold transition-colors">
                    {show.name}
                  </h3>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Hindi Section (Full Width Breakout) */}
      <section className="relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] w-screen bg-paper-warm py-16 px-6">
        <div className="max-w-[1280px] mx-auto">
          <SectionHeader 
            title="ख़बरें हिंदी में" 
            titleHindi="Hindi News"
            link="/category/hindi"
            className="!border-ink"
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            {hindiArticles.map((article: Article) => (
              <Link
                key={article.id}
                href={`/article/${article.slug}`}
                className="flex gap-5 group"
              >
                <div className="relative w-[160px] md:w-[200px] aspect-[4/3] shrink-0 rounded-lg overflow-hidden shadow-sm">
                  {article.featureImageUrl && (
                    <Image
                      src={article.featureImageUrl}
                      alt={article.title}
                      fill
                      className="object-cover group-hover:scale-110 transition-transform duration-700"
                    />
                  )}
                </div>
                <div className="flex flex-col justify-center space-y-3">
                  <h3 className="font-deva text-xl md:text-2xl font-bold leading-tight group-hover:text-red transition-colors">
                    {article.title}
                  </h3>
                  <div className="flex items-center gap-3 text-gray-lt text-xs font-medium uppercase tracking-wider">
                    <span>{article.category?.nameHindi || article.category?.name}</span>
                    <span className="w-1 h-1 bg-gray-lt rounded-full" />
                    <span>{article.author?.nameHindi || article.author?.name}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
