"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Crown, UploadCloud } from "lucide-react";
import Button from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { approveAndPublish, getArticlesByStatus, unpublishArticle } from "@/lib/api/adminContentApi";
import type { Article, PageResponse } from "@/types";

export default function FinalApprovalPage() {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [articles, setArticles] = useState<Article[]>([]);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const res = (await getArticlesByStatus("APPROVED", 0, 30)) as PageResponse<Article> | any;
      setArticles((res?.content || res?.articles || []) as Article[]);
    } catch (e: any) {
      showToast(e?.response?.data?.message || e.message || "Failed to load approval queue", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const publish = async (id: string) => {
    try {
      await approveAndPublish(id);
      showToast("Published", "success");
      await refresh();
    } catch (e: any) {
      showToast(e?.response?.data?.message || e.message || "Publish failed", "error");
    }
  };

  const unpublish = async (id: string) => {
    try {
      await unpublishArticle(id);
      showToast("Unpublished", "success");
      await refresh();
    } catch (e: any) {
      showToast(e?.response?.data?.message || e.message || "Unpublish failed", "error");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Crown className="text-red" size={20} />
            <h1 className="font-playfair text-2xl font-black text-ink dark:text-white">Final Approval</h1>
          </div>
          <p className="text-sm text-gray dark:text-gray-lt">Approved articles ready for publishing.</p>
        </div>
        <Button onClick={refresh} className="h-10 px-4 rounded-lg text-[11px] font-black uppercase tracking-widest">
          Refresh
        </Button>
      </div>

      <div className="bg-white dark:bg-[#1C1C1C] rounded-2xl border border-gray-lt/10 dark:border-white/10 overflow-hidden">
        {loading ? (
          <div className="p-8 text-sm text-gray dark:text-gray-lt">Loading…</div>
        ) : articles.length === 0 ? (
          <div className="p-10 text-center text-sm text-gray dark:text-gray-lt">No approved articles.</div>
        ) : (
          <div className="divide-y divide-gray-100 dark:divide-white/5">
            {articles.map((a) => (
              <div key={a.id} className="p-6 flex flex-col lg:flex-row gap-4 lg:items-center lg:justify-between">
                <div className="min-w-0 space-y-2">
                  <p className="text-[10px] font-black uppercase tracking-widest text-gray dark:text-gray-lt">
                    {a.category?.name || "—"} • {a.author?.name || "—"}
                  </p>
                  <p className="font-playfair text-xl font-black text-ink dark:text-white line-clamp-2">{a.title}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Link
                    href={`/dashboard/articles/${a.id}/edit`}
                    className="h-10 px-4 rounded-xl border border-gray-lt/20 dark:border-white/10 text-[11px] font-black uppercase tracking-widest text-ink dark:text-white hover:bg-paper-warm/40 dark:hover:bg-white/5 transition-colors inline-flex items-center"
                  >
                    Edit
                  </Link>
                  <button
                    onClick={() => publish(a.id)}
                    className="h-10 px-4 rounded-xl bg-green-600 text-white text-[11px] font-black uppercase tracking-widest hover:bg-green-700 transition-colors inline-flex items-center gap-2"
                  >
                    <UploadCloud size={16} /> Publish
                  </button>
                  <button
                    onClick={() => unpublish(a.id)}
                    className="h-10 px-4 rounded-xl bg-gray-100 text-gray-700 text-[11px] font-black uppercase tracking-widest hover:bg-gray-200 transition-colors"
                  >
                    Unpublish
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

