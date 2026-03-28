"use client";

import { useCallback, useEffect, useState } from "react";
import clsx from "clsx";
import { MessageSquare } from "lucide-react";
import { useToast } from "@/components/ui/Toast";
import Button from "@/components/ui/Button";
import { approveComment, adminDeleteComment, getAllComments, markCommentSpam } from "@/lib/api/adminContentApi";

type CommentRow = {
  id: string;
  articleId?: string;
  content: string;
  userName?: string;
  status?: string;
  createdAt?: string;
};

export default function DashboardCommentsPage() {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [comments, setComments] = useState<CommentRow[]>([]);
  const [status, setStatus] = useState<string>("ALL");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAllComments(0, 30, status === "ALL" ? undefined : status);
      const list = (res?.content || res?.comments || res || []) as CommentRow[];
      setComments(list);
    } catch (e: any) {
      showToast(e?.response?.data?.message || e.message || "Failed to load comments", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast, status]);

  useEffect(() => {
    load();
  }, [load]);

  const doApprove = async (id: string) => {
    try {
      await approveComment(id);
      showToast("Approved", "success");
      await load();
    } catch (e: any) {
      showToast(e?.response?.data?.message || e.message || "Approve failed", "error");
    }
  };

  const doSpam = async (id: string) => {
    try {
      await markCommentSpam(id);
      showToast("Marked as spam", "success");
      await load();
    } catch (e: any) {
      showToast(e?.response?.data?.message || e.message || "Action failed", "error");
    }
  };

  const doDelete = async (id: string) => {
    try {
      await adminDeleteComment(id);
      showToast("Deleted", "success");
      await load();
    } catch (e: any) {
      showToast(e?.response?.data?.message || e.message || "Delete failed", "error");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <MessageSquare className="text-red" size={20} />
          <h1 className="font-playfair text-2xl font-black text-ink dark:text-white">Comments</h1>
        </div>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="h-10 rounded-xl border border-gray-lt/20 dark:border-white/10 bg-white dark:bg-[#141414] px-3 text-[13px] text-ink dark:text-white outline-none focus:border-red"
        >
          <option value="ALL">All</option>
          <option value="PENDING">Pending</option>
          <option value="APPROVED">Approved</option>
          <option value="SPAM">Spam</option>
        </select>
      </div>

      <div className="bg-white dark:bg-[#1C1C1C] border border-gray-lt/10 dark:border-white/10 rounded-2xl overflow-hidden">
        {loading ? (
          <div className="p-8 text-sm text-gray dark:text-gray-lt">Loading…</div>
        ) : comments.length === 0 ? (
          <div className="p-10 text-center text-sm text-gray dark:text-gray-lt">No comments.</div>
        ) : (
          <div className="divide-y divide-gray-100 dark:divide-white/5">
            {comments.map((c) => (
              <div key={c.id} className="p-6 space-y-3">
                <div className="flex items-center justify-between gap-4">
                  <p className="text-[11px] font-black uppercase tracking-widest text-gray dark:text-gray-lt">
                    {c.userName || "User"} • {c.status || "—"}
                  </p>
                  <div className="flex items-center gap-2">
                    <Button onClick={() => doApprove(c.id)} className="h-9 px-3 rounded-xl text-[11px] font-black uppercase tracking-widest !bg-green-600 text-white">
                      Approve
                    </Button>
                    <Button onClick={() => doSpam(c.id)} className="h-9 px-3 rounded-xl text-[11px] font-black uppercase tracking-widest !bg-amber-500 text-white">
                      Spam
                    </Button>
                    <Button onClick={() => doDelete(c.id)} className="h-9 px-3 rounded-xl text-[11px] font-black uppercase tracking-widest !bg-red text-white">
                      Delete
                    </Button>
                  </div>
                </div>
                <p className={clsx("text-sm text-ink dark:text-white/90", c.status === "SPAM" && "opacity-60")}>{c.content}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

