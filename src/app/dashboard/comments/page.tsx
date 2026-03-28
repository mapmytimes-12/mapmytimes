"use client";

import { useState, useEffect } from "react";
import { 
  getCommentsForModeration, 
  updateCommentStatus, 
  deleteComment 
} from "@/lib/supabase/queries";
import { useToast } from "@/components/ui/Toast";
import { 
  MessageSquare, 
  Search, 
  Check, 
  Trash2, 
  ShieldAlert,
  ExternalLink,
  User as UserIcon,
  Loader2
} from "lucide-react";
import { format } from "date-fns";
import clsx from "clsx";
import Link from "next/link";
import Image from "next/image";

type ModerationStatus = 'pending' | 'approved' | 'spam';

export default function CommentsModerationPage() {
  const [status, setStatus] = useState<ModerationStatus>('pending');
  const [search, setSearch] = useState("");
  const [comments, setComments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const { showToast } = useToast();

  useEffect(() => {
    let isActive = true;

    const run = async () => {
      setLoading(true);
      try {
        const data = await getCommentsForModeration(status, search);
        if (isActive) setComments(data);
      } catch (error) {
        if (isActive) showToast("Failed to fetch comments", "error");
      } finally {
        if (isActive) setLoading(false);
      }
    };

    run();
    return () => {
      isActive = false;
    };
  }, [status, search, showToast]);

  const handleAction = async (id: string, action: 'approve' | 'spam' | 'delete') => {
    setProcessingId(id);
    try {
      if (action === 'delete') {
        await deleteComment(id);
        showToast("Comment deleted", "success");
      } else {
        const isApproved = action === 'approve';
        await updateCommentStatus(id, isApproved);
        showToast(`Comment ${action}ed`, "success");
      }
      setComments(prev => prev.filter(c => c.id !== id));
    } catch (error) {
      showToast(`Failed to ${action} comment`, "error");
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="space-y-8 p-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black text-ink flex items-center gap-3">
            <MessageSquare size={32} className="text-red" />
            Comments Moderation
          </h1>
          <p className="text-gray mt-2">Manage and moderate community discussions.</p>
        </div>

        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-lt" size={18} />
          <input 
            type="text" 
            placeholder="Search comments..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-white border border-gray-lt/20 rounded-xl pl-10 pr-4 py-3 text-sm outline-none focus:border-red transition-all shadow-sm"
          />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex p-1 bg-gray-lt/10 rounded-2xl w-fit">
        {(['pending', 'approved', 'spam'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setStatus(tab)}
            className={clsx(
              "px-8 py-2.5 rounded-xl text-[11px] font-black uppercase tracking-widest transition-all",
              status === tab 
                ? "bg-white text-ink shadow-sm" 
                : "text-gray hover:text-ink"
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Comments List */}
      <div className="space-y-4">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <Loader2 className="animate-spin text-red" size={40} />
            <p className="text-gray text-sm font-medium">Fetching comments...</p>
          </div>
        ) : comments.length > 0 ? (
          comments.map((comment) => (
            <div 
              key={comment.id}
              className="bg-white border border-gray-lt/10 rounded-2xl p-6 space-y-4 shadow-sm hover:shadow-md transition-all group"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-paper-warm border border-gray-lt/10 flex items-center justify-center overflow-hidden shrink-0">
                    {comment.user_avatar ? (
                      <Image
                        src={comment.user_avatar}
                        alt={comment.user_name}
                        width={40}
                        height={40}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <UserIcon size={20} className="text-gray-lt" />
                    )}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-ink">{comment.user_name}</h3>
                    <div className="flex items-center gap-2 mt-0.5">
                      <Link 
                        href={`/article/${comment.article_slug}`}
                        className="text-[11px] text-gray hover:text-red flex items-center gap-1 transition-colors"
                      >
                        {comment.articles?.title} <ExternalLink size={10} />
                      </Link>
                    </div>
                  </div>
                </div>
                <span className="text-[11px] text-gray-lt font-medium">
                  {format(new Date(comment.created_at), "MMM d, yyyy • h:mm a")}
                </span>
              </div>

              <p className="text-[13px] leading-relaxed text-ink/80 bg-paper-warm/30 p-4 rounded-xl border border-gray-lt/5">
                {comment.content}
              </p>

              <div className="flex items-center justify-end gap-3 pt-2">
                {status !== 'approved' && (
                  <button
                    onClick={() => handleAction(comment.id, 'approve')}
                    disabled={processingId === comment.id}
                    className="flex items-center gap-1.5 bg-green-50 text-green-700 border border-green-100 px-4 py-2 rounded-xl text-[11px] font-black uppercase tracking-widest hover:bg-green-100 transition-all disabled:opacity-50"
                  >
                    <Check size={14} /> Approve
                  </button>
                )}
                {status !== 'spam' && (
                  <button
                    onClick={() => handleAction(comment.id, 'spam')}
                    disabled={processingId === comment.id}
                    className="flex items-center gap-1.5 bg-yellow-50 text-yellow-700 border border-yellow-100 px-4 py-2 rounded-xl text-[11px] font-black uppercase tracking-widest hover:bg-yellow-100 transition-all disabled:opacity-50"
                  >
                    <ShieldAlert size={14} /> Spam
                  </button>
                )}
                <button
                  onClick={() => handleAction(comment.id, 'delete')}
                  disabled={processingId === comment.id}
                  className="flex items-center gap-1.5 bg-red-50 text-red-700 border border-red-100 px-4 py-2 rounded-xl text-[11px] font-black uppercase tracking-widest hover:bg-red-100 transition-all disabled:opacity-50"
                >
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="bg-white rounded-3xl border-2 border-dashed border-gray-lt/10 p-20 text-center space-y-4">
            <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center text-green-600 mx-auto">
              <Check size={32} />
            </div>
            <h3 className="text-xl font-black text-ink">All caught up!</h3>
            <p className="text-gray text-sm max-w-xs mx-auto">No {status} comments found. Community discussions are clean.</p>
          </div>
        )}
      </div>
    </div>
  );
}
