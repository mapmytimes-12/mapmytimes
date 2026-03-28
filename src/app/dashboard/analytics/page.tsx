"use client";

import { useCallback, useEffect, useState } from "react";
import { BarChart3 } from "lucide-react";
import { useToast } from "@/components/ui/Toast";
import {
  getAnalyticsOverview,
  getArticlesByCategory,
  getDailyViews,
  getTopArticles,
} from "@/lib/api/adminContentApi";

export default function AnalyticsPage() {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState<any>(null);
  const [topArticles, setTopArticles] = useState<any[]>([]);
  const [dailyViews, setDailyViewsState] = useState<any[]>([]);
  const [byCategory, setByCategory] = useState<any[]>([]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [o, top, daily, cat] = await Promise.all([
        getAnalyticsOverview(),
        getTopArticles(30, 10),
        getDailyViews(30),
        getArticlesByCategory(),
      ]);
      setOverview(o);
      setTopArticles(Array.isArray(top) ? top : top?.content || top?.items || []);
      setDailyViewsState(Array.isArray(daily) ? daily : daily?.content || daily?.items || []);
      setByCategory(Array.isArray(cat) ? cat : cat?.content || cat?.items || []);
    } catch (e: any) {
      showToast(e?.response?.data?.message || e.message || "Failed to load analytics", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-3">
        <BarChart3 className="text-red" size={22} />
        <h1 className="font-playfair text-2xl font-black text-ink dark:text-white">Analytics</h1>
      </div>

      {loading ? (
        <div className="text-sm text-gray dark:text-gray-lt">Loading…</div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white dark:bg-[#1C1C1C] border border-gray-lt/10 dark:border-white/10 rounded-2xl p-6">
            <h2 className="text-[11px] font-black uppercase tracking-widest text-gray dark:text-gray-lt">
              Overview
            </h2>
            <pre className="mt-4 text-[12px] text-ink dark:text-white whitespace-pre-wrap break-words">
              {JSON.stringify(overview, null, 2)}
            </pre>
          </div>

          <div className="bg-white dark:bg-[#1C1C1C] border border-gray-lt/10 dark:border-white/10 rounded-2xl p-6">
            <h2 className="text-[11px] font-black uppercase tracking-widest text-gray dark:text-gray-lt">
              Top Articles
            </h2>
            <pre className="mt-4 text-[12px] text-ink dark:text-white whitespace-pre-wrap break-words">
              {JSON.stringify(topArticles, null, 2)}
            </pre>
          </div>

          <div className="bg-white dark:bg-[#1C1C1C] border border-gray-lt/10 dark:border-white/10 rounded-2xl p-6">
            <h2 className="text-[11px] font-black uppercase tracking-widest text-gray dark:text-gray-lt">
              Daily Views
            </h2>
            <pre className="mt-4 text-[12px] text-ink dark:text-white whitespace-pre-wrap break-words">
              {JSON.stringify(dailyViews, null, 2)}
            </pre>
          </div>

          <div className="bg-white dark:bg-[#1C1C1C] border border-gray-lt/10 dark:border-white/10 rounded-2xl p-6">
            <h2 className="text-[11px] font-black uppercase tracking-widest text-gray dark:text-gray-lt">
              By Category
            </h2>
            <pre className="mt-4 text-[12px] text-ink dark:text-white whitespace-pre-wrap break-words">
              {JSON.stringify(byCategory, null, 2)}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}

