"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import clsx from "clsx";
import { CheckCircle2, FileText, XCircle } from "lucide-react";
import Button from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { getReviewQueue, approveAndPublish, approveOnly, rejectArticle, requestRevision } from "@/lib/api/adminContentApi";
import type { Article, PageResponse } from "@/types";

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
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [queue, setQueue] = useState<Article[]>([]);
  const [active, setActive] = useState<Article | null>(null);

  const [approveOpen, setApproveOpen] = useState(false);
  const [approvePublish, setApprovePublish] = useState(true);

  const [revisionOpen, setRevisionOpen] = useState(false);
  const [revisionNote, setRevisionNote] = useState("");
  const [revisionFile, setRevisionFile] = useState<File | null>(null);

  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectNote, setRejectNote] = useState("");
  const [rejectFile, setRejectFile] = useState<File | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const res = (await getReviewQueue(0, 20)) as PageResponse<Article> | any;
      setQueue((res?.content || res?.articles || []) as Article[]);
    } catch (e: any) {
      showToast(e?.response?.data?.message || e.message || "Failed to load review queue", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const openApprove = (a: Article) => {
    setActive(a);
    setApprovePublish(true);
    setApproveOpen(true);
  };

  const openRevision = (a: Article) => {
    setActive(a);
    setRevisionNote("");
    setRevisionFile(null);
    setRevisionOpen(true);
  };

  const openReject = (a: Article) => {
    setActive(a);
    setRejectNote("");
    setRejectFile(null);
    setRejectOpen(true);
  };

  const doApprove = async () => {
    if (!active) return;
    try {
      if (approvePublish) await approveAndPublish(active.id);
      else await approveOnly(active.id);
      showToast(approvePublish ? "Approved & published" : "Approved", "success");
      setApproveOpen(false);
      setActive(null);
      await refresh();
    } catch (e: any) {
      showToast(e?.response?.data?.message || e.message || "Approve failed", "error");
    }
  };

  const doRevision = async () => {
    if (!active) return;
    try {
      await requestRevision(active.id, revisionNote.trim(), revisionFile || undefined);
      showToast("Revision requested", "success");
      setRevisionOpen(false);
      setActive(null);
      await refresh();
    } catch (e: any) {
      showToast(e?.response?.data?.message || e.message || "Failed to request revision", "error");
    }
  };

  const doReject = async () => {
    if (!active) return;
    try {
      await rejectArticle(active.id, rejectNote.trim(), rejectFile || undefined);
      showToast("Rejected", "success");
      setRejectOpen(false);
      setActive(null);
      await refresh();
    } catch (e: any) {
      showToast(e?.response?.data?.message || e.message || "Reject failed", "error");
    }
  };

  const pending = useMemo(() => queue, [queue]);

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-playfair text-2xl font-black text-ink dark:text-white">Review Queue</h1>
          <p className="text-sm text-gray dark:text-gray-lt">Articles waiting for editorial decision.</p>
        </div>
        <Button onClick={refresh} className="h-10 px-4 rounded-lg text-[11px] font-black uppercase tracking-widest">
          Refresh
        </Button>
      </div>

      <div className="bg-white dark:bg-[#1C1C1C] rounded-2xl border border-gray-lt/10 dark:border-white/10 overflow-hidden">
        {loading ? (
          <div className="p-8 text-sm text-gray dark:text-gray-lt">Loading…</div>
        ) : pending.length === 0 ? (
          <div className="p-10 text-center text-sm text-gray dark:text-gray-lt">No articles in review queue.</div>
        ) : (
          <div className="divide-y divide-gray-100 dark:divide-white/5">
            {pending.map((a) => (
              <div key={a.id} className="p-6 flex flex-col lg:flex-row gap-4 lg:items-center lg:justify-between">
                <div className="min-w-0 space-y-2">
                  <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray dark:text-gray-lt">
                    <FileText size={14} className="text-red" />
                    <span>{a.category?.name || "—"}</span>
                    <span className="w-1 h-1 bg-gray-lt rounded-full" />
                    <span>{a.author?.name || "—"}</span>
                  </div>
                  <p className="font-playfair text-xl font-black text-ink dark:text-white line-clamp-2">{a.title}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => openApprove(a)}
                    className="h-10 px-4 rounded-xl bg-green-600 text-white text-[11px] font-black uppercase tracking-widest hover:bg-green-700 transition-colors inline-flex items-center gap-2"
                  >
                    <CheckCircle2 size={16} /> Approve
                  </button>
                  <button
                    onClick={() => openRevision(a)}
                    className="h-10 px-4 rounded-xl bg-amber-500 text-white text-[11px] font-black uppercase tracking-widest hover:bg-amber-600 transition-colors"
                  >
                    Revision
                  </button>
                  <button
                    onClick={() => openReject(a)}
                    className="h-10 px-4 rounded-xl bg-red text-white text-[11px] font-black uppercase tracking-widest hover:bg-red-dark transition-colors inline-flex items-center gap-2"
                  >
                    <XCircle size={16} /> Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <ModalShell open={approveOpen} onClose={() => setApproveOpen(false)}>
        <div className="space-y-5">
          <h2 className="font-playfair text-2xl font-black text-ink dark:text-white">Approve Article</h2>
          <p className="text-sm text-gray dark:text-gray-lt">Choose whether to publish immediately.</p>
          <div className="flex gap-2 bg-paper-warm/60 dark:bg-white/5 p-1 rounded-xl">
            <button
              onClick={() => setApprovePublish(true)}
              className={clsx(
                "flex-1 h-10 rounded-lg text-[11px] font-black uppercase tracking-widest",
                approvePublish ? "bg-white dark:bg-[#1C1C1C] text-ink dark:text-white" : "text-gray dark:text-white/60"
              )}
            >
              Publish Now
            </button>
            <button
              onClick={() => setApprovePublish(false)}
              className={clsx(
                "flex-1 h-10 rounded-lg text-[11px] font-black uppercase tracking-widest",
                !approvePublish ? "bg-white dark:bg-[#1C1C1C] text-ink dark:text-white" : "text-gray dark:text-white/60"
              )}
            >
              Approve Only
            </button>
          </div>
          <div className="flex justify-end gap-3">
            <Button onClick={() => setApproveOpen(false)} className="h-10 px-4 rounded-xl">
              Cancel
            </Button>
            <Button onClick={doApprove} className="h-10 px-5 rounded-xl !bg-red text-white">
              Confirm
            </Button>
          </div>
        </div>
      </ModalShell>

      <ModalShell open={revisionOpen} onClose={() => setRevisionOpen(false)}>
        <div className="space-y-5">
          <h2 className="font-playfair text-2xl font-black text-ink dark:text-white">Request Revision</h2>
          <textarea
            value={revisionNote}
            onChange={(e) => setRevisionNote(e.target.value)}
            placeholder="Add revision notes…"
            className="w-full h-32 rounded-2xl bg-paper dark:bg-[#141414] border border-gray-lt/20 dark:border-white/10 p-4 text-sm outline-none focus:border-red dark:text-white"
          />
          <input type="file" onChange={(e) => setRevisionFile(e.target.files?.[0] || null)} />
          <div className="flex justify-end gap-3">
            <Button onClick={() => setRevisionOpen(false)} className="h-10 px-4 rounded-xl">
              Cancel
            </Button>
            <Button onClick={doRevision} className="h-10 px-5 rounded-xl !bg-amber-500 text-white">
              Send
            </Button>
          </div>
        </div>
      </ModalShell>

      <ModalShell open={rejectOpen} onClose={() => setRejectOpen(false)}>
        <div className="space-y-5">
          <h2 className="font-playfair text-2xl font-black text-ink dark:text-white">Reject Article</h2>
          <textarea
            value={rejectNote}
            onChange={(e) => setRejectNote(e.target.value)}
            placeholder="Add rejection reason…"
            className="w-full h-32 rounded-2xl bg-paper dark:bg-[#141414] border border-gray-lt/20 dark:border-white/10 p-4 text-sm outline-none focus:border-red dark:text-white"
          />
          <input type="file" onChange={(e) => setRejectFile(e.target.files?.[0] || null)} />
          <div className="flex justify-end gap-3">
            <Button onClick={() => setRejectOpen(false)} className="h-10 px-4 rounded-xl">
              Cancel
            </Button>
            <Button onClick={doReject} className="h-10 px-5 rounded-xl !bg-red text-white">
              Reject
            </Button>
          </div>
        </div>
      </ModalShell>
    </div>
  );
}

