import { getArticlesByCategory } from "@/lib/api/contentApi";
import FactCheckClient from "@/components/news/FactCheckClient";
import { Search } from "lucide-react";
import type { Article, PageResponse } from "@/types";

export default async function FactCheckPage() {
  let articles: Article[] = [];
  try {
    const res = (await getArticlesByCategory("fact-check", 0, 50)) as PageResponse<Article>;
    articles = res?.content || [];
  } catch {
    articles = [];
  }

  return (
    <main className="max-w-[1000px] mx-auto px-6 py-16 space-y-12">
      {/* Header */}
      <div className="space-y-6 text-center">
        <div className="w-16 h-16 bg-paper-warm rounded-full flex items-center justify-center mx-auto border-2 border-ink shadow-lg">
          <Search size={32} className="text-red" />
        </div>
        <div className="space-y-2">
          <h1 className="font-playfair text-5xl md:text-6xl font-black text-ink leading-none">Fact Check</h1>
          <p className="text-gray text-lg max-w-xl mx-auto leading-relaxed">
            Combatting misinformation with rigorous verification and on-ground truth from Tier 2 India.
          </p>
        </div>
      </div>

      <FactCheckClient initialArticles={articles} />
    </main>
  );
}
