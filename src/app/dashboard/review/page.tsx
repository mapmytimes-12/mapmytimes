"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import clsx from "clsx";
import { formatDistanceToNow } from "date-fns";
import { Check, Eye, Pencil, RotateCcw, X, Crown } from "lucide-react";

import CategoryBadge from "@/components/ui/CategoryBadge";
import Button from "@/components/ui/Button";
import { useAuth } from "@/components/auth/AuthProvider";
import { normalizeRole } from "@/lib/role";
import { useToast } from "@/components/ui/Toast";
import {
  approveArticle,
  getReviewQueue,
  rejectArticle,
  requestRevision,
} from "@/utils/supabase/queries";

type TabKey = "all" | "politics" | "business" | "sports" | "hindi" | "breaking";

const TABS: { key: TabKey; label: string }[] = [
  { key: "all", label: "All" },
  { key: "politics", label: "Politics" },
  { key: "business", label: "Business" },
  { key: "sports", label: "Sports" },
  { key: "hindi", label: "Hindi" },
  { key: "breaking", label: "Breaking" },
];

const ALLOWED_ROLES = ["EDITOR", "EDITOR_IN_CHIEF", "ADMIN", "SUPER_ADMIN"];

function ModalShell({ open, onClose, children }: { open: boolean; onClose: () => void; children: React.ReactNode }) {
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

export default function ReviewQueuePage() {
  const { user, loading } = useAuth();
  const role = normalizeRole(user?.role);
  const { showToast } = useToast();

  const [tab, setTab] = useState<TabKey>("all");
  const [items, setItems] = useState<any[]>([]);
  const [fetching, setFetching] = useState(true);

  const [approveOpen, setApproveOpen] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [revisionOpen, setRevisionOpen] = useState(false);
  const [active, setActive] = useState<any | null>(null);

  const [approveNote, setApproveNote] = useState("");
  const [publishMode, setPublishMode] = useState<"now" | "schedule">("now");
  const [scheduleAt, setScheduleAt] = useState("");

  const [rejectReason, setRejectReason] = useState("");
  const [revisionNotes, setRevisionNotes] = useState("");
  const [revSections, setRevSections] = useState({
    headline: false,
    introduction: false,
    body: false,
    sources: false,
    images: false,
  });
  const [revPriority, setRevPriority] = useState<"low" | "medium" | "high">("medium");

  const fetchQueue = useCallback(async () => {
    setFetching(true);
    try {
      const data = await getReviewQueue();
      setItems(data);
    } catch (e: any) {
      showToast(e.message || "Failed to load review queue", "error");
    } finally {
      setFetching(false);
    }
  }, [showToast]);

  useEffect(() => {
    if (!loading && (!user || !ALLOWED_ROLES.includes(role))) {
      window.location.href = "/dashboard";
      return;
    }
    if (!loading && user && ALLOWED_ROLES.includes(role)) fetchQueue();
  }, [fetchQueue, loading, role, user]);

  const filtered = items.filter((a) => {
    if (tab === "all") return true;
    if (tab === "breaking") return !!a.is_breaking;
    if (tab === "hindi") return a.lang === "hi";
    return a.categories?.slug === tab;
  });

  const count = filtered.length;

  const openApprove = (a: any) => {
    setActive(a);
    setApproveNote("");
    setPublishMode("now");
    setScheduleAt("");
    setApproveOpen(true);
  };

  const openReject = (a: any) => {
    setActive(a);
    setRejectReason("");
    setRejectOpen(true);
  };

  const openRevision = (a: any) => {
    setActive(a);
    setRevisionNotes("");
    setRevSections({ headline: false, introduction: false, body: false, sources: false, images: false });
    setRevPriority("medium");
    setRevisionOpen(true);
  };

  const doApprove = async () => {
    if (!active || !user?.supabaseUser?.id) return;
    try {
      if (publishMode === "schedule") {
        await approveArticle(active.id, user.supabaseUser.id, approveNote, { scheduledAt: scheduleAt ? new Date(scheduleAt).toISOString() : null });
      } else {
        await approveArticle(active.id, user.supabaseUser.id, approveNote, { publishNow: true });
      }
      showToast("Article approved", "success");
      setApproveOpen(false);
      await fetchQueue();
    } catch (e: any) {
      showToast(e.message || "Failed to approve", "error");
    }
  };

  const doReject = async () => {
    if (!active || !user?.supabaseUser?.id) return;
    if (rejectReason.trim().length < 20) {
      showToast("Reason must be at least 20 characters", "error");
      return;
    }
    try {
      await rejectArticle(active.id, user.supabaseUser.id, rejectReason.trim());
      showToast("Article rejected", "success");
      setRejectOpen(false);
      await fetchQueue();
    } catch (e: any) {
      showToast(e.message || "Failed to reject", "error");
    }
  };

  const doRevision = async () => {
    if (!active || !user?.supabaseUser?.id) return;
    if (revisionNotes.trim().length < 10) {
      showToast("Please add detailed feedback", "error");
      return;
    }
    try {
      const payload = {
        notes: revisionNotes.trim(),
        sections: revSections,
        priority: revPriority,
      };
      await requestRevision(active.id, user.supabaseUser.id, `MMT_REVISION_JSON:${JSON.stringify(payload)}`);
      showToast("Sent for revision", "success");
      setRevisionOpen(false);
      await fetchQueue();
    } catch (e: any) {
      showToast(e.message || "Failed to request revision", "error");
    }
  };

  const autofill = (text: string) => setRejectReason((prev) => (prev ? prev : text));

  if (loading) return null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-6">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <h1 className="font-playfair text-3xl font-black text-ink dark:text-white italic">Review Queue</h1>
            <span className={clsx(
              "text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full border",
              count > 0 ? "bg-red/10 text-red border-red/20" : "bg-paper-warm/40 dark:bg-white/5 text-gray dark:text-gray-lt border-gray-lt/10 dark:border-white/10"
            )}>
              {count}
            </span>
          </div>
          <p className="text-sm text-gray dark:text-gray-lt">Articles waiting for editorial review.</p>
        </div>
        <Link href="/dashboard/approval" className="hidden md:inline-flex items-center gap-2 text-[11px] font-black uppercase tracking-widest text-red hover:underline">
          <Crown size={14} /> Final Approval →
        </Link>
      </div>

      <div className="flex gap-2 overflow-x-auto no-scrollbar">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={clsx(
              "px-5 py-2.5 rounded-full border text-[11px] font-black uppercase tracking-widest transition-all whitespace-nowrap",
              tab === t.key
                ? "bg-ink dark:bg-white text-white dark:text-ink border-ink dark:border-white"
                : "bg-white dark:bg-[#1C1C1C] text-gray dark:text-gray-lt border-gray-lt/20 dark:border-white/10 hover:border-ink dark:hover:border-white"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {fetching ? (
        <div className="bg-white dark:bg-[#1C1C1C] border border-gray-lt/10 dark:border-white/10 rounded-2xl p-10 text-gray dark:text-gray-lt">
          Loading…
        </div>
      ) : filtered.length > 0 ? (
        <div className="flex flex-col gap-4">
          {filtered.map((a) => {
            const submittedAt = a.created_at ? formatDistanceToNow(new Date(a.created_at)) : "";
            const wc = a.content ? String(a.content).split(/\s+/).filter(Boolean).length : 0;
            const rt = a.read_time || Math.ceil(wc / 200);
            return (
              <div key={a.id} className="bg-white dark:bg-[#1C1C1C] border border-gray-lt/10 dark:border-white/10 rounded-2xl p-6 shadow-sm">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <CategoryBadge category={a.categories?.name || "News"} />
                    <span className="text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded-md bg-yellow-100 text-yellow-700">
                      Pending Review
                    </span>
                    <span className="text-[11px] font-bold text-gray-lt">
                      Submitted {submittedAt} ago
                    </span>
                  </div>
                </div>

                <h3 className="mt-4 font-playfair text-xl font-black text-ink dark:text-white">
                  {a.title}
                </h3>

                <div className="mt-3 flex flex-wrap items-center gap-3 text-[11px] font-bold text-gray dark:text-gray-lt">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-paper-warm dark:bg-black/30 border border-gray-lt/10 dark:border-white/10 flex items-center justify-center text-red font-black text-[11px]">
                      {a.authors?.name?.charAt(0) || "A"}
                    </div>
                    <span className="font-black text-ink dark:text-white">{a.authors?.name}</span>
                    <span className="text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded-full bg-paper-warm/50 dark:bg-white/5 border border-gray-lt/10 dark:border-white/10">
                      {a.authors?.role || "Reporter"}
                    </span>
                  </div>
                  <span className="text-gray-lt/40">•</span>
                  <span>{wc} words</span>
                  <span className="text-gray-lt/40">•</span>
                  <span>{rt} min read</span>
                </div>

                {a.excerpt && (
                  <p className="mt-4 text-[13px] text-gray dark:text-gray-lt leading-relaxed line-clamp-2">
                    {a.excerpt}
                  </p>
                )}

                <div className="mt-5 flex flex-wrap gap-2">
                  <Link href={`/article/${a.slug}`} target="_blank">
                    <Button variant="ghost" className="h-10 px-4 rounded-xl text-[11px] font-black uppercase tracking-widest">
                      <Eye size={16} className="mr-2" /> Preview
                    </Button>
                  </Link>
                  <Link href={`/dashboard/articles/${a.id}/edit`}>
                    <Button variant="outline" className="h-10 px-4 rounded-xl text-[11px] font-black uppercase tracking-widest">
                      <Pencil size={16} className="mr-2" /> Edit
                    </Button>
                  </Link>
                  <Button
                    variant="outline"
                    className="h-10 px-4 rounded-xl text-[11px] font-black uppercase tracking-widest border-amber-300 text-amber-700 hover:bg-amber-50"
                    onClick={() => openRevision(a)}
                  >
                    <RotateCcw size={16} className="mr-2" /> Request Revision
                  </Button>
                  <Button
                    variant="outline"
                    className="h-10 px-4 rounded-xl text-[11px] font-black uppercase tracking-widest border-red/30 text-red hover:bg-red/5"
                    onClick={() => openReject(a)}
                  >
                    <X size={16} className="mr-2" /> Reject
                  </Button>
                  <Button
                    variant="primary"
                    className="h-10 px-4 rounded-xl text-[11px] font-black uppercase tracking-widest !bg-green-600 hover:!bg-green-700"
                    onClick={() => openApprove(a)}
                  >
                    <Check size={16} className="mr-2" /> Approve
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white dark:bg-[#1C1C1C] border-2 border-dashed border-gray-lt/20 dark:border-white/10 rounded-2xl p-16 text-center text-gray dark:text-gray-lt">
          No articles in this filter.
        </div>
      )}

      <ModalShell open={approveOpen} onClose={() => setApproveOpen(false)}>
        <div className="space-y-6">
          <div className="space-y-2">
            <p className="text-[10px] font-black uppercase tracking-widest text-green-700">Approve</p>
            <h3 className="font-playfair text-2xl font-black text-ink dark:text-white">
              {active?.title}
            </h3>
            <p className="text-sm text-gray dark:text-gray-lt">Are you sure you want to approve this article?</p>
          </div>

          <textarea
            value={approveNote}
            onChange={(e) => setApproveNote(e.target.value)}
            placeholder="Optional note to author…"
            className="w-full bg-paper-warm/30 dark:bg-black/30 border border-gray-lt/10 dark:border-white/10 rounded-2xl px-5 py-4 text-sm outline-none focus:border-green-600 transition-all text-ink dark:text-white min-h-[110px]"
          />

          <div className="space-y-2">
            <p className="text-[10px] font-black uppercase tracking-widest text-gray dark:text-gray-lt">Publishing</p>
            <div className="flex gap-2">
              <button
                onClick={() => setPublishMode("now")}
                className={clsx(
                  "px-4 py-2 rounded-xl text-[11px] font-black uppercase tracking-widest border",
                  publishMode === "now"
                    ? "bg-ink dark:bg-white text-white dark:text-ink border-ink dark:border-white"
                    : "bg-white dark:bg-[#1C1C1C] text-gray dark:text-gray-lt border-gray-lt/20 dark:border-white/10"
                )}
              >
                Publish Now
              </button>
              <button
                onClick={() => setPublishMode("schedule")}
                className={clsx(
                  "px-4 py-2 rounded-xl text-[11px] font-black uppercase tracking-widest border",
                  publishMode === "schedule"
                    ? "bg-ink dark:bg-white text-white dark:text-ink border-ink dark:border-white"
                    : "bg-white dark:bg-[#1C1C1C] text-gray dark:text-gray-lt border-gray-lt/20 dark:border-white/10"
                )}
              >
                Schedule
              </button>
            </div>
            {publishMode === "schedule" && (
              <input
                type="datetime-local"
                value={scheduleAt}
                onChange={(e) => setScheduleAt(e.target.value)}
                className="mt-2 w-full bg-paper-warm/30 dark:bg-black/30 border border-gray-lt/10 dark:border-white/10 rounded-2xl px-5 py-3 text-sm outline-none focus:border-ink dark:focus:border-white transition-all text-ink dark:text-white"
              />
            )}
          </div>

          <div className="flex justify-end gap-3">
            <Button variant="ghost" className="h-11 px-6 rounded-xl" onClick={() => setApproveOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              className="h-11 px-6 rounded-xl !bg-green-600 hover:!bg-green-700 text-[11px] font-black uppercase tracking-widest"
              onClick={doApprove}
            >
              Approve & Publish
            </Button>
          </div>
        </div>
      </ModalShell>

      <ModalShell open={rejectOpen} onClose={() => setRejectOpen(false)}>
        <div className="space-y-6">
          <div className="space-y-2">
            <p className="text-[10px] font-black uppercase tracking-widest text-red">Reject</p>
            <h3 className="font-playfair text-2xl font-black text-ink dark:text-white">
              {active?.title}
            </h3>
            <p className="text-sm text-gray dark:text-gray-lt">Reason is required (min 20 characters).</p>
          </div>

          <div className="flex flex-wrap gap-2">
            {["Factual errors", "Needs more sources", "Poor writing", "Inappropriate content", "Duplicate story"].map((r) => (
              <button
                key={r}
                onClick={() => autofill(r)}
                className="px-4 py-2 rounded-full border border-gray-lt/20 dark:border-white/10 bg-white dark:bg-[#1C1C1C] text-[11px] font-black uppercase tracking-widest text-gray dark:text-gray-lt hover:border-red/30 transition-colors"
              >
                {r}
              </button>
            ))}
          </div>

          <textarea
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            placeholder="Write the rejection reason…"
            className="w-full bg-paper-warm/30 dark:bg-black/30 border border-gray-lt/10 dark:border-white/10 rounded-2xl px-5 py-4 text-sm outline-none focus:border-red transition-all text-ink dark:text-white min-h-[140px]"
          />

          <div className="flex justify-end gap-3">
            <Button variant="ghost" className="h-11 px-6 rounded-xl" onClick={() => setRejectOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              className="h-11 px-6 rounded-xl !bg-red hover:!bg-red-dark text-[11px] font-black uppercase tracking-widest"
              onClick={doReject}
            >
              Reject Article
            </Button>
          </div>
        </div>
      </ModalShell>

      <ModalShell open={revisionOpen} onClose={() => setRevisionOpen(false)}>
        <div className="space-y-6">
          <div className="space-y-2">
            <p className="text-[10px] font-black uppercase tracking-widest text-amber-700">Revision</p>
            <h3 className="font-playfair text-2xl font-black text-ink dark:text-white">
              {active?.title}
            </h3>
          </div>

          <textarea
            value={revisionNotes}
            onChange={(e) => setRevisionNotes(e.target.value)}
            placeholder="Detailed feedback for the author…"
            className="w-full bg-paper-warm/30 dark:bg-black/30 border border-gray-lt/10 dark:border-white/10 rounded-2xl px-5 py-4 text-sm outline-none focus:border-amber-600 transition-all text-ink dark:text-white min-h-[140px]"
          />

          <div className="grid grid-cols-2 gap-3">
            {[
              ["headline", "Headline"],
              ["introduction", "Introduction"],
              ["body", "Body"],
              ["sources", "Sources"],
              ["images", "Images"],
            ].map(([k, label]) => (
              <label key={k} className="flex items-center gap-3 bg-white dark:bg-[#1C1C1C] border border-gray-lt/10 dark:border-white/10 rounded-2xl px-4 py-3">
                <input
                  type="checkbox"
                  checked={(revSections as any)[k]}
                  onChange={(e) => setRevSections((p) => ({ ...p, [k]: e.target.checked }))}
                />
                <span className="text-sm font-bold text-ink dark:text-white">{label}</span>
              </label>
            ))}
          </div>

          <div className="space-y-2">
            <p className="text-[10px] font-black uppercase tracking-widest text-gray dark:text-gray-lt">Priority</p>
            <div className="flex gap-2">
              {(["low", "medium", "high"] as const).map((p) => (
                <button
                  key={p}
                  onClick={() => setRevPriority(p)}
                  className={clsx(
                    "px-4 py-2 rounded-xl text-[11px] font-black uppercase tracking-widest border",
                    revPriority === p
                      ? "bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/20"
                      : "bg-white dark:bg-[#1C1C1C] text-gray dark:text-gray-lt border-gray-lt/20 dark:border-white/10"
                  )}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <Button variant="ghost" className="h-11 px-6 rounded-xl" onClick={() => setRevisionOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              className="h-11 px-6 rounded-xl !bg-amber-600 hover:!bg-amber-700 text-[11px] font-black uppercase tracking-widest"
              onClick={doRevision}
            >
              Send for Revision
            </Button>
          </div>
        </div>
      </ModalShell>
    </div>
  );
}
