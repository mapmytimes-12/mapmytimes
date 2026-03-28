import { getArticleBySlug, getPublishedArticles } from "@/lib/api/contentApi";
import { notFound } from "next/navigation";
import Image from "next/image";
import { format } from "date-fns";
import CategoryBadge from "@/components/ui/CategoryBadge";
import ShareBar from "@/components/news/ShareBar";
import SaveButton from "@/components/ui/SaveButton";
import ArticleClient from "@/components/article/ArticleClient";
import NewsCard from "@/components/ui/NewsCard";
import SectionHeader from "@/components/ui/SectionHeader";
import TrendingWidget from "@/components/ui/TrendingWidget";
import { Metadata } from "next";
import TrackArticleView from "@/components/news/TrackArticleView";
import type { Article, PageResponse } from "@/types";

export const revalidate = 300; // 5 min refresh

interface ArticlePageProps {
  params: {
    slug: string;
  };
}

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  const article = (await getArticleBySlug(params.slug)) as Article | null;
  if (!article) return { title: "Article Not Found" };

  return {
    title: article.title,
    description: article.excerpt || "",
    openGraph: {
      title: article.title,
      description: article.excerpt || "",
      images: [article.featureImageUrl || "/og-image.jpg"],
    },
  };
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const article = (await getArticleBySlug(params.slug)) as Article | null;

  if (!article) {
    notFound();
  }

  const relatedRes = (await getPublishedArticles(0, 3)) as PageResponse<Article>;
  const related = relatedRes?.content || [];

  return (
    <main className="max-w-[1280px] mx-auto px-6 py-10 min-h-screen transition-colors duration-300">
      <TrackArticleView articleId={article.id} />
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-12">
        {/* ARTICLE COLUMN */}
        <article className="space-y-8">
          {/* Header */}
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <CategoryBadge category={article.category?.name || 'News'} />
              <span className="text-[11px] font-bold text-gray dark:text-gray-lt uppercase tracking-widest">
                {article.publishedAt ? format(new Date(article.publishedAt), "MMMM d, yyyy") : ''}
              </span>
            </div>
            
            <h1 className={`font-playfair text-4xl md:text-5xl lg:text-6xl font-black text-ink dark:text-white leading-[1.1] ${article.language === "HI" ? "font-deva" : ""}`}>
              {article.language === "HI" ? article.titleHindi || article.title : article.title}
            </h1>

            {article.excerpt && (
              <p className="text-xl text-gray dark:text-gray-lt font-dm leading-relaxed italic border-l-4 border-red pl-6">
                {article.excerpt}
              </p>
            )}

            <div className="flex items-center justify-between py-6 border-y border-gray-lt/10 dark:border-white/5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gray-100 dark:bg-white/10 border border-gray-200 dark:border-white/5 flex items-center justify-center font-bold text-gray-600 dark:text-gray-lt">
                  {article.author?.name?.charAt(0)}
                </div>
                <div>
                  <span className="block text-sm font-bold text-ink dark:text-white">{article.author?.name}</span>
                  <span className="block text-[11px] text-gray dark:text-gray-lt uppercase tracking-wider">{article.author?.role || 'Staff Writer'}</span>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <SaveButton articleId={article.id} />
                <ShareBar url={`https://mapmytimes.com/article/${article.slug}`} title={article.title} />
              </div>
            </div>
          </div>

          {/* Featured Image */}
          {article.featureImageUrl && (
            <div className="relative aspect-video rounded-3xl overflow-hidden shadow-2xl">
              <Image 
                src={article.featureImageUrl} 
                alt={article.title} 
                fill 
                className="object-cover"
                priority
                sizes="(max-width: 1024px) 100vw, 940px"
              />
            </div>
          )}

          {/* Body Content */}
          <div 
            className={`prose dark:prose-invert max-w-none ${article.language === "HI" ? "font-deva" : ""}`}
            dangerouslySetInnerHTML={{ __html: article.content || "" }}
          />

          {/* Tags */}
          {article.tags && article.tags.length > 0 && (
            <div className="pt-10 border-t border-gray-lt/10 dark:border-white/5 flex flex-wrap gap-2">
              {article.tags.map((tag) => (
                <a
                  key={tag.id}
                  href={`/tags/${tag.slug}`}
                  className="bg-paper-warm dark:bg-[#1C1C1C] px-4 py-1.5 rounded-full text-xs font-bold text-gray dark:text-gray-lt hover:text-red transition-colors"
                >
                  #{tag.name}
                </a>
              ))}
            </div>
          )}

          <div className="pt-16 border-t border-gray-lt/10 dark:border-white/5">
            <ArticleClient articleId={article.id} slug={article.slug} />
          </div>
        </article>

        {/* SIDEBAR */}
        <aside className="space-y-10">
          <div className="sticky top-28 space-y-10">
            <TrendingWidget />
            {related.length > 0 && (
              <div className="bg-white dark:bg-[#1C1C1C] rounded-3xl border border-gray-lt/10 dark:border-white/10 p-6 space-y-4">
                <SectionHeader title="More Stories" link="/" className="mb-2" />
                <div className="space-y-4">
                  {related.map((a) => (
                    <NewsCard key={a.id} article={a} variant="wide" />
                  ))}
                </div>
              </div>
            )}
            <div className="bg-ink dark:bg-black text-white p-8 rounded-3xl space-y-4 border border-white/5 shadow-2xl">
              <h3 className="font-playfair text-2xl font-black italic">MapMyTimes Daily</h3>
              <p className="text-sm text-white/70 leading-relaxed">
                Get the top stories from Tier 2 India delivered to your inbox every morning.
              </p>
              <input 
                type="email" 
                placeholder="Your email address" 
                className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-red transition-all"
              />
              <button className="w-full bg-red text-white font-black uppercase tracking-widest py-3 rounded-xl hover:bg-red-dark transition-all shadow-lg shadow-red/20">
                Subscribe
              </button>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
