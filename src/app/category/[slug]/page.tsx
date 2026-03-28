import { getArticlesByCategory, getCategoryBySlug } from "@/lib/api/contentApi";
import { notFound } from "next/navigation";
import NewsCard from "@/components/ui/NewsCard";
import SectionHeader from "@/components/ui/SectionHeader";
import TrendingWidget from "@/components/ui/TrendingWidget";
import NewsletterWidget from "@/components/ui/NewsletterWidget";
import { Metadata } from "next";
import type { Article, PageResponse } from "@/types";

export const revalidate = 60; // 1 min refresh

interface CategoryPageProps {
  params: {
    slug: string;
  };
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const category = await getCategoryBySlug(params.slug);
  if (!category) return { title: "Category Not Found" };

  return {
    title: `${category.name} News`,
    description: `Latest news and updates in ${category.name} from MapMyTimes.`,
  };
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const category = await getCategoryBySlug(params.slug);

  if (!category) {
    notFound();
  }

  const res = (await getArticlesByCategory(params.slug, 0, 20)) as PageResponse<Article>;
  const articles = res?.content || [];

  return (
    <main className="max-w-[1280px] mx-auto px-6 py-10 space-y-12">
      <div className="space-y-4 border-b border-ink pb-8">
        <h1 className="font-playfair text-5xl md:text-6xl font-black text-ink">
          {category.name}
        </h1>
        {category.nameHindi && (
          <p className="font-deva text-2xl text-gray">{category.nameHindi}</p>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-12">
        <div className="space-y-10">
          {articles.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {articles.map((article: Article) => (
                <NewsCard key={article.id} article={article} />
              ))}
            </div>
          ) : (
            <div className="py-20 text-center border-2 border-dashed border-gray-lt/20 rounded-3xl">
              <p className="text-gray font-medium">No articles found in this category yet.</p>
            </div>
          )}
        </div>

        <aside className="space-y-10">
          <TrendingWidget />
          <NewsletterWidget />
        </aside>
      </div>
    </main>
  );
}
