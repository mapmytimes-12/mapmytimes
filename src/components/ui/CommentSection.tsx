"use client";

import { useState, useEffect, useCallback } from "react";
import { useToast } from "@/components/ui/Toast";
import Button from "@/components/ui/Button";
import { MessageSquare, Loader2 } from "lucide-react";
import { format } from "date-fns";
import Link from "next/link";
import { useAuth } from "@/lib/auth/useAuth";
import { createComment, getArticleComments } from "@/lib/api/contentApi";
import type { PageResponse } from "@/types";
import { useRouter } from "next/navigation";
import type { LiveComment } from "@/lib/websocket/useArticleRealtime";
import { publishMessage } from "@/lib/websocket/stompClient";

interface CommentSectionProps {
  articleId: string;
  slug: string;
  liveComments?: LiveComment[];
}

type CommentRow = {
  id: string;
  userId?: string;
  userName?: string;
  userAvatar?: string | null;
  content: string;
  createdAt: string;
  isApproved?: boolean;
};

export default function CommentSection({ articleId, slug, liveComments }: CommentSectionProps) {
  const [comments, setComments] = useState<CommentRow[]>([]);
  const [commentText, setCommentText] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const { showToast } = useToast();
  const { user, isAuthenticated } = useAuth();
  const userId = user?.id || null;
  const router = useRouter();

  const fetchComments = useCallback(async () => {
    try {
      const res = (await getArticleComments(articleId, 0, 30)) as PageResponse<CommentRow> | any;
      const rows = (res?.content || res || []) as CommentRow[];
      setComments(rows);
    } catch (error) {
      console.error('Error fetching comments:', error);
    } finally {
      setFetching(false);
    }
  }, [articleId]);

  useEffect(() => {
    setFetching(true);
    fetchComments();
  }, [fetchComments]);

  const live = liveComments || [];
  const allComments = [
    ...live,
    ...comments.filter((c) => !live.find((l) => l.id === c.id)),
  ].sort(
    (a, b) =>
      new Date(b.createdAt).getTime() -
      new Date(a.createdAt).getTime()
  );

  const handleSubmit = async () => {
    const trimmed = commentText.trim();
    if (!trimmed) return;
    if (!user) {
      router.push(`/login?redirect=/article/${slug}`);
      return;
    }

    setLoading(true);
    try {
      await createComment(articleId, trimmed);
      publishMessage("/app/comment.send", { articleId, content: trimmed });
      setCommentText("");
    } catch (error: any) {
      showToast(error?.response?.data?.message || error.message || "Failed to post comment", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-10 pt-16 border-t border-gray-lt/10 transition-colors duration-300">
      <div className="flex items-center gap-3">
        <MessageSquare size={24} className="text-red" />
        <h3 className="font-playfair text-2xl font-black text-ink dark:text-white italic">Community Discussion</h3>
        <span className="bg-gray-lt/10 dark:bg-white/5 text-gray dark:text-gray-lt px-3 py-1 rounded-full text-xs font-bold">
          {allComments.length} Comments
        </span>
      </div>

      {/* Form */}
      {user ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!isAuthenticated || !userId) return;
            void handleSubmit();
          }}
          className="space-y-4 bg-paper dark:bg-[#1C1C1C] p-6 rounded-[32px] border border-gray-lt/10 dark:border-white/5 shadow-sm"
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 rounded-full bg-red text-white flex items-center justify-center font-bold text-xs">
              {user.email?.charAt(0).toUpperCase()}
            </div>
            <span className="text-sm font-bold text-ink dark:text-white">{user.email}</span>
          </div>
          <textarea
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            placeholder="Share your thoughts on this story..."
            className="w-full bg-white dark:bg-black border border-gray-lt/20 dark:border-white/10 rounded-2xl p-4 text-sm min-h-[120px] outline-none focus:border-red transition-all dark:text-white shadow-inner"
            required
          />
          <div className="flex justify-end">
            <Button 
              type="submit" 
              loading={loading}
              className="!bg-red text-white px-8 h-11 rounded-xl text-xs font-black uppercase tracking-widest shadow-lg shadow-red/20"
            >
              Post Comment
            </Button>
          </div>
        </form>
      ) : (
        <div className="bg-paper-warm dark:bg-[#1C1C1C] border border-gray-lt/10 dark:border-white/10 rounded-xl p-6 text-center space-y-4 transition-colors duration-300">
          <div className="space-y-1">
            <p className="text-sm font-black text-ink dark:text-white">💬 Join the conversation</p>
            <p className="text-[13px] text-gray dark:text-white/50">Login to comment on this story</p>
          </div>
          <div className="flex flex-col sm:flex-row items-stretch justify-center gap-3">
            <Link href={`/login?redirect=/article/${slug}`} className="flex-1">
              <Button className="w-full !bg-red text-white h-11 rounded-xl text-[12px] font-black uppercase tracking-widest">
                Login to Comment
              </Button>
            </Link>
            <Link href="/register" className="flex-1">
              <Button variant="outline" className="w-full h-11 rounded-xl text-[12px] font-black uppercase tracking-widest">
                Create Account
              </Button>
            </Link>
          </div>
        </div>
      )}

      {/* List */}
      <div className="space-y-6">
        {fetching ? (
          <div className="flex justify-center py-10">
            <Loader2 className="animate-spin text-red" />
          </div>
        ) : allComments.length > 0 ? (
          allComments.map((comment) => (
            (() => {
              const name = ("authorName" in comment ? comment.authorName : comment.userName) || "User";
              const initial = (name || "U").charAt(0);
              return (
            <div key={comment.id} className="flex gap-4 group">
              <div className="w-10 h-10 rounded-full bg-paper-warm dark:bg-[#1C1C1C] border border-gray-lt/10 dark:border-white/5 flex items-center justify-center shrink-0 font-bold text-gray dark:text-gray-lt">
                {initial}
              </div>
              <div className="flex-1 space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-ink dark:text-white">{name}</h4>
                  <span className="text-[10px] text-gray-lt dark:text-white/40 font-medium">
                    {format(new Date(comment.createdAt), "MMM d, yyyy")}
                  </span>
                </div>
                <div className="bg-white dark:bg-[#1C1C1C] border border-gray-lt/10 dark:border-white/5 p-4 rounded-2xl text-sm text-ink dark:text-gray-lt leading-relaxed shadow-sm group-hover:shadow-md transition-all">
                  {comment.content}
                </div>
              </div>
            </div>
              );
            })()
          ))
        ) : (
          <div className="text-center py-10">
            <p className="text-gray-lt dark:text-white/40 text-sm italic">No comments yet. Be the first to share your perspective.</p>
          </div>
        )}
      </div>
    </div>
  );
}
