"use client";

import { useEffect, useMemo } from "react";
import { createClient } from "@/utils/supabase/client";

interface HistoryTrackerProps {
  articleId: string;
}

export default function HistoryTracker({ articleId }: HistoryTrackerProps) {
  const supabase = useMemo(() => createClient(), []);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null;

    const run = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      timer = setTimeout(async () => {
        const { error } = await (supabase.from('reading_history') as any)
          .upsert({ 
            user_id: user.id, 
            article_id: articleId, 
            read_at: new Date().toISOString(),
            read_percentage: 100
          }, { onConflict: 'user_id,article_id' });

        if (error) console.error('Error tracking history:', error);
      }, 5000);
    };

    run();
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [articleId, supabase]);

  return null; // Invisible component
}
