"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth/useAuth";
import { getMyBookmarks } from "@/lib/api/contentApi";
import type { Bookmark, PageResponse } from "@/types";
import NewsCard from "@/components/ui/NewsCard";
import LoadingSpinner from "@/components/ui/LoadingSpinner";

export default function ProfileSavedPage() {
  const { isAuthenticated, loading } = useAuth();
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [fetching, setFetching] = useState(false);

  useEffect(() => {
    if (loading) return;
    if (!isAuthenticated) return;
    setFetching(true);
    getMyBookmarks(0, 30)
      .then((res) => {
        const data = res as PageResponse<Bookmark> | any;
        setBookmarks((data?.content || data?.bookmarks || []) as Bookmark[]);
      })
      .finally(() => setFetching(false));
  }, [isAuthenticated, loading]);

  if (loading || fetching) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="max-w-[900px] mx-auto px-6 py-14 text-center">
        <h1 className="font-playfair text-3xl font-black text-ink dark:text-white italic">Saved Articles</h1>
        <p className="mt-3 text-gray dark:text-gray-lt">Login to view your saved articles.</p>
      </div>
    );
  }

  return (
    <main className="max-w-[1280px] mx-auto px-6 py-12 space-y-10">
      <div className="space-y-2">
        <h1 className="font-playfair text-4xl font-black text-ink dark:text-white italic">Saved Articles</h1>
        <p className="text-gray dark:text-gray-lt">Your bookmarks from MapMyTimes.</p>
      </div>

      {bookmarks.length === 0 ? (
        <div className="py-20 text-center border-2 border-dashed border-gray-lt/20 dark:border-white/10 rounded-3xl">
          <p className="text-gray dark:text-gray-lt font-medium">No saved articles yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {bookmarks.map((b) => (
            <NewsCard key={b.id} article={b.article} />
          ))}
        </div>
      )}
    </main>
  );
}
