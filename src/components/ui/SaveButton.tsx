"use client";

import { useState, useEffect } from "react";
import { Bookmark, BookmarkCheck } from "lucide-react";
import { useToast } from "@/components/ui/Toast";
import clsx from "clsx";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth/useAuth";
import { addBookmark, checkBookmark, removeBookmark } from "@/lib/api/contentApi";

interface SaveButtonProps {
  articleId: string;
  className?: string;
}

export default function SaveButton({ articleId, className }: SaveButtonProps) {
  const [isSaved, setIsSaved] = useState(false);
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();
  const pathname = usePathname();
  const { user, isAuthenticated } = useAuth();
  const userId = user?.id || null;

  useEffect(() => {
    let isActive = true;

    const run = async () => {
      if (!isAuthenticated || !userId) {
        if (isActive) setIsSaved(false);
        return;
      }

      try {
        const data = await checkBookmark(articleId);
        if (isActive) setIsSaved(!!data?.bookmarked);
      } catch (error) {
        if (isActive) setIsSaved(false);
      }
    };

    run();
    return () => {
      isActive = false;
    };
  }, [articleId, isAuthenticated, userId]);

  const handleToggleSave = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated || !userId) {
      showToast("Login required to save articles", "error", {
        label: "Login",
        href: `/login?redirect=${encodeURIComponent(pathname || "/")}`,
      });
      return;
    }

    setLoading(true);
    try {
      if (isSaved) {
        await removeBookmark(articleId);
        setIsSaved(false);
        showToast("Article removed from bookmarks", "success");
      } else {
        await addBookmark(articleId);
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
