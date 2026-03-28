"use client";

import { useEffect } from "react";
import { trackArticleView } from "@/lib/api/contentApi";

export default function TrackArticleView({ articleId }: { articleId: string }) {
  useEffect(() => {
    if (!articleId) return;
    trackArticleView(articleId).catch(() => {});
  }, [articleId]);

  return null;
}

