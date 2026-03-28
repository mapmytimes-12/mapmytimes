"use client";

import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { 
  Search, 
  Plus, 
  Edit, 
  Eye, 
  Trash2, 
  ChevronLeft, 
  ChevronRight,
  FileText
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { format } from "date-fns";
import { Article, Category, Role } from "@/types";
import { createClient } from "@/utils/supabase/client";
import { useAuth } from "@/components/auth/AuthProvider";
import { normalizeRole } from "@/lib/role";
import { hasPermission } from "@/lib/permissions";
import { submitForReview } from "@/utils/supabase/queries";
import Button from "@/components/ui/Button";
import CategoryBadge from "@/components/ui/CategoryBadge";
import clsx from "clsx";
import { useToast } from "@/components/ui/Toast";

function ModalShell({ open, onClose, children }: { open: boolean; onClose: () => void; children: ReactNode }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-sm flex items-center justify-center p-6">
      <div className="w-full max-w-xl bg-white dark:bg-[#1C1C1C] rounded-[32px] border border-gray-lt/10 dark:border-white/10 shadow-2xl overflow-hidden">
        <div className="p-8">{children}</div>
      </div>
      <button className="fixed inset-0" aria-label="Close" onClick={onClose} />
    </div>
  );
}

export default function ArticlesPage() {
  const { showToast } = useToast();
  const supabase = useMemo(() => createClient(), []);
  const { user } = useAuth();
  const role: Role = normalizeRole(user?.role);
  const canDelete = hasPermission(role, "article:delete");
  const ownOnly = role === "INTERN" || role === "REPORTER" || role === "SR_REPORTER";
  const [articles, setArticles] = useState<Article[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [langFilter, setLangFilter] = useState("all");
  const [active, setActive] = useState<Article | null>(null);
  const [rejectionOpen, setRejectionOpen] = useState(false);
  const [revisionOpen, setRevisionOpen] = useState(false);

  const statuses = ["all", "draft", "review", "revision_requested", "approved", "published", "rejected", "scheduled"];

  const statusBadge = (status?: string | null) => {
    const s = status || "draft";
    if (s === "draft") return { label: "Draft", cls: "bg-gray-100 text-gray-700" };
    if (s === "review") return { label: "Pending Review", cls: "bg-yellow-100 text-yellow-700" };
    if (s === "revision_requested") return { label: "Needs Revision", cls: "bg-amber-100 text-amber-800" };
    if (s === "approved") return { label: "Editor Approved", cls: "bg-blue-100 text-blue-700" };
    if (s === "published") return { label: "Published", cls: "bg-green-100 text-green-700" };
    if (s === "rejected") return { label: "Rejected", cls: "bg-red/10 text-red" };
    if (s === "scheduled") return { label: "Scheduled", cls: "bg-purple-100 text-purple-700" };
    return { label: s, cls: "bg-gray-100 text-gray-700" };
  };

  const parseRevisionNotes = (notes?: string | null) => {
    const raw = notes || "";
    const prefix = "MMT_REVISION_JSON:";
    if (!raw.startsWith(prefix)) return { raw, parsed: null as null | { notes?: string; sections?: string[]; priority?: string } };
    try {
      const parsed = JSON.parse(raw.slice(prefix.length)) as { notes?: string; sections?: string[]; priority?: string };
      return { raw, parsed };
    } catch {
      return { raw, parsed: null };
    }
  };

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const { data: cats } = await supabase
        .from("categories")
        .select("*")
        .order("name", { ascending: true }) as { data: any[] | null };
      setCategories((cats || []).map((c) => ({
        id: c.id,
        name: c.name,
        nameHindi: c.name_hindi,
        slug: c.slug,
      })));

      let authorId: string | null = null;
      if (ownOnly && user?.id) {
        const { data: a } = await supabase
          .from("authors")
          .select("id")
          .eq("user_id", user.id)
          .maybeSingle() as { data: { id: string } | null };
        authorId = a?.id || null;
      }

      let q = supabase
        .from("articles")
        .select("*, categories(*), authors(*)")
        .order("created_at", { ascending: false });

      if (ownOnly && authorId) q = q.eq("author_id", authorId);
      if (ownOnly && !authorId) q = q.eq("id", "__none__");

      const { data: rows, error } = await q as { data: any[] | null; error: any };
      if (error) throw error;

      const mapped: Article[] = (rows || []).map((r) => ({
        id: r.id,
        slug: r.slug,
        title: r.title,
        titleHindi: r.title_hindi,
        excerpt: r.excerpt,
        content: r.content,
        categoryId: r.category_id,
        authorId: r.author_id,
        publishedAt: r.published_at,
        imageUrl: r.image_url,
        tags: r.tags,
        lang: r.lang,
        isBreaking: r.is_breaking,
        isFeatured: r.is_featured,
        readTime: r.read_time,
        views: r.views || 0,
        status: r.status,
        statusHistory: r.status_history,
        reviewNotes: r.review_notes,
        reviewedBy: r.reviewed_by,
        reviewedAt: r.reviewed_at,
        assignedTo: r.assigned_to,
        assignedBy: r.assigned_by,
        createdAt: r.created_at,
        category: r.categories ? { id: r.categories.id, name: r.categories.name, nameHindi: r.categories.name_hindi, slug: r.categories.slug } : undefined,
        author: r.authors ? { id: r.authors.id, name: r.authors.name, role: r.authors.role, bio: r.authors.bio, avatarUrl: r.authors.avatar_url, socialLinks: r.authors.social_links, articleCount: r.authors.article_count, userId: r.authors.user_id } : undefined,
      }));
      setArticles(mapped);
    } catch (e: any) {
      showToast(e.message || "Failed to load articles", "error");
    } finally {
      setLoading(false);
    }
  }, [ownOnly, showToast, supabase, user?.id]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this article?")) {
      try {
        const { error } = await (supabase.from("articles") as any).delete().eq("id", id);
        if (error) throw error;
        setArticles(articles.filter(a => a.id !== id));
        showToast("Article deleted", "success");
      } catch (error) {
        showToast("Failed to delete article", "error");
      }
    }
  };

  const filteredArticles = articles.filter(article => {
    const matchesSearch = article.title.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = selectedCategory === "all" || article.categoryId === selectedCategory;
    const matchesStatus = statusFilter === "all" || article.status === statusFilter;
    const matchesLang = langFilter === "all" || article.lang === langFilter;
    return matchesSearch && matchesCategory && matchesStatus && matchesLang;
  });

  const tableColCount = ownOnly ? 8 : 9;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="font-playfair text-2xl font-black text-ink dark:text-white">
          {ownOnly ? "My Articles" : "All Articles"}
        </h1>
        <Link href="/dashboard/articles/new">
          <Button className="!bg-red text-white h-10 px-5 text-sm font-bold rounded-lg shadow-sm hover:opacity-90 transition-all">
            <Plus size={18} className="mr-2" /> New Article
          </Button>
        </Link>
      </div>

      {/* Toolbar */}
      <div className="flex gap-3 items-center mb-5">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray" size={16} />
          <input
            type="text"
            placeholder="Search articles..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-white border border-gray-200 rounded-lg px-4 py-2.5 pl-10 w-64 text-sm outline-none focus:border-red transition-all"
          />
        </div>

        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="bg-white border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none cursor-pointer hover:border-gray-300 transition-all min-w-[160px]"
        >
          <option value="all">All Categories</option>
          {categories.map(cat => (
            <option key={cat.id} value={cat.id}>{cat.name}</option>
          ))}
        </select>

        <div className="flex bg-gray-100/50 p-1 rounded-lg">
          {statuses.map(status => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={clsx(
                "px-3 py-1.5 rounded-md text-[11px] font-bold uppercase tracking-wider transition-all",
                statusFilter === status 
                  ? "bg-white text-ink shadow-sm" 
                  : "text-gray hover:text-ink"
              )}
            >
              {status}
            </button>
          ))}
        </div>

        <div className="flex bg-gray-100/50 p-1 rounded-lg ml-2">
          {["all", "en", "hi"].map(lang => (
            <button
              key={lang}
              onClick={() => setLangFilter(lang)}
              className={clsx(
                "px-3 py-1.5 rounded-md text-[11px] font-bold uppercase tracking-wider transition-all",
                langFilter === lang 
                  ? "bg-ink text-white shadow-sm" 
                  : "text-gray hover:text-ink"
              )}
            >
              {lang}
            </button>
          ))}
        </div>
      </div>

      {/* Table / Card List */}
      <div className="bg-white dark:bg-[#1C1C1C] rounded-xl border border-gray-200 dark:border-white/10 shadow-sm overflow-hidden transition-colors duration-300">
        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-black/30 text-[11px] uppercase tracking-wider text-gray dark:text-gray-lt border-b border-gray-200 dark:border-white/10">
              <tr>
                <th className="px-4 py-3 text-left w-10">
                  <input type="checkbox" className="rounded border-gray-300 text-red focus:ring-red" />
                </th>
                <th className="px-4 py-3 text-left w-[48px]">Thumb</th>
                <th className="px-4 py-3 text-left">Title</th>
                {!ownOnly && <th className="px-4 py-3 text-left">Author</th>}
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-left">Lang</th>
                <th className="px-4 py-3 text-left">Views</th>
                <th className="px-4 py-3 text-left">Date</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-white/5">
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan={tableColCount} className="px-4 py-6 bg-gray-50/50" />
                  </tr>
                ))
              ) : filteredArticles.length > 0 ? (
                filteredArticles.map((article) => (
                  <tr key={article.id} className="hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                    <td className="px-4 py-4">
                      <input type="checkbox" className="rounded border-gray-300 text-red focus:ring-red" />
                    </td>
                    <td className="px-4 py-4">
                      <div className="relative w-12 h-12 rounded overflow-hidden border border-gray-100 bg-gray-50">
                        {article.imageUrl ? (
                          <Image src={article.imageUrl} alt="" fill className="object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-300">
                            <FileText size={16} />
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-4 min-w-[240px]">
                      <div className="min-w-0">
                        <span className="block text-sm font-bold text-ink dark:text-white truncate mb-1">
                          {article.title}
                        </span>
                        <span className="inline-block text-[11px] font-medium px-2 py-0.5 rounded-full bg-gray-100 dark:bg-white/5 text-gray-600 dark:text-gray-lt">
                          {article.category?.name}
                        </span>
                      </div>
                    </td>
                    {!ownOnly && (
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-gray-100 dark:bg-white/5 flex items-center justify-center text-[11px] font-bold text-gray-600 dark:text-gray-lt border border-gray-200 dark:border-white/10">
                            {article.author?.name?.charAt(0)}
                          </div>
                          <span className="text-xs font-medium text-ink dark:text-white">{article.author?.name}</span>
                        </div>
                      </td>
                    )}
                    <td className="px-4 py-4">
                      {(() => {
                        const b = statusBadge(article.status as any);
                        return (
                          <div className="space-y-1">
                            <span className={clsx("text-[11px] font-medium px-2 py-0.5 rounded-full inline-block", b.cls)}>
                              {b.label}
                            </span>
                            {article.status === "rejected" && article.reviewNotes && (
                              <button
                                onClick={() => {
                                  setActive(article);
                                  setRejectionOpen(true);
                                }}
                                className="block text-[10px] font-black uppercase tracking-widest text-red hover:underline"
                              >
                                View Rejection Reason
                              </button>
                            )}
                            {article.status === "revision_requested" && (
                              <div className="flex items-center gap-3">
                                <button
                                  onClick={() => {
                                    setActive(article);
                                    setRevisionOpen(true);
                                  }}
                                  className="text-[10px] font-black uppercase tracking-widest text-amber-700 hover:underline"
                                >
                                  View Revision Notes
                                </button>
                                {hasPermission(role, "article:submit_review") && (
                                  <button
                                    onClick={async () => {
                                      try {
                                        await submitForReview(article.id);
                                        showToast("Re-submitted for review", "success");
                                        await fetchData();
                                      } catch (e: any) {
                                        showToast(e.message || "Failed to re-submit", "error");
                                      }
                                    }}
                                    className="text-[10px] font-black uppercase tracking-widest text-red hover:underline"
                                  >
                                    Re-submit
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })()}
                    </td>
                    <td className="px-4 py-4">
                      <span className="text-[11px] font-bold uppercase text-gray-500">
                        {article.lang}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-xs font-medium text-ink">
                      {article.views.toLocaleString()}
                    </td>
                    <td className="px-4 py-4 text-[11px] text-gray whitespace-nowrap">
                      {format(new Date(article.createdAt), "MMM d, yyyy")}
                    </td>
                    <td className="px-4 py-4 text-right">
                      <div className="flex justify-end gap-1">
                        <Link href={`/dashboard/articles/${article.id}/edit`}>
                          <button title="Edit" className="p-2 text-gray hover:text-red transition-colors">
                            <Edit size={16} />
                          </button>
                        </Link>
                        <Link href={`/article/${article.slug}`} target="_blank">
                          <button title="Preview" className="p-2 text-gray hover:text-blue-600 transition-colors">
                            <Eye size={16} />
                          </button>
                        </Link>
                        {canDelete && (
                          <button 
                            title="Delete" 
                            onClick={() => handleDelete(article.id)}
                            className="p-2 text-gray hover:text-red transition-colors"
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={tableColCount} className="px-4 py-20 text-center">
                    <div className="flex flex-col items-center gap-2 text-gray">
                      <FileText size={40} strokeWidth={1.5} />
                      <p className="text-sm">No articles found</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Card List */}
        <div className="md:hidden divide-y divide-gray-100 dark:divide-white/10">
          {loading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="p-4 animate-pulse bg-white dark:bg-[#1C1C1C] space-y-3">
                <div className="flex gap-3">
                  <div className="w-16 h-16 bg-gray-100 rounded-lg" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-gray-100 rounded w-3/4" />
                    <div className="h-3 bg-gray-100 rounded w-1/2" />
                  </div>
                </div>
              </div>
            ))
          ) : filteredArticles.length > 0 ? (
            filteredArticles.map((article) => (
              <div key={article.id} className="p-4 bg-white dark:bg-[#1C1C1C] flex flex-col gap-3">
                <div className="flex gap-4">
                  <div className="relative w-16 h-16 rounded-lg overflow-hidden border border-gray-100 bg-gray-50 shrink-0">
                    {article.imageUrl ? (
                      <Image src={article.imageUrl} alt="" fill className="object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-300">
                        <FileText size={20} />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <span className="block text-sm font-bold text-ink line-clamp-2 leading-tight">
                        {article.title}
                      </span>
                      {(() => {
                        const b = statusBadge(article.status as any);
                        return (
                          <span className={clsx("text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0", b.cls)}>
                            {b.label}
                          </span>
                        );
                      })()}
                    </div>
                    <div className="flex items-center gap-2 mt-2">
                      <CategoryBadge category={article.category?.name || "News"} />
                      <span className="text-[10px] font-bold uppercase text-gray-500 dark:text-gray-lt bg-gray-100 dark:bg-white/5 px-1.5 py-0.5 rounded">
                        {article.lang}
                      </span>
                      <span className="text-[10px] font-medium text-gray-400 dark:text-gray-lt">
                        {format(new Date(article.createdAt), "MMM d")}
                      </span>
                    </div>
                    {article.status === "rejected" && article.reviewNotes && (
                      <button
                        onClick={() => {
                          setActive(article);
                          setRejectionOpen(true);
                        }}
                        className="mt-2 text-[10px] font-black uppercase tracking-widest text-red hover:underline"
                      >
                        View Rejection Reason
                      </button>
                    )}
                    {article.status === "revision_requested" && (
                      <div className="mt-2 flex items-center gap-3">
                        <button
                          onClick={() => {
                            setActive(article);
                            setRevisionOpen(true);
                          }}
                          className="text-[10px] font-black uppercase tracking-widest text-amber-700 hover:underline"
                        >
                          View Revision Notes
                        </button>
                        {hasPermission(role, "article:submit_review") && (
                          <button
                            onClick={async () => {
                              try {
                                await submitForReview(article.id);
                                showToast("Re-submitted for review", "success");
                                await fetchData();
                              } catch (e: any) {
                                showToast(e.message || "Failed to re-submit", "error");
                              }
                            }}
                            className="text-[10px] font-black uppercase tracking-widest text-red hover:underline"
                          >
                            Re-submit
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-gray-50">
                  {!ownOnly ? (
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-gray-100 dark:bg-white/5 flex items-center justify-center text-[10px] font-bold text-gray-600 dark:text-gray-lt border border-gray-200 dark:border-white/10">
                        {article.author?.name?.charAt(0)}
                      </div>
                      <span className="text-[11px] font-medium text-gray-600 dark:text-gray-lt">{article.author?.name}</span>
                    </div>
                  ) : (
                    <div className="text-[11px] font-medium text-gray-600 dark:text-gray-lt">
                      {article.views.toLocaleString()} views
                    </div>
                  )}
                  <div className="flex gap-3">
                    <Link href={`/dashboard/articles/${article.id}/edit`}>
                      <Edit size={16} className="text-gray dark:text-gray-lt" />
                    </Link>
                    <Link href={`/article/${article.slug}`} target="_blank">
                      <Eye size={16} className="text-gray dark:text-gray-lt" />
                    </Link>
                    {canDelete && (
                      <button onClick={() => handleDelete(article.id)} aria-label="Delete article">
                        <Trash2 size={16} className="text-red/70" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))
          ) : null}
        </div>

        {/* Pagination */}
        <div className="px-6 py-4 border-t border-gray-200 flex flex-col sm:flex-row items-center justify-between bg-white mt-5 pt-4 gap-4">
          <p className="text-sm text-gray">
            Showing <span className="font-medium text-ink">1-{filteredArticles.length}</span> of {articles.length}
          </p>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="!rounded-lg h-9 px-4 border-gray-200 text-gray hover:bg-gray-50">
              <ChevronLeft size={16} className="mr-1" /> Prev
            </Button>
            <Button variant="outline" size="sm" className="!rounded-lg h-9 px-4 border-gray-200 text-gray hover:bg-gray-50">
              Next <ChevronRight size={16} className="ml-1" />
            </Button>
          </div>
        </div>
      </div>

      <ModalShell
        open={rejectionOpen}
        onClose={() => {
          setRejectionOpen(false);
          setActive(null);
        }}
      >
        <div className="space-y-6">
          <div className="space-y-2">
            <p className="text-[10px] font-black uppercase tracking-widest text-red">Rejected</p>
            <h3 className="font-playfair text-2xl font-black text-ink dark:text-white">{active?.title}</h3>
            {active?.reviewedAt && (
              <p className="text-sm text-gray dark:text-gray-lt">
                Rejected on <span className="font-bold">{format(new Date(active.reviewedAt), "MMM d, yyyy · h:mm a")}</span>
              </p>
            )}
          </div>

          <div className="bg-paper-warm/40 dark:bg-black/30 border border-gray-lt/10 dark:border-white/10 rounded-2xl p-5">
            <p className="text-[11px] font-black uppercase tracking-widest text-gray dark:text-gray-lt mb-2">Reason</p>
            <p className="text-sm text-ink dark:text-white leading-relaxed whitespace-pre-wrap">
              {active?.reviewNotes || "No reason provided."}
            </p>
          </div>

          <div className="flex justify-end gap-3">
            <Button variant="ghost" className="h-11 px-6 rounded-xl" onClick={() => setRejectionOpen(false)}>
              Close
            </Button>
            {active?.id && (
              <Link href={`/dashboard/articles/${active.id}/edit`}>
                <Button variant="primary" className="h-11 px-6 rounded-xl !bg-red hover:!bg-red-dark text-[11px] font-black uppercase tracking-widest">
                  Edit Article
                </Button>
              </Link>
            )}
          </div>
        </div>
      </ModalShell>

      <ModalShell
        open={revisionOpen}
        onClose={() => {
          setRevisionOpen(false);
          setActive(null);
        }}
      >
        {(() => {
          const { raw, parsed } = parseRevisionNotes(active?.reviewNotes);
          const notes = parsed?.notes || raw;
          const sections = parsed?.sections || [];
          const priority = parsed?.priority;
          return (
            <div className="space-y-6">
              <div className="space-y-2">
                <p className="text-[10px] font-black uppercase tracking-widest text-amber-700">Revision Requested</p>
                <h3 className="font-playfair text-2xl font-black text-ink dark:text-white">{active?.title}</h3>
                {active?.reviewedAt && (
                  <p className="text-sm text-gray dark:text-gray-lt">
                    Requested on <span className="font-bold">{format(new Date(active.reviewedAt), "MMM d, yyyy · h:mm a")}</span>
                  </p>
                )}
              </div>

              {priority && (
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-black uppercase tracking-widest text-gray dark:text-gray-lt">Priority</span>
                  <span className="text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full bg-amber-100 text-amber-800">
                    {priority}
                  </span>
                </div>
              )}

              {sections.length > 0 && (
                <div className="bg-paper-warm/40 dark:bg-black/30 border border-gray-lt/10 dark:border-white/10 rounded-2xl p-5">
                  <p className="text-[11px] font-black uppercase tracking-widest text-gray dark:text-gray-lt mb-3">Sections to Fix</p>
                  <div className="flex flex-wrap gap-2">
                    {sections.map((s) => (
                      <span key={s} className="px-3 py-1 rounded-full border border-gray-lt/20 dark:border-white/10 text-[11px] font-black uppercase tracking-widest text-gray dark:text-gray-lt bg-white dark:bg-[#1C1C1C]">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="bg-paper-warm/40 dark:bg-black/30 border border-gray-lt/10 dark:border-white/10 rounded-2xl p-5">
                <p className="text-[11px] font-black uppercase tracking-widest text-gray dark:text-gray-lt mb-2">Notes</p>
                <p className="text-sm text-ink dark:text-white leading-relaxed whitespace-pre-wrap">
                  {notes || "No notes provided."}
                </p>
              </div>

              <div className="flex justify-end gap-3">
                <Button variant="ghost" className="h-11 px-6 rounded-xl" onClick={() => setRevisionOpen(false)}>
                  Close
                </Button>
                {active?.id && hasPermission(role, "article:submit_review") && (
                  <Button
                    variant="primary"
                    className="h-11 px-6 rounded-xl !bg-red hover:!bg-red-dark text-[11px] font-black uppercase tracking-widest"
                    onClick={async () => {
                      try {
                        await submitForReview(active.id);
                        setRevisionOpen(false);
                        setActive(null);
                        showToast("Re-submitted for review", "success");
                        await fetchData();
                      } catch (e: any) {
                        showToast(e.message || "Failed to re-submit", "error");
                      }
                    }}
                  >
                    Re-submit for Review
                  </Button>
                )}
              </div>
            </div>
          );
        })()}
      </ModalShell>
    </div>
  );
}
