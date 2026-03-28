"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Search, Info } from "lucide-react";
import { Article } from "@/types";
import { searchArticles } from "@/lib/api/contentApi";
import NewsCard from "@/components/ui/NewsCard";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import CategoryBadge from "@/components/ui/CategoryBadge";
import clsx from "clsx";

const filterPills = [
  { label: "All", value: "" },
  { label: "Politics", value: "politics" },
  { label: "Business", value: "business" },
  { label: "Sports", value: "sports" },
  { label: "Madhya Pradesh", value: "madhya-pradesh" },
  { label: "Hindi", value: "hindi", lang: "hi" },
];

function SearchContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const query = searchParams.get("q") || "";
  
  const [searchInput, setSearchInput] = useState(query);
  const [results, setResults] = useState<Article[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeFilter, setActiveFilter] = useState("");

  useEffect(() => {
    if (query) {
      handleSearch(query);
    }
  }, [query]);

  const handleSearch = async (q: string) => {
    setLoading(true);
    try {
      const data = await searchArticles(q, 0, 30);
      setResults((data?.content || []) as Article[]);
    } catch (error) {
      console.error("Search failed:", error);
    } finally {
      setLoading(false);
    }
  };

  const onSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchInput.trim())}`);
    }
  };

  return (
    <>
      {/* Large Search Input */}
      <form 
        onSubmit={onSearchSubmit}
        className="flex border-2 border-ink dark:border-white/20 rounded-2xl overflow-hidden focus-within:border-red transition-all shadow-lg max-w-3xl mx-auto dark:bg-[#1C1C1C]"
      >
        <input
          type="text"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Search for articles, news, or topics..."
          className="flex-1 px-6 py-5 text-xl outline-none font-medium placeholder:text-gray-lt dark:bg-[#1C1C1C] dark:text-white"
        />
        <button 
          type="submit"
          className="bg-ink text-white px-8 flex items-center gap-2 hover:bg-red transition-colors font-bold uppercase tracking-widest dark:bg-red"
        >
          <Search size={22} />
          Search
        </button>
      </form>

      {/* Filter Pills */}
      <div className="flex gap-2 mt-8 mb-10 overflow-x-auto no-scrollbar pb-2 justify-center">
        {filterPills.map((pill) => (
          <button
            key={pill.label}
            onClick={() => setActiveFilter(pill.value)}
            className={clsx(
              "rounded-full border px-5 py-2 text-sm font-bold transition-all whitespace-nowrap",
              activeFilter === pill.value
                ? "bg-ink text-white border-ink shadow-md dark:bg-white dark:text-ink dark:border-white"
                : "bg-white text-gray border-gray-lt/20 hover:border-ink hover:text-ink dark:bg-[#1C1C1C] dark:text-gray-lt dark:border-white/10 dark:hover:border-white dark:hover:text-white"
            )}
          >
            {pill.label}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingSpinner size="lg" className="mt-20" />
      ) : results.length > 0 ? (
        <div className="space-y-12">
          <div className="flex items-center justify-between border-b dark:border-white/10 pb-4">
            <h2 className="text-2xl font-playfair font-black text-ink dark:text-white italic">
              Search Results for "{query}"
            </h2>
            <span className="text-sm font-bold text-gray dark:text-gray-lt">
              {results.length} articles found
            </span>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {results
              .filter((article) => {
                if (!activeFilter) return true;
                if (activeFilter === "hindi") return article.language === "HI" || article.language === "BOTH";
                return article.category?.slug === activeFilter;
              })
              .map((article: Article) => (
                <NewsCard key={article.id} article={article} />
              ))}
          </div>
        </div>
      ) : query && (
        <div className="text-center py-20 bg-paper dark:bg-[#1C1C1C] rounded-[32px] border-2 border-dashed border-gray-lt/20 dark:border-white/10 max-w-2xl mx-auto">
          <Info size={48} className="mx-auto text-gray-lt mb-4" />
          <h2 className="text-2xl font-playfair font-bold text-ink dark:text-white">No results found</h2>
          <p className="text-gray dark:text-gray-lt mt-2">
            Try adjusting your keywords or filters to find what you're looking for.
          </p>
        </div>
      )}
    </>
  );
}

export default function SearchPage() {
  return (
    <main className="max-w-[1280px] mx-auto px-6 py-12 min-h-screen">
      <Suspense fallback={<LoadingSpinner size="lg" className="mt-20" />}>
        <SearchContent />
      </Suspense>
    </main>
  );
}
