"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import clsx from "clsx";
import { formatDistanceToNow } from "date-fns";
import { Crown, Eye, Pencil, RotateCcw, Zap, Check } from "lucide-react";

import CategoryBadge from "@/components/ui/CategoryBadge";
import Button from "@/components/ui/Button";
import { useAuth } from "@/components/auth/AuthProvider";
import { normalizeRole } from "@/lib/role";
import { useToast } from "@/components/ui/Toast";
import {
  finalApprove,
  getPendingFinalApproval,
  overrideAndPublish,
  sendBackToReview,
} from "@/utils/supabase/queries";

const ALLOWED_ROLES = ["EDITOR_IN_CHIEF", "SUPER_ADMIN"];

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

export default function FinalApprovalPage() {
  const { user, loading } = useAuth();
  const role = normalizeRole(user?.role);
  const { showToast } = useToast();

  const [items, setItems] = useState<any[]>([]);
  const [fetching, setFetching] = useState(true);

  const [overrideOpen, setOverrideOpen] = useState(false);
  const [overrideReason, setOverrideReason] = useState("");
  const [active, setActive] = useState<any | null>(null);

  const fetchQueue = useCallback(async () => {
    setFetching(true);
    try {
      const data = await getPendingFinalApproval();
      setItems(data);
    } catch (e: any) {
      showToast(e.message || "Failed to load final approvals", "error");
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

  const openOverride = (a: any) => {
    setActive(a);
    setOverrideReason("");
    setOverrideOpen(true);
  };

  const doOverride = async () => {
    if (!active || !user?.supabaseUser?.id) return;
    if (overrideReason.trim().length < 20) {
      showToast("Reason must be at least 20 characters", "error");
      return;
    }
    try {
      await overrideAndPublish(active.id, user.supabaseUser.id, overrideReason.trim());
      showToast("Published with override", "success");
      setOverrideOpen(false);
      await fetchQueue();
    } catch (e: any) {
      showToast(e.message || "Failed to override publish", "error");
    }
  };

  const doFinalApprove = async (a: any) => {
    if (!user?.supabaseUser?.id) return;
    try {
      await finalApprove(a.id, user.supabaseUser.id);
      showToast("Final approved and published", "success");
      await fetchQueue();
    } catch (e: any) {
      showToast(e.message || "Failed to publish", "error");
    }
  };

  const doSendBack = async (a: any) => {
    if (!user?.supabaseUser?.id) return;
    try {
      await sendBackToReview(a.id, user.supabaseUser.id, "Sent back by EIC");
      showToast("Sent back to review queue", "success");
      await fetchQueue();
    } catch (e: any) {
      showToast(e.message || "Failed to send back", "error");
    }
  };

  if (loading) return null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-6">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <Crown size={22} className="text-gold" />
            <h1 className="font-playfair text-3xl font-black text-ink dark:text-white italic">Final Approval</h1>
            <span className={clsx(
              "text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full border",
              items.length > 0 ? "bg-red/10 text-red border-red/20" : "bg-paper-warm/40 dark:bg-white/5 text-gray dark:text-gray-lt border-gray-lt/10 dark:border-white/10"
            )}>
              {items.length}
            </span>
          </div>
          <p className="text-sm text-gray dark:text-gray-lt">Editor-approved articles awaiting final sign-off.</p>
        </div>
        <Link href="/dashboard/review" className="hidden md:inline-flex items-center gap-2 text-[11px] font-black uppercase tracking-widest text-red hover:underline">
          Back to Review →
        </Link>
      </div>

      {fetching ? (
        <div className="bg-white dark:bg-[#1C1C1C] border border-gray-lt/10 dark:border-white/10 rounded-2xl p-10 text-gray dark:text-gray-lt">
          Loading…
        </div>
      ) : items.length > 0 ? (
        <div className="flex flex-col gap-4">
          {items.map((a) => {
            const approvedAt = a.reviewed_at ? formatDistanceToNow(new Date(a.reviewed_at)) : "";
            return (
              <div key={a.id} className="bg-white dark:bg-[#1C1C1C] border border-gray-lt/10 dark:border-white/10 rounded-2xl p-6 shadow-sm">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <CategoryBadge category={a.categories?.name || "News"} />
                    <span className="text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded-md bg-blue-100 text-blue-700">
                      Editor Approved
                    </span>
                    <span className="text-[11px] font-bold text-gray-lt">
                      Approved {approvedAt} ago
                    </span>
                  </div>
                </div>

                <h3 className="mt-4 font-playfair text-xl font-black text-ink dark:text-white">
                  {a.title}
                </h3>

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
                    onClick={() => doSendBack(a)}
                  >
                    <RotateCcw size={16} className="mr-2" /> Send Back to Editor
                  </Button>
                  <Button
                    variant="outline"
                    className="h-10 px-4 rounded-xl text-[11px] font-black uppercase tracking-widest border-amber-400 text-amber-800 hover:bg-amber-50"
                    onClick={() => openOverride(a)}
                  >
                    <Zap size={16} className="mr-2" /> Override & Publish
                  </Button>
                  <Button
                    variant="primary"
                    className="h-10 px-4 rounded-xl text-[11px] font-black uppercase tracking-widest !bg-red hover:!bg-red-dark"
                    onClick={() => doFinalApprove(a)}
                  >
                    <Check size={16} className="mr-2" /> Final Approve & Publish
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white dark:bg-[#1C1C1C] border-2 border-dashed border-gray-lt/20 dark:border-white/10 rounded-2xl p-16 text-center text-gray dark:text-gray-lt">
          No articles awaiting final approval.
        </div>
      )}

      <ModalShell open={overrideOpen} onClose={() => setOverrideOpen(false)}>
        <div className="space-y-6">
          <div className="space-y-2">
            <p className="text-[10px] font-black uppercase tracking-widest text-amber-700">Override & Publish</p>
            <h3 className="font-playfair text-2xl font-black text-ink dark:text-white">{active?.title}</h3>
            <div className="bg-amber-50 border border-amber-200 text-amber-900 rounded-2xl p-4 text-sm leading-relaxed">
              <p className="font-black">⚠️ You are bypassing the normal review process.</p>
              <p>This will publish immediately without Editor review. Are you sure?</p>
            </div>
          </div>

          <textarea
            value={overrideReason}
            onChange={(e) => setOverrideReason(e.target.value)}
            placeholder="Reason required (min 20 chars)…"
            className="w-full bg-paper-warm/30 dark:bg-black/30 border border-gray-lt/10 dark:border-white/10 rounded-2xl px-5 py-4 text-sm outline-none focus:border-amber-600 transition-all text-ink dark:text-white min-h-[140px]"
          />

          <div className="flex justify-end gap-3">
            <Button variant="ghost" className="h-11 px-6 rounded-xl" onClick={() => setOverrideOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              className="h-11 px-6 rounded-xl !bg-amber-600 hover:!bg-amber-700 text-[11px] font-black uppercase tracking-widest"
              onClick={doOverride}
            >
              Publish Now
            </Button>
          </div>
        </div>
      </ModalShell>
    </div>
  );
}
