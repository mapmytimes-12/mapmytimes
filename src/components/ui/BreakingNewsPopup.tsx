"use client";

import { useState, useEffect } from "react";
import { Article } from "@/types";
import Image from "next/image";
import Link from "next/link";
import { X, Zap } from "lucide-react";
import { getBreakingArticles } from "@/lib/api/contentApi";

export default function BreakingNewsPopup() {
  const [article, setArticle] = useState<Article | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const checkPopup = async () => {
      const lastShown = localStorage.getItem("last_popup_shown");
      const now = Date.now();
      const thirtyMinutes = 30 * 60 * 1000;

      if (!lastShown || now - parseInt(lastShown) > thirtyMinutes) {
        try {
          const articles = (await getBreakingArticles()) as Article[];
          const latest = articles?.[0] || null;
          if (latest) {
            setArticle(latest);
            setIsVisible(true);
            localStorage.setItem("last_popup_shown", now.toString());
          }
        } catch {
          setArticle(null);
        }
      }
    };

    checkPopup();
  }, []);

  if (!isVisible || !article) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[200] flex items-center justify-center p-6 animate-in fade-in duration-300">
      <div className="bg-white dark:bg-[#1C1C1C] w-full max-w-lg rounded-[32px] overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300 border border-gray-lt/10 dark:border-white/10">
        {/* Header */}
        <div className="bg-red px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2 text-white">
            <Zap size={20} fill="currentColor" />
            <span className="font-black uppercase tracking-[0.2em] text-sm">Breaking News</span>
          </div>
          <button 
            onClick={() => setIsVisible(false)}
            className="text-white/80 hover:text-white transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="p-8 space-y-6">
          {article.featureImageUrl && (
            <div className="relative aspect-video rounded-2xl overflow-hidden shadow-lg">
              <Image 
                src={article.featureImageUrl} 
                alt={article.title} 
                fill 
                className="object-cover"
              />
            </div>
          )}

          <div className="space-y-3">
            <h2 className={`text-2xl font-playfair font-black text-ink dark:text-white leading-tight ${article.language === "HI" ? "font-deva" : ""}`}>
              {article.language === "HI" ? article.titleHindi || article.title : article.title}
            </h2>
            {article.excerpt && (
              <p className="text-gray dark:text-white/50 text-sm line-clamp-2 leading-relaxed">
                {article.excerpt}
              </p>
            )}
          </div>

          <div className="flex gap-4 pt-2">
            <Link 
              href={`/article/${article.slug}`}
              onClick={() => setIsVisible(false)}
              className="flex-1 bg-red text-white text-center font-black uppercase tracking-widest py-4 rounded-xl hover:bg-red-dark transition-all shadow-lg shadow-red/20"
            >
              Read Now
            </Link>
            <button 
              onClick={() => setIsVisible(false)}
              className="flex-1 bg-gray-lt/10 dark:bg-white/10 text-gray dark:text-white/70 font-black uppercase tracking-widest py-4 rounded-xl hover:bg-gray-lt/20 dark:hover:bg-white/15 transition-all"
            >
              Dismiss
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
