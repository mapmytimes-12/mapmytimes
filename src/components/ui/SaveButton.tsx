"use client";

import { useState, useEffect, useMemo } from "react";
import { createClient } from "@/utils/supabase/client";
import { Bookmark, BookmarkCheck } from "lucide-react";
import { useToast } from "@/components/ui/Toast";
import clsx from "clsx";
import { usePathname } from "next/navigation";

interface SaveButtonProps {
  articleId: string;
  className?: string;
}

export default function SaveButton({ articleId, className }: SaveButtonProps) {
  const [isSaved, setIsSaved] = useState(false);
  const [loading, setLoading] = useState(false);
  const supabase = useMemo(() => createClient(), []);
  const { showToast } = useToast();
  const pathname = usePathname();

  useEffect(() => {
    let isActive = true;

    const run = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      try {
        const { data, error } = await supabase
          .from('saved_articles')
          .select('id')
          .eq('user_id', user.id)
          .eq('article_id', articleId)
          .maybeSingle();

        if (error) throw error;
        if (isActive) setIsSaved(!!data);
      } catch (error) {
        console.error('Error checking save status:', error);
      }
    };

    run();
    return () => {
      isActive = false;
    };
  }, [articleId, supabase]);

  const handleToggleSave = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      showToast("Login required to save articles", "error", {
        label: "Login",
        href: `/login?redirect=${encodeURIComponent(pathname || "/")}`,
      });
      return;
    }

    setLoading(true);
    try {
      if (isSaved) {
        const { error } = await supabase
          .from('saved_articles')
          .delete()
          .eq('user_id', user.id)
          .eq('article_id', articleId);
        
        if (error) throw error;
        setIsSaved(false);
        showToast("Article removed from bookmarks", "success");
      } else {
        const { error } = await (supabase.from('saved_articles') as any)
          .insert({ user_id: user.id, article_id: articleId });
        
        if (error) throw error;
        setIsSaved(true);
        showToast("Article saved to bookmarks", "success");
      }
    } catch (error: any) {
      showToast(error.message || "Failed to update bookmark", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleToggleSave}
      disabled={loading}
      className={clsx(
        "p-2 rounded-full transition-all group",
        isSaved 
          ? "bg-red/10 text-red hover:bg-red/20" 
          : "bg-paper-warm dark:bg-white/5 text-gray dark:text-gray-lt hover:text-red hover:bg-red/5 dark:hover:bg-white/10",
        className
      )}
      title={isSaved ? "Remove from bookmarks" : "Save to bookmarks"}
    >
      {isSaved ? (
        <BookmarkCheck size={20} className="fill-current" />
      ) : (
        <Bookmark size={20} className="group-hover:fill-current transition-colors" />
      )}
    </button>
  );
}
