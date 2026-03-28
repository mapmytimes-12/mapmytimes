import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { normalizeRole } from "@/lib/role";
import type { Role } from "@/types";
import { 
  getArticlesForDashboard, 
  getTrendingArticles 
} from "@/lib/supabase/queries";
import {
  FileText,
  Eye,
  Zap,
  AlertCircle,
  Plus,
  BarChart2,
  Users,
  CheckCircle,
  Clock,
  Send,
  Shield,
  Settings
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { format } from "date-fns";
import clsx from "clsx";

export const dynamic = "force-dynamic";

const ROLE_LABEL: Record<Role, string> = {
  INTERN: "Intern",
  REPORTER: "Reporter",
  SR_REPORTER: "Senior Reporter",
  EDITOR: "Editor",
  EDITOR_IN_CHIEF: "Editor-in-Chief",
  ADMIN: "Admin",
  SUPER_ADMIN: "Super Admin",
};

function StatusBadge({ status }: { status?: string | null }) {
  const s = status || "draft";
  const cls =
    s === "published"
      ? "bg-green-50 text-green-700"
      : s === "review"
        ? "bg-gold/10 text-gold"
        : s === "scheduled"
          ? "bg-blue-50 text-blue-700"
          : "bg-gray-lt/10 text-gray";

  return (
    <span className={clsx("text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded-md", cls)}>
      {s}
    </span>
  );
}

export default async function DashboardPage() {
  const supabase = createClient(cookies());
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/dashboard");

  const { data: profile } = await supabase
    .from("users")
    .select("id, name, email, role, created_at")
    .eq("id", user.id)
    .maybeSingle() as { data: any | null };

  const role = normalizeRole(profile?.role ?? user.user_metadata?.role) as Role;
  const displayName = (profile?.name || user.user_metadata?.name || user.email || "User") as string;

  const { data: authorRow } = await supabase
    .from("authors")
    .select("id")
    .eq("user_id", user.id)
    .maybeSingle() as { data: { id: string } | null };

  const authorId = authorRow?.id || null;

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const todayISO = todayStart.toISOString();

  const [trending, portalRecent] = await Promise.all([
    getTrendingArticles(5),
    getArticlesForDashboard(),
  ]);

  const [myDraftsCount, myReviewCount, myPublishedCount, myArticles] = authorId
    ? await Promise.all([
        supabase.from("articles").select("id", { count: "exact", head: true }).eq("author_id", authorId).eq("status", "draft"),
        supabase.from("articles").select("id", { count: "exact", head: true }).eq("author_id", authorId).eq("status", "review"),
        supabase.from("articles").select("id", { count: "exact", head: true }).eq("author_id", authorId).eq("status", "published"),
        supabase
          .from("articles")
          .select("*, categories(*), authors(*)")
          .eq("author_id", authorId)
          .order("created_at", { ascending: false })
          .limit(10),
      ])
    : [
        { count: 0 } as any,
        { count: 0 } as any,
        { count: 0 } as any,
        { data: [] } as any,
      ];

  const myDrafts = myDraftsCount.count || 0;
  const myReview = myReviewCount.count || 0;
  const myPublished = myPublishedCount.count || 0;

  const myRows = (myArticles.data || []) as any[];

  const reviewQueueRes = await supabase
    .from("articles")
    .select("*, categories(*), authors(*)", { count: "exact" })
    .eq("status", "review")
    .order("created_at", { ascending: false })
    .limit(10) as { data: any[] | null; count: number | null };

  const reviewQueue = reviewQueueRes.data || [];
  const reviewCount = reviewQueueRes.count || 0;

  const { count: publishedTodayCount } = await supabase
    .from("articles")
    .select("id", { count: "exact", head: true })
    .eq("status", "published")
    .gte("published_at", todayISO) as { count: number | null };

  const { count: usersCount } = await supabase
    .from("users")
    .select("id", { count: "exact", head: true }) as { count: number | null };

  const { count: totalArticlesCount } = await supabase
    .from("articles")
    .select("id", { count: "exact", head: true }) as { count: number | null };

  const { data: recentUsers } = await supabase
    .from("users")
    .select("id, name, email, role, created_at")
    .order("created_at", { ascending: false })
    .limit(6) as { data: any[] | null };

  const { data: roleUsers } = await supabase
    .from("users")
    .select("role")
    .limit(5000) as { data: { role: Role | null }[] | null };

  const roleDistribution = (roleUsers || []).reduce<Record<string, number>>((acc, r) => {
    const rr = normalizeRole(r.role) as Role;
    acc[rr] = (acc[rr] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between gap-6">
        <div className="space-y-1">
          <h1 className="font-playfair text-3xl font-black text-ink dark:text-white italic">
            Dashboard
          </h1>
          <p className="text-sm text-gray dark:text-gray-lt">
            {ROLE_LABEL[role]} view for {displayName}
          </p>
        </div>
        <Link
          href="/dashboard/articles/new"
          className="bg-red text-white px-6 py-3 rounded-2xl text-[11px] font-black uppercase tracking-widest hover:bg-red-dark transition-all shadow-lg shadow-red/20 flex items-center gap-2"
        >
          <Plus size={18} /> Write New Article
        </Link>
      </div>

      {(role === "INTERN" || role === "REPORTER" || role === "SR_REPORTER") && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white dark:bg-[#1C1C1C] rounded-2xl p-6 border border-gray-lt/10 dark:border-white/5 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-red/5 text-red">
                  <FileText size={22} />
                </div>
                <span className="text-[10px] font-black uppercase tracking-widest text-gray-lt">My Drafts</span>
              </div>
              <p className="mt-5 font-playfair text-3xl font-black text-ink dark:text-white">{myDrafts}</p>
            </div>
            <div className="bg-white dark:bg-[#1C1C1C] rounded-2xl p-6 border border-gray-lt/10 dark:border-white/5 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-gold/10 text-gold">
                  <Clock size={22} />
                </div>
                <span className="text-[10px] font-black uppercase tracking-widest text-gray-lt">Submitted</span>
              </div>
              <p className="mt-5 font-playfair text-3xl font-black text-ink dark:text-white">{myReview}</p>
            </div>
            <div className="bg-white dark:bg-[#1C1C1C] rounded-2xl p-6 border border-gray-lt/10 dark:border-white/5 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-gray-lt/10 text-ink dark:text-white">
                  <Eye size={22} />
                </div>
                <span className="text-[10px] font-black uppercase tracking-widest text-gray-lt">Published</span>
              </div>
              <p className="mt-5 font-playfair text-3xl font-black text-ink dark:text-white">{myPublished}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-8">
            <div className="bg-white dark:bg-[#1C1C1C] rounded-2xl border border-gray-lt/10 dark:border-white/5 shadow-sm overflow-hidden">
              <div className="px-6 py-5 border-b border-gray-lt/10 dark:border-white/5 flex justify-between items-center">
                <h3 className="text-sm font-bold text-ink dark:text-white uppercase tracking-widest">My Articles</h3>
                <Link href="/dashboard/articles" className="text-red text-xs font-bold hover:underline">View All</Link>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-paper-warm/50 dark:bg-black/30 text-[10px] text-gray-lt font-black uppercase tracking-[0.15em] border-b border-gray-lt/10 dark:border-white/5">
                    <tr>
                      <th className="px-6 py-4 text-left font-black">Story</th>
                      <th className="px-6 py-4 text-left font-black">Status</th>
                      <th className="px-6 py-4 text-left font-black">Date</th>
                      {role !== "INTERN" && <th className="px-6 py-4 text-left font-black">Views</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-lt/5 dark:divide-white/5">
                    {myRows.slice(0, 8).map((row) => (
                      <tr key={row.id} className="hover:bg-paper dark:hover:bg-white/5 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-4">
                            <div className="relative w-12 h-12 rounded-lg overflow-hidden shrink-0 border border-gray-lt/10 dark:border-white/5">
                              {row.image_url ? (
                                <Image src={row.image_url} alt="" fill className="object-cover" />
                              ) : (
                                <div className="w-full h-full bg-paper dark:bg-black/30 flex items-center justify-center text-red">
                                  <FileText size={16} />
                                </div>
                              )}
                            </div>
                            <div className="min-w-0">
                              <span className="block text-[13px] font-bold text-ink dark:text-white truncate hover:text-red transition-colors">
                                {row.title}
                              </span>
                              <span className="text-[10px] font-bold text-gray-lt uppercase tracking-wider">
                                {row.categories?.name}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <StatusBadge status={row.status} />
                        </td>
                        <td className="px-6 py-4 text-xs font-medium text-gray-lt">
                          {format(new Date(row.created_at), "MMM d, yyyy")}
                        </td>
                        {role !== "INTERN" && (
                          <td className="px-6 py-4 text-xs font-bold text-ink dark:text-white">
                            {(row.views || 0).toLocaleString()}
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="space-y-6">
              {role === "INTERN" && (
                <div className="bg-ink dark:bg-black rounded-2xl p-6 text-white overflow-hidden relative">
                  <div className="space-y-3 relative z-10">
                    <h4 className="text-sm font-bold uppercase tracking-widest">Tips</h4>
                    <p className="text-xs text-white/70 leading-relaxed">
                      Your article will be reviewed by an Editor. Focus on sourcing, clarity, and headline quality.
                    </p>
                    <Link href="/dashboard/articles/new" className="inline-block text-[11px] font-black uppercase tracking-widest text-white border-b border-red pb-1 hover:text-red transition-colors">
                      Start Writing
                    </Link>
                  </div>
                  <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-red/10 rounded-full blur-3xl" />
                </div>
              )}

              {role === "SR_REPORTER" && (
                <Link
                  href="/dashboard/assign"
                  className="bg-red text-white rounded-2xl px-6 py-5 flex items-center gap-3 hover:bg-red-dark transition-all shadow-lg shadow-red/10"
                >
                  <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                    <Send size={22} />
                  </div>
                  <div className="text-left">
                    <span className="block text-sm font-bold">Assign Story</span>
                    <span className="block text-[11px] text-white/70">Manage team assignments</span>
                  </div>
                </Link>
              )}

              <div className="bg-white dark:bg-[#1C1C1C] rounded-2xl border border-gray-lt/10 dark:border-white/5 shadow-sm p-6">
                <h3 className="text-sm font-bold text-ink dark:text-white uppercase tracking-widest mb-6">Trending Now</h3>
                <div className="space-y-6">
                  {trending.map((article, i) => (
                    <div key={article.id} className="space-y-2">
                      <div className="flex justify-between items-start gap-4">
                        <div className="flex gap-3">
                          <span className="font-playfair text-xl font-black text-gray-lt/30">0{i + 1}</span>
                          <span className="text-[13px] font-bold text-ink dark:text-white leading-snug line-clamp-2">{article.title}</span>
                        </div>
                        <span className="text-[11px] font-bold text-gray-lt whitespace-nowrap">{(article.views / 1000).toFixed(1)}k</span>
                      </div>
                      <div className="relative h-1 w-full bg-gray-lt/10 rounded-full overflow-hidden">
                        <div
                          className="absolute top-0 left-0 h-full bg-red/40 rounded-full"
                          style={{ width: `${Math.min((article.views / 5000) * 100, 100)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {role === "SR_REPORTER" && (
            <div className="bg-white dark:bg-[#1C1C1C] rounded-2xl border border-gray-lt/10 dark:border-white/5 shadow-sm overflow-hidden">
              <div className="px-6 py-5 border-b border-gray-lt/10 dark:border-white/5 flex justify-between items-center">
                <h3 className="text-sm font-bold text-ink dark:text-white uppercase tracking-widest">Team Articles</h3>
                <span className="text-[11px] font-black text-gray dark:text-gray-lt">Pending Assignments: 0</span>
              </div>
              <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {portalRecent.slice(0, 6).map((a) => (
                  <Link key={a.id} href={`/dashboard/articles`} className="bg-paper-warm/30 dark:bg-black/30 border border-gray-lt/10 dark:border-white/5 rounded-2xl p-5 hover:border-red/30 transition-colors">
                    <p className="text-[10px] font-black uppercase tracking-widest text-red">{a.category?.name}</p>
                    <p className="mt-2 font-playfair text-lg font-black text-ink dark:text-white line-clamp-2">{a.title}</p>
                    <p className="mt-3 text-[11px] text-gray-lt font-bold uppercase tracking-widest">{a.author?.name}</p>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {(role === "EDITOR" || role === "EDITOR_IN_CHIEF") && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className={clsx(
              "rounded-2xl p-6 border shadow-sm",
              reviewCount > 0 ? "bg-red/5 border-red/20" : "bg-white dark:bg-[#1C1C1C] border-gray-lt/10 dark:border-white/5"
            )}>
              <div className="flex items-center justify-between">
                <div className={clsx(
                  "w-12 h-12 rounded-xl flex items-center justify-center",
                  reviewCount > 0 ? "bg-red text-white" : "bg-gold/10 text-gold"
                )}>
                  <Clock size={22} />
                </div>
                <span className={clsx(
                  "text-[10px] font-black uppercase tracking-widest",
                  reviewCount > 0 ? "text-red" : "text-gray-lt"
                )}>
                  Review Queue
                </span>
              </div>
              <p className="mt-5 font-playfair text-3xl font-black text-ink dark:text-white">{reviewCount}</p>
            </div>

            <div className="bg-white dark:bg-[#1C1C1C] rounded-2xl p-6 border border-gray-lt/10 dark:border-white/5 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-green-50 text-green-700">
                  <CheckCircle size={22} />
                </div>
                <span className="text-[10px] font-black uppercase tracking-widest text-gray-lt">Approved Today</span>
              </div>
              <p className="mt-5 font-playfair text-3xl font-black text-ink dark:text-white">{publishedTodayCount || 0}</p>
            </div>

            <div className="bg-white dark:bg-[#1C1C1C] rounded-2xl p-6 border border-gray-lt/10 dark:border-white/5 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-gray-lt/10 text-gray">
                  <AlertCircle size={22} />
                </div>
                <span className="text-[10px] font-black uppercase tracking-widest text-gray-lt">Rejected Today</span>
              </div>
              <p className="mt-5 font-playfair text-3xl font-black text-ink dark:text-white">0</p>
            </div>

            {role === "EDITOR_IN_CHIEF" ? (
              <div className="bg-white dark:bg-[#1C1C1C] rounded-2xl p-6 border border-gray-lt/10 dark:border-white/5 shadow-sm">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-red/10 text-red">
                    <Shield size={22} />
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-widest text-gray-lt">Final Approval</span>
                </div>
                <p className="mt-5 font-playfair text-3xl font-black text-ink dark:text-white">{reviewCount}</p>
              </div>
            ) : (
              <div className="bg-white dark:bg-[#1C1C1C] rounded-2xl p-6 border border-gray-lt/10 dark:border-white/5 shadow-sm">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-gray-lt/10 text-ink dark:text-white">
                    <BarChart2 size={22} />
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-widest text-gray-lt">Team Activity</span>
                </div>
                <p className="mt-5 font-playfair text-3xl font-black text-ink dark:text-white">{portalRecent.length}</p>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-8">
            <div className="bg-white dark:bg-[#1C1C1C] rounded-2xl border border-gray-lt/10 dark:border-white/5 shadow-sm overflow-hidden">
              <div className="px-6 py-5 border-b border-gray-lt/10 dark:border-white/5 flex justify-between items-center">
                <h3 className="text-sm font-bold text-ink dark:text-white uppercase tracking-widest">Articles Pending Review</h3>
                <Link href="/dashboard/review" className="text-red text-xs font-bold hover:underline">Open Queue</Link>
              </div>
              <div className="divide-y divide-gray-lt/5 dark:divide-white/5">
                {reviewQueue.slice(0, 8).map((row) => (
                  <div key={row.id} className="p-6 flex items-start justify-between gap-6 hover:bg-paper dark:hover:bg-white/5 transition-colors">
                    <div className="min-w-0 space-y-2">
                      <p className="text-[10px] font-black uppercase tracking-widest text-red">{row.categories?.name}</p>
                      <p className="font-playfair text-xl font-black text-ink dark:text-white line-clamp-2">
                        {row.title}
                      </p>
                      <p className="text-[11px] font-bold uppercase tracking-widest text-gray-lt">
                        {row.authors?.name} • {format(new Date(row.created_at), "MMM d, yyyy")}
                      </p>
                    </div>
                    <StatusBadge status={row.status} />
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-6">
              <div className="bg-white dark:bg-[#1C1C1C] rounded-2xl border border-gray-lt/10 dark:border-white/5 shadow-sm p-6">
                <h3 className="text-sm font-bold text-ink dark:text-white uppercase tracking-widest mb-6">Trending Now</h3>
                <div className="space-y-6">
                  {trending.map((article, i) => (
                    <div key={article.id} className="space-y-2">
                      <div className="flex justify-between items-start gap-4">
                        <div className="flex gap-3">
                          <span className="font-playfair text-xl font-black text-gray-lt/30">0{i + 1}</span>
                          <span className="text-[13px] font-bold text-ink dark:text-white leading-snug line-clamp-2">{article.title}</span>
                        </div>
                        <span className="text-[11px] font-bold text-gray-lt whitespace-nowrap">{(article.views / 1000).toFixed(1)}k</span>
                      </div>
                      <div className="relative h-1 w-full bg-gray-lt/10 rounded-full overflow-hidden">
                        <div
                          className="absolute top-0 left-0 h-full bg-red/40 rounded-full"
                          style={{ width: `${Math.min((article.views / 5000) * 100, 100)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {role === "EDITOR_IN_CHIEF" && (
                <div className="bg-ink dark:bg-black rounded-2xl p-6 text-white overflow-hidden relative">
                  <div className="relative z-10 space-y-4">
                    <h4 className="text-sm font-bold uppercase tracking-widest">Override Requests</h4>
                    <p className="text-xs text-white/70 leading-relaxed">No override requests pending.</p>
                    <Link href="/dashboard/approval" className="inline-block text-[11px] font-black uppercase tracking-widest text-white border-b border-red pb-1 hover:text-red transition-colors">
                      Go to Final Approval
                    </Link>
                  </div>
                  <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-red/10 rounded-full blur-3xl" />
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {(role === "ADMIN" || role === "SUPER_ADMIN") && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white dark:bg-[#1C1C1C] rounded-2xl p-6 border border-gray-lt/10 dark:border-white/5 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-red/5 text-red">
                  <Users size={22} />
                </div>
                <span className="text-[10px] font-black uppercase tracking-widest text-gray-lt">Users</span>
              </div>
              <p className="mt-5 font-playfair text-3xl font-black text-ink dark:text-white">{usersCount || 0}</p>
            </div>

            <div className="bg-white dark:bg-[#1C1C1C] rounded-2xl p-6 border border-gray-lt/10 dark:border-white/5 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-gold/10 text-gold">
                  <FileText size={22} />
                </div>
                <span className="text-[10px] font-black uppercase tracking-widest text-gray-lt">Articles</span>
              </div>
              <p className="mt-5 font-playfair text-3xl font-black text-ink dark:text-white">{totalArticlesCount || 0}</p>
            </div>

            <div className="bg-white dark:bg-[#1C1C1C] rounded-2xl p-6 border border-gray-lt/10 dark:border-white/5 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-gray-lt/10 text-ink dark:text-white">
                  <BarChart2 size={22} />
                </div>
                <span className="text-[10px] font-black uppercase tracking-widest text-gray-lt">Daily Traffic</span>
              </div>
              <p className="mt-5 font-playfair text-3xl font-black text-ink dark:text-white">{trending.reduce((a, t) => a + t.views, 0).toLocaleString()}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-8">
            <div className="bg-white dark:bg-[#1C1C1C] rounded-2xl border border-gray-lt/10 dark:border-white/5 shadow-sm overflow-hidden">
              <div className="px-6 py-5 border-b border-gray-lt/10 dark:border-white/5 flex justify-between items-center">
                <h3 className="text-sm font-bold text-ink dark:text-white uppercase tracking-widest">Recent User Registrations</h3>
                <Link href="/dashboard/users" className="text-red text-xs font-bold hover:underline">Manage</Link>
              </div>
              <div className="divide-y divide-gray-lt/5 dark:divide-white/5">
                {(recentUsers || []).map((u) => (
                  <div key={u.id} className="px-6 py-5 flex items-center justify-between gap-6">
                    <div className="min-w-0">
                      <p className="text-sm font-black text-ink dark:text-white truncate">{u.name || u.email}</p>
                      <p className="text-[11px] font-bold uppercase tracking-widest text-gray-lt">
                        {u.email} • {format(new Date(u.created_at), "MMM d, yyyy")}
                      </p>
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded-md bg-paper-warm/50 dark:bg-black/30 text-gray dark:text-gray-lt">
                      {normalizeRole(u.role)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-6">
              <div className="bg-ink dark:bg-black rounded-2xl p-6 text-white overflow-hidden relative">
                <div className="relative z-10 space-y-4">
                  <h4 className="text-sm font-bold uppercase tracking-widest">System Health</h4>
                  <p className="text-xs text-white/70 leading-relaxed">
                    API: OK • Database: OK • Cache: OK
                  </p>
                  <Link href="/dashboard/settings" className="inline-flex items-center gap-2 text-[11px] font-black uppercase tracking-widest text-white border-b border-red pb-1 hover:text-red transition-colors">
                    <Settings size={14} /> System Settings
                  </Link>
                </div>
                <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-red/10 rounded-full blur-3xl" />
              </div>

              {role === "SUPER_ADMIN" && (
                <div className="bg-white dark:bg-[#1C1C1C] rounded-2xl border border-gray-lt/10 dark:border-white/5 shadow-sm p-6">
                  <h3 className="text-sm font-bold text-ink dark:text-white uppercase tracking-widest mb-6">Role Distribution</h3>
                  <div className="space-y-3">
                    {Object.entries(ROLE_LABEL).map(([r, label]) => (
                      <div key={r} className="flex items-center justify-between">
                        <span className="text-[11px] font-black uppercase tracking-widest text-gray dark:text-gray-lt">{label}</span>
                        <span className="text-sm font-black text-ink dark:text-white">{roleDistribution[r] || 0}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-6 flex gap-3">
                    <Link href="/dashboard/roles" className="flex-1 bg-red text-white py-3 rounded-2xl text-[11px] font-black uppercase tracking-widest text-center hover:bg-red-dark transition-all shadow-lg shadow-red/20">
                      <Shield size={14} className="inline-block mr-2" />
                      Role Assignment
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {role === "EDITOR_IN_CHIEF" && (
        <div className="bg-white dark:bg-[#1C1C1C] rounded-2xl border border-gray-lt/10 dark:border-white/5 shadow-sm p-6">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-ink dark:text-white uppercase tracking-widest">Editorial Pipeline</h3>
            <Link href="/dashboard/analytics" className="text-red text-xs font-bold hover:underline">View Metrics</Link>
          </div>
          <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-paper-warm/30 dark:bg-black/30 rounded-2xl p-5 border border-gray-lt/10 dark:border-white/5">
              <p className="text-[10px] font-black uppercase tracking-widest text-gray-lt">Draft</p>
              <p className="mt-2 font-playfair text-2xl font-black text-ink dark:text-white">{myDrafts}</p>
            </div>
            <div className="bg-paper-warm/30 dark:bg-black/30 rounded-2xl p-5 border border-gray-lt/10 dark:border-white/5">
              <p className="text-[10px] font-black uppercase tracking-widest text-gray-lt">Review</p>
              <p className="mt-2 font-playfair text-2xl font-black text-ink dark:text-white">{reviewCount}</p>
            </div>
            <div className="bg-paper-warm/30 dark:bg-black/30 rounded-2xl p-5 border border-gray-lt/10 dark:border-white/5">
              <p className="text-[10px] font-black uppercase tracking-widest text-gray-lt">Approved</p>
              <p className="mt-2 font-playfair text-2xl font-black text-ink dark:text-white">{publishedTodayCount || 0}</p>
            </div>
            <div className="bg-paper-warm/30 dark:bg-black/30 rounded-2xl p-5 border border-gray-lt/10 dark:border-white/5">
              <p className="text-[10px] font-black uppercase tracking-widest text-gray-lt">Published</p>
              <p className="mt-2 font-playfair text-2xl font-black text-ink dark:text-white">{totalArticlesCount || 0}</p>
            </div>
          </div>
        </div>
      )}

      {role === "SUPER_ADMIN" && (
        <div className="bg-white dark:bg-[#1C1C1C] rounded-2xl border border-gray-lt/10 dark:border-white/5 shadow-sm p-6">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-ink dark:text-white uppercase tracking-widest">Audit Log</h3>
            <span className="text-[11px] font-black text-gray dark:text-gray-lt">Preview</span>
          </div>
          <div className="mt-6 space-y-3">
            {portalRecent.slice(0, 5).map((a) => (
              <div key={a.id} className="flex items-center justify-between bg-paper-warm/30 dark:bg-black/30 border border-gray-lt/10 dark:border-white/5 rounded-2xl p-4">
                <div className="min-w-0">
                  <p className="text-[11px] font-black uppercase tracking-widest text-gray-lt">ARTICLE</p>
                  <p className="text-sm font-black text-ink dark:text-white truncate">{a.title}</p>
                </div>
                <span className="text-[10px] font-black uppercase tracking-widest text-gray dark:text-gray-lt">
                  {format(new Date(a.createdAt), "MMM d")}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
