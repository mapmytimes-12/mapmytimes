"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { createClient } from "@/utils/supabase/client";
import { ArticleComment } from "@/types";
import { useToast } from "@/components/ui/Toast";
import Button from "@/components/ui/Button";
import { MessageSquare, Loader2 } from "lucide-react";
import { format } from "date-fns";
import Link from "next/link";

interface CommentSectionProps {
  articleSlug: string;
}

export default function CommentSection({ articleSlug }: CommentSectionProps) {
  const [comments, setComments] = useState<ArticleComment[]>([]);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [user, setUser] = useState<any>(null);
  const supabase = useMemo(() => createClient(), []);
  const { showToast } = useToast();

  const fetchUser = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    setUser(user);
  }, [supabase]);

  const fetchComments = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('comments')
        .select('*')
        .eq('article_slug', articleSlug)
        .eq('is_approved', true)
        .order('created_at', { ascending: false }) as { data: any[] | null; error: any };

      if (error) throw error;
      
      const mappedComments: ArticleComment[] = (data || []).map(row => ({
        id: row.id,
        articleSlug: row.article_slug,
        userId: row.user_id,
        userName: row.user_name,
        userAvatar: row.user_avatar,
        content: row.content,
        createdAt: row.created_at,
        isApproved: row.is_approved,
      }));

      setComments(mappedComments);
    } catch (error) {
      console.error('Error fetching comments:', error);
    } finally {
      setFetching(false);
    }
  }, [articleSlug, supabase]);

  useEffect(() => {
    setFetching(true);
    fetchUser();
    fetchComments();
  }, [fetchComments, fetchUser]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!content.trim()) return;

    setLoading(true);
    try {
      const newCommentData = {
        article_slug: articleSlug,
        user_id: user.id,
        user_name: user.user_metadata?.full_name || user.email?.split('@')[0] || "Anonymous",
        user_avatar: user.user_metadata?.avatar_url,
        content: content,
        is_approved: true // Auto-approving for now
      };

      const { data, error } = await (supabase.from('comments') as any)
        .insert(newCommentData)
        .select()
        .single();

      if (error) throw error;

      // Optimistic UI update
      const newComment: ArticleComment = {
        id: data.id,
        articleSlug: data.article_slug,
        userId: data.user_id,
        userName: data.user_name,
        userAvatar: data.user_avatar,
        content: data.content,
        createdAt: data.created_at,
        isApproved: data.is_approved,
      };

      setComments([newComment, ...comments]);
      setContent("");
      showToast("Comment posted successfully!", "success");
    } catch (error: any) {
      showToast(error.message || "Failed to post comment", "error");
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
          {comments.length} Comments
        </span>
      </div>

      {/* Form */}
      {user ? (
        <form onSubmit={handleSubmit} className="space-y-4 bg-paper dark:bg-[#1C1C1C] p-6 rounded-[32px] border border-gray-lt/10 dark:border-white/5 shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 rounded-full bg-red text-white flex items-center justify-center font-bold text-xs">
              {user.email?.charAt(0).toUpperCase()}
            </div>
            <span className="text-sm font-bold text-ink dark:text-white">{user.email}</span>
          </div>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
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
            <Link href={`/login?redirect=/article/${articleSlug}`} className="flex-1">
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
        ) : comments.length > 0 ? (
          comments.map((comment) => (
            <div key={comment.id} className="flex gap-4 group">
              <div className="w-10 h-10 rounded-full bg-paper-warm dark:bg-[#1C1C1C] border border-gray-lt/10 dark:border-white/5 flex items-center justify-center shrink-0 font-bold text-gray dark:text-gray-lt">
                {comment.userName.charAt(0)}
              </div>
              <div className="flex-1 space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-ink dark:text-white">{comment.userName}</h4>
                  <span className="text-[10px] text-gray-lt dark:text-white/40 font-medium">
                    {format(new Date(comment.createdAt), "MMM d, yyyy")}
                  </span>
                </div>
                <div className="bg-white dark:bg-[#1C1C1C] border border-gray-lt/10 dark:border-white/5 p-4 rounded-2xl text-sm text-ink dark:text-gray-lt leading-relaxed shadow-sm group-hover:shadow-md transition-all">
                  {comment.content}
                </div>
              </div>
            </div>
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
