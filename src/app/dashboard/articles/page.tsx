"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import clsx from "clsx";
import { Plus, Search } from "lucide-react";
import Button from "@/components/ui/Button";
import CategoryBadge from "@/components/ui/CategoryBadge";
import { useAuth } from "@/lib/auth/useAuth";
import { normalizeRole } from "@/lib/role";
import type { Article, Category, PageResponse, Role } from "@/types";
import { getCategories, getMyArticles, submitArticleForReview } from "@/lib/api/contentApi";
import { getArticlesByStatus } from "@/lib/api/adminContentApi";
import { useToast } from "@/components/ui/Toast";

const STATUSES = ["ALL", "DRAFT", "REVIEW", "REVISION", "APPROVED", "PUBLISHED", "REJECTED", "ARCHIVED"] as const;

const statusBadge = (status: Article["status"]) => {
  if (status === "DRAFT") return { label: "Draft", cls: "bg-gray-100 text-gray-600" };
  if (status === "REVIEW") return { label: "Review", cls: "bg-yellow-100 text-yellow-700" };
  if (status === "REVISION") return { label: "Revision", cls: "bg-orange-100 text-orange-700" };
  if (status === "APPROVED") return { label: "Approved", cls: "bg-blue-100 text-blue-700" };
  if (status === "PUBLISHED") return { label: "Published", cls: "bg-green-100 text-green-700" };
  if (status === "REJECTED") return { label: "Rejected", cls: "bg-red-100 text-red-700" };
  if (status === "ARCHIVED") return { label: "Archived", cls: "bg-gray-100 text-gray-400" };
  if (status === "SCHEDULED") return { label: "Scheduled", cls: "bg-purple-100 text-purple-700" };
  return { label: status, cls: "bg-gray-100 text-gray-600" };
};

export default function DashboardArticlesPage() {
  const { user } = useAuth();
  const role: Role = normalizeRole(user?.roles?.[0]);
  const { showToast } = useToast();

  const isEditorPlus = useMemo(
    () => role === "EDITOR" || role === "EDITOR_IN_CHIEF" || role === "ADMIN" || role === "SUPER_ADMIN",
    [role]
  );

  const [loading, setLoading] = useState(true);
  const [articles, setArticles] = useState<Article[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [q, setQ] = useState("");
  const [categorySlug, setCategorySlug] = useState<string>("ALL");
  const [status, setStatus] = useState<(typeof STATUSES)[number]>("ALL");
  const [language, setLanguage] = useState<"ALL" | "EN" | "HI" | "BOTH">("ALL");

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [catsRes, articlesRes] = await Promise.all([
        getCategories(),
        isEditorPlus
          ? getArticlesByStatus(status === "ALL" ? "ALL" : status, 0, 50)
          : getMyArticles(0, 50, status === "ALL" ? undefined : status),
      ]);

      setCategories((catsRes || []) as Category[]);

      const page = articlesRes as PageResponse<Article> | any;
      setArticles((page?.content || page?.articles || []) as Article[]);
    } catch (e: any) {
      showToast(e?.response?.data?.message || e.message || "Failed to load articles", "error");
    } finally {
      setLoading(false);
    }
  }, [isEditorPlus, showToast, status]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const filtered = articles.filter((a) => {
    const matchesQ = !q || a.title.toLowerCase().includes(q.toLowerCase());
    const matchesCat = categorySlug === "ALL" || a.category?.slug === categorySlug;
    const matchesLang = language === "ALL" || a.language === language;
    return matchesQ && matchesCat && matchesLang;
  });

  const handleSubmit = async (articleId: string) => {
    try {
      await submitArticleForReview(articleId);
      showToast("Submitted for review", "success");
      await fetchData();
    } catch (e: any) {
      showToast(e?.response?.data?.message || e.message || "Failed to submit", "error");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="font-playfair text-2xl font-black text-ink dark:text-white">
          {isEditorPlus ? "All Articles" : "My Articles"}
        </h1>
        <Link href="/dashboard/articles/new">
          <Button className="!bg-red text-white h-10 px-5 text-sm font-bold rounded-lg shadow-sm hover:opacity-90 transition-all">
            <Plus size={18} className="mr-2" /> New Article
          </Button>
        </Link>
      </div>

      <div className="flex flex-wrap gap-3 items-center">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray" size={16} />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search articles..."
            className="bg-white dark:bg-[#1C1C1C] border border-gray-200 dark:border-white/10 rounded-lg px-4 py-2.5 pl-10 w-64 text-sm outline-none focus:border-red transition-all dark:text-white"
          />
        </div>

        <select
          value={categorySlug}
          onChange={(e) => setCategorySlug(e.target.value)}
          className="bg-white dark:bg-[#1C1C1C] border border-gray-200 dark:border-white/10 rounded-lg px-3 py-2.5 text-sm outline-none cursor-pointer hover:border-gray-300 transition-all min-w-[180px] dark:text-white"
        >
          <option value="ALL">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>

        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value as any)}
          className="bg-white dark:bg-[#1C1C1C] border border-gray-200 dark:border-white/10 rounded-lg px-3 py-2.5 text-sm outline-none cursor-pointer hover:border-gray-300 transition-all min-w-[140px] dark:text-white"
        >
          <option value="ALL">All Languages</option>
          <option value="EN">English</option>
          <option value="HI">Hindi</option>
          <option value="BOTH">Bilingual</option>
        </select>

        <div className="flex flex-wrap bg-gray-100/50 dark:bg-white/5 p-1 rounded-lg">
          {STATUSES.map((s) => (
            <button
              key={s}
              onClick={() => setStatus(s)}
              className={clsx(
                "px-3 py-1.5 rounded-md text-[11px] font-bold uppercase tracking-wider transition-all",
                status === s ? "bg-white dark:bg-[#1C1C1C] text-ink dark:text-white shadow-sm" : "text-gray hover:text-ink dark:text-white/60"
              )}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white dark:bg-[#1C1C1C] rounded-xl border border-gray-200 dark:border-white/10 shadow-sm overflow-hidden transition-colors duration-300">
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-black/30 text-[11px] uppercase tracking-wider text-gray dark:text-gray-lt border-b border-gray-200 dark:border-white/10">
              <tr>
                <th className="px-4 py-3 text-left">Article</th>
                <th className="px-4 py-3 text-left">Category</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-left">Views</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-white/5">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-16 text-center text-sm text-gray dark:text-gray-lt">
                    Loading…
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-16 text-center text-sm text-gray dark:text-gray-lt">
                    No articles found.
                  </td>
                </tr>
              ) : (
                filtered.map((a) => {
                  const badge = statusBadge(a.status);
                  return (
                    <tr key={a.id} className="hover:bg-gray-50/60 dark:hover:bg-white/5 transition-colors">
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <div className="relative w-16 h-12 rounded-lg overflow-hidden bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 shrink-0">
                            {a.featureImageUrl ? <Image src={a.featureImageUrl} alt={a.title} fill className="object-cover" /> : null}
                          </div>
                          <div className="min-w-0">
                            <p className="font-bold text-ink dark:text-white line-clamp-1">{a.title}</p>
                            <p className="text-[11px] text-gray dark:text-gray-lt uppercase tracking-widest font-bold">
                              {a.language}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <CategoryBadge category={a.category?.name || "—"} />
                      </td>
                      <td className="px-4 py-4">
                        <span className={clsx("text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full", badge.cls)}>
                          {badge.label}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-sm text-gray dark:text-gray-lt">{a.viewCount}</td>
                      <td className="px-4 py-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <Link
                            href={`/dashboard/articles/${a.id}/edit`}
                            className="h-9 px-3 inline-flex items-center rounded-lg border border-gray-200 dark:border-white/10 text-[12px] font-black uppercase tracking-widest text-ink dark:text-white hover:bg-paper-warm/40 dark:hover:bg-white/5 transition-colors"
                          >
                            Edit
                          </Link>
                          {a.status === "DRAFT" && !isEditorPlus && (
                            <button
                              onClick={() => handleSubmit(a.id)}
                              className="h-9 px-3 inline-flex items-center rounded-lg bg-red text-white text-[12px] font-black uppercase tracking-widest hover:bg-red-dark transition-colors"
                            >
                              Submit
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="md:hidden divide-y divide-gray-100 dark:divide-white/5">
          {loading ? (
            <div className="p-6 text-sm text-gray dark:text-gray-lt">Loading…</div>
          ) : filtered.length === 0 ? (
            <div className="p-6 text-sm text-gray dark:text-gray-lt">No articles found.</div>
          ) : (
            filtered.map((a) => {
              const badge = statusBadge(a.status);
              return (
                <div key={a.id} className="p-5 space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="relative w-20 h-14 rounded-xl overflow-hidden bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 shrink-0">
                      {a.featureImageUrl ? <Image src={a.featureImageUrl} alt={a.title} fill className="object-cover" /> : null}
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-ink dark:text-white line-clamp-2">{a.title}</p>
                      <p className="mt-1 text-[11px] text-gray dark:text-gray-lt font-bold uppercase tracking-widest">{a.language}</p>
                      <div className="mt-2 flex items-center gap-2">
                        <CategoryBadge category={a.category?.name || "—"} />
                        <span className={clsx("text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full", badge.cls)}>
                          {badge.label}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray dark:text-gray-lt">{a.viewCount} views</span>
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/dashboard/articles/${a.id}/edit`}
                        className="h-9 px-3 inline-flex items-center rounded-lg border border-gray-200 dark:border-white/10 text-[12px] font-black uppercase tracking-widest text-ink dark:text-white"
                      >
                        Edit
                      </Link>
                      {a.status === "DRAFT" && !isEditorPlus && (
                        <button
                          onClick={() => handleSubmit(a.id)}
                          className="h-9 px-3 inline-flex items-center rounded-lg bg-red text-white text-[12px] font-black uppercase tracking-widest"
                        >
                          Submit
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

