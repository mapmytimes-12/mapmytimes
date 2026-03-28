"use client";

import { useState } from "react";
import { Article } from "@/types";
import NewsCard from "@/components/ui/NewsCard";
import VerdictFilter from "./VerdictFilter";

interface FactCheckClientProps {
  initialArticles: Article[];
}

export default function FactCheckClient({ initialArticles }: FactCheckClientProps) {
  const [filteredArticles, setFilteredArticles] = useState(initialArticles);

  const handleFilterChange = (verdict: string | null) => {
    if (verdict === null) {
      setFilteredArticles(initialArticles);
    } else {
      setFilteredArticles(initialArticles.filter(a => a.verdict === verdict));
    }
  };

  return (
    <div className="space-y-12">
      <VerdictFilter onFilterChange={handleFilterChange} />

      <div className="space-y-6">
        {filteredArticles.length > 0 ? (
          filteredArticles.map((article) => (
            <NewsCard 
              key={article.id} 
              article={article} 
              variant="wide" 
              showVerdict={true} 
            />
          ))
        ) : (
          <div className="py-20 text-center border-2 border-dashed border-gray-lt/20 rounded-3xl">
            <p className="text-gray font-medium uppercase tracking-widest text-sm">No fact checks found for this verdict.</p>
          </div>
        )}
      </div>
    </div>
  );
}
