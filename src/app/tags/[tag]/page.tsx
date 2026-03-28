import { getArticlesByTag, getTagBySlug } from "@/lib/api/contentApi";
import NewsCard from "@/components/ui/NewsCard";
import SectionHeader from "@/components/ui/SectionHeader";
import type { Article, PageResponse, Tag } from "@/types";

interface TagPageProps {
  params: {
    tag: string;
  };
}

export default async function TagPage({ params }: TagPageProps) {
  const decodedTag = decodeURIComponent(params.tag);
  const [tag, res] = await Promise.all([
    getTagBySlug(decodedTag),
    getArticlesByTag(decodedTag, 0, 18),
  ]);
  const articles = ((res as PageResponse<Article>)?.content || []) as Article[];
  const tagName = (tag as Tag | any)?.name || decodedTag;

  return (
    <main className="max-w-[1280px] mx-auto px-6 py-16 space-y-12">
      <div className="space-y-4 border-b border-ink pb-8">
        <div className="flex items-end gap-4">
          <h1 className="font-playfair text-5xl md:text-7xl font-black text-ink leading-none">
            #{tagName}
          </h1>
          <span className="text-red font-black text-xl mb-1">
            {articles.length} Stories
          </span>
        </div>
        <p className="text-gray text-lg tracking-tight">Exploring all stories and reports tagged under {tagName}.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {articles.length > 0 ? (
          articles.map((article: Article) => (
            <NewsCard key={article.id} article={article} />
          ))
        ) : (
          <div className="col-span-full py-20 text-center border-2 border-dashed border-gray-lt/20 rounded-3xl">
            <p className="text-gray font-medium">No articles found with this tag yet.</p>
          </div>
        )}
      </div>
    </main>
  );
}
