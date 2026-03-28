import { getArticlesByCategory } from "@/lib/api/contentApi";
import NewsCard from "@/components/ui/NewsCard";
import SectionHeader from "@/components/ui/SectionHeader";
import Image from "next/image";
import Link from "next/link";
import clsx from "clsx";
import { Suspense } from "react";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import type { Article, Author, PageResponse } from "@/types";

async function OpinionContent() {
  let opinions: Article[] = [];
  try {
    const res = (await getArticlesByCategory("opinion", 0, 12)) as PageResponse<Article>;
    opinions = (res?.content || []) as Article[];
  } catch {
    opinions = [];
  }
  const authors = opinions.reduce<Author[]>((acc, a) => {
    if (!a.author) return acc;
    if (acc.some((x) => x.id === a.author.id)) return acc;
    acc.push(a.author);
    return acc;
  }, []);

  const featuredAuthor = authors[0] || null;
  const featuredOpinions = opinions.filter((a) => a.author?.id === featuredAuthor?.id).slice(0, 2);
  const remainingOpinions = opinions.filter((a) => a.author?.id !== featuredAuthor?.id);

  return (
    <main className="max-w-[1280px] mx-auto px-6 py-12 space-y-20">
      {/* Header */}
      <div className="relative text-center space-y-4">
        <span className="absolute -top-10 left-1/2 -translate-x-1/2 font-playfair text-[120px] text-red/10 dark:text-red/5 leading-none pointer-events-none select-none">
          "
        </span>
        <h1 className="font-playfair text-5xl md:text-6xl font-black text-ink dark:text-white relative z-10">
          Opinion & Analysis
        </h1>
        <p className="text-gray dark:text-gray-lt text-lg max-w-2xl mx-auto font-dm leading-relaxed">
          Deep dives, expert perspectives, and uncompromising analysis of the stories that shape our world.
        </p>
      </div>

      {/* Featured Columnist */}
      {featuredAuthor && (
        <section className="bg-paper-warm dark:bg-[#1C1C1C] rounded-3xl p-8 lg:p-12 border border-gray-lt/10 dark:border-white/5 shadow-sm relative overflow-hidden group">
          <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-12 relative z-10">
            <div className="relative aspect-square w-full lg:w-[240px] rounded-2xl overflow-hidden border-4 border-white dark:border-white/10 shadow-xl mx-auto lg:mx-0 shrink-0">
              {featuredAuthor.avatarUrl ? (
                <Image
                  src={featuredAuthor.avatarUrl}
                  alt={featuredAuthor.name}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-700"
                />
              ) : (
                <div className="w-full h-full bg-white dark:bg-[#252525] flex items-center justify-center text-red font-black text-4xl">
                  {featuredAuthor.name.charAt(0)}
                </div>
              )}
            </div>
            <div className="flex flex-col justify-center space-y-6 text-center lg:text-left">
              <div className="space-y-2">
                <span className="text-red font-bold text-xs uppercase tracking-widest block">Columnist Spotlight</span>
                <h2 className="font-playfair text-3xl md:text-4xl font-black text-ink dark:text-white">
                  {featuredAuthor.name}
                </h2>
                <p className="text-gray dark:text-gray-lt text-base leading-relaxed max-w-2xl">
                  {featuredAuthor.bio || `Our lead columnist specializing in politics and social issues, providing daily insights into India's complex landscape.`}
                </p>
              </div>
              
              <div className="space-y-4 pt-4 border-t border-gray-lt/10 dark:border-white/5">
                <h4 className="text-ink dark:text-white font-bold text-sm uppercase tracking-wider">Latest from {featuredAuthor.name}</h4>
                <div className="flex flex-col gap-3">
                  {featuredOpinions.map(article => (
                    <Link 
                      key={article.id}
                      href={`/article/${article.slug}`}
                      className="text-ink dark:text-white/90 font-bold hover:text-red transition-colors text-lg md:text-xl font-playfair flex items-center gap-3 group/link"
                    >
                      <span className="w-2 h-2 bg-red rounded-full opacity-0 group-hover/link:opacity-100 transition-opacity" />
                      {article.title}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
          <div className="absolute -bottom-20 -right-20 w-80 h-80 bg-red/5 rounded-full blur-3xl" />
        </section>
      )}

      {/* Columnists Grid */}
      <section className="space-y-8">
        <SectionHeader title="Our Voices" />
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
          {authors.slice(0, 10).map((author) => (
            <Link
              key={author.id}
              href={`/journalist/${author.id}`}
              className="bg-white dark:bg-[#1C1C1C] border border-gray-lt/10 dark:border-white/5 rounded-2xl p-6 text-center space-y-4 hover:shadow-xl hover:border-red transition-all group"
            >
              <div className="relative w-20 h-20 rounded-full overflow-hidden border-2 border-gray-lt/10 dark:border-white/10 mx-auto group-hover:border-red transition-colors">
                {author.avatarUrl ? (
                  <Image
                    src={author.avatarUrl}
                    alt={author.name}
                    fill
                    className="object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-paper dark:bg-[#252525] flex items-center justify-center text-red font-black text-xl">
                    {author.name.charAt(0)}
                  </div>
                )}
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-black text-ink dark:text-white uppercase tracking-wider group-hover:text-red transition-colors">
                  {author.name}
                </h3>
                <p className="text-[11px] text-gray dark:text-gray-lt font-bold uppercase tracking-widest">{author.role}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Opinion Feed */}
      <section className="space-y-12">
        <SectionHeader title="Latest Perspectives" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {remainingOpinions.map((article: Article) => (
            <NewsCard key={article.id} article={article} />
          ))}
        </div>
      </section>
    </main>
  );
}

export default function OpinionPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><LoadingSpinner size="lg" /></div>}>
      <OpinionContent />
    </Suspense>
  );
}
