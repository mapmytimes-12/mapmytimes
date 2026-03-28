import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { format } from "date-fns";
import { Twitter, Instagram, Linkedin } from "lucide-react";

import { getArticleBySlug, getArticleSlugs, getArticlesByAuthor, getAuthors } from "@/lib/supabase/queries";
import NewsCard from "@/components/ui/NewsCard";
import SectionHeader from "@/components/ui/SectionHeader";
import ShareBar from "@/components/news/ShareBar";
import TrendingWidget from "@/components/ui/TrendingWidget";

interface OpinionPageProps {
  params: {
    slug: string;
  };
}

export async function generateStaticParams() {
  const slugs = await getArticleSlugs();
  return slugs.slice(0, 200).map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: OpinionPageProps): Promise<Metadata> {
  const article = await getArticleBySlug(params.slug);
  if (!article) return { title: "Opinion Not Found" };

  return {
    title: `${article.title} (Opinion)`,
    description: article.excerpt || "",
    openGraph: {
      title: article.title,
      description: article.excerpt || "",
      images: [article.imageUrl || "/og-image.png"],
    },
  };
}

export default async function OpinionDetailPage({ params }: OpinionPageProps) {
  const article = await getArticleBySlug(params.slug);
  if (!article) notFound();

  const isOpinion = article.category?.slug === "opinion";
  if (!isOpinion) notFound();

  const publishedLabel = article.publishedAt ? format(new Date(article.publishedAt), "MMMM d, yyyy") : "";

  const [allByAuthor, allAuthors] = await Promise.all([
    article.authorId ? getArticlesByAuthor(article.authorId, 20) : Promise.resolve([]),
    getAuthors(),
  ]);

  const moreOpinions = allByAuthor
    .filter((a) => a.id !== article.id)
    .filter((a) => a.category?.slug === "opinion")
    .slice(0, 3);

  const otherColumnists = allAuthors
    .filter((a) => a.id !== article.author?.id)
    .slice(0, 4);

  const pullQuote = article.excerpt || "Opinion that challenges the status quo.";

  return (
    <main className="max-w-[1280px] mx-auto px-6 py-10 min-h-screen transition-colors duration-300">
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-12">
        {/* MAIN */}
        <article className="space-y-10">
          {/* Author box ABOVE article */}
          <div className="bg-white dark:bg-[#1C1C1C] border border-gray-lt/10 dark:border-white/5 rounded-[32px] p-8 md:p-10 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center gap-6">
              <div className="relative w-20 h-20 rounded-2xl overflow-hidden bg-paper-warm dark:bg-black border border-gray-lt/10 dark:border-white/10 shrink-0">
                {article.author?.avatarUrl ? (
                  <Image
                    src={article.author.avatarUrl}
                    alt={article.author.name}
                    fill
                    className="object-cover"
                    sizes="80px"
                  />
                ) : null}
              </div>

              <div className="flex-1 space-y-2">
                <div className="flex flex-wrap items-baseline gap-3">
                  <h2 className="font-playfair text-2xl font-black text-ink dark:text-white">
                    {article.author?.name}
                  </h2>
                  <span className="text-[12px] text-gray dark:text-gray-lt font-bold uppercase tracking-widest">
                    {article.author?.role || "Columnist"}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-3 text-[11px] font-black uppercase tracking-widest text-gray-lt">
                  <span>{allByAuthor.length} articles</span>
                  <span className="text-gray-lt/40">•</span>
                  <span>{publishedLabel}</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href="#"
                  className="w-10 h-10 rounded-full bg-paper-warm dark:bg-white/5 border border-gray-lt/10 dark:border-white/5 flex items-center justify-center text-gray hover:text-red transition-colors"
                  aria-label="Twitter"
                >
                  <Twitter size={16} />
                </a>
                <a
                  href="#"
                  className="w-10 h-10 rounded-full bg-paper-warm dark:bg-white/5 border border-gray-lt/10 dark:border-white/5 flex items-center justify-center text-gray hover:text-red transition-colors"
                  aria-label="Instagram"
                >
                  <Instagram size={16} />
                </a>
                <a
                  href="#"
                  className="w-10 h-10 rounded-full bg-paper-warm dark:bg-white/5 border border-gray-lt/10 dark:border-white/5 flex items-center justify-center text-gray hover:text-red transition-colors"
                  aria-label="LinkedIn"
                >
                  <Linkedin size={16} />
                </a>
              </div>
            </div>
          </div>

          {/* Title + meta */}
          <div className="space-y-5">
            <div className="flex items-center gap-3">
              <span className="bg-red/10 text-red px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">
                Opinion
              </span>
              <span className="text-[11px] font-bold text-gray dark:text-gray-lt uppercase tracking-widest">
                {publishedLabel}
              </span>
            </div>

            <h1 className="font-playfair text-4xl md:text-5xl font-black text-ink dark:text-white leading-[1.1]">
              {article.title}
            </h1>

            <ShareBar url={`https://mapmytimes.com/opinion/${article.slug}`} title={article.title} />
          </div>

          {/* Body with opening quote mark */}
          <div className="relative">
            <span className="absolute -top-12 left-0 font-playfair text-[120px] text-red/10 dark:text-red/5 leading-none pointer-events-none select-none">
              “
            </span>

            <div
              className="prose dark:prose-invert max-w-none prose-p:text-[17px] prose-p:leading-relaxed"
              dangerouslySetInnerHTML={{ __html: article.content || "" }}
            />

            <div className="border-l-4 border-red bg-paper-warm dark:bg-[#1C1C1C] p-6 my-8 rounded-2xl">
              <p className="text-xl italic font-playfair font-black text-ink dark:text-white leading-relaxed">
                {pullQuote}
              </p>
            </div>
          </div>

          {/* More opinions by author */}
          <div className="space-y-6 pt-6 border-t border-gray-lt/10 dark:border-white/5">
            <SectionHeader title={`More opinions by ${article.author?.name || "this author"}`} />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {moreOpinions.map((a) => (
                <NewsCard key={a.id} article={a} />
              ))}
            </div>
          </div>
        </article>

        {/* SIDEBAR */}
        <aside className="space-y-10">
          <div className="sticky top-28 space-y-10">
            <div className="bg-white dark:bg-[#1C1C1C] rounded-3xl border border-gray-lt/10 dark:border-white/5 p-6 shadow-sm space-y-5">
              <div className="flex items-center justify-between">
                <h3 className="font-playfair text-xl font-black text-ink dark:text-white italic">
                  Columnists
                </h3>
                <Link
                  href="/opinion"
                  className="text-[10px] font-black uppercase tracking-widest text-red hover:underline"
                >
                  See All →
                </Link>
              </div>

              <div className="space-y-3">
                {otherColumnists.map((a) => (
                  <div
                    key={a.id}
                    className="flex items-center gap-3 p-3 rounded-2xl border border-gray-lt/10 dark:border-white/5 hover:border-red/30 transition-colors"
                  >
                    <div className="relative w-10 h-10 rounded-xl overflow-hidden bg-paper-warm dark:bg-black border border-gray-lt/10 dark:border-white/10 shrink-0">
                      {a.avatarUrl ? (
                        <Image src={a.avatarUrl} alt={a.name} fill className="object-cover" sizes="40px" />
                      ) : null}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-black text-ink dark:text-white truncate">
                        {a.name}
                      </p>
                      <p className="text-[11px] text-gray dark:text-gray-lt uppercase tracking-widest font-bold truncate">
                        {a.role}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <TrendingWidget />
          </div>
        </aside>
      </div>
    </main>
  );
}

