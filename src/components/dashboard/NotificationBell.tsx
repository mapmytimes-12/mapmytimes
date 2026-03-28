"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import clsx from "clsx";
import { Bell, Check, Clock, FileText, Send, Shield, UserCog, X } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

import { createClient } from "@/utils/supabase/client";
import { useAuth } from "@/components/auth/AuthProvider";

type NotificationType =
  | "article_submitted"
  | "article_approved"
  | "article_rejected"
  | "revision_requested"
  | "story_assigned"
  | "article_published"
  | "role_changed";

type NotificationRow = {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: NotificationType;
  article_id: string | null;
  read: boolean;
  created_at: string;
};

function iconForType(type: NotificationType) {
  if (type === "story_assigned") return Send;
  if (type === "role_changed") return UserCog;
  if (type === "article_published") return Check;
  if (type === "article_rejected") return X;
  if (type === "revision_requested") return FileText;
  if (type === "article_approved") return Shield;
  return Clock;
}

function iconColorForType(type: NotificationType) {
  if (type === "article_published") return "text-green-600";
  if (type === "article_rejected") return "text-red";
  if (type === "revision_requested") return "text-amber-600";
  if (type === "story_assigned") return "text-purple-600";
  if (type === "role_changed") return "text-blue-600";
  if (type === "article_approved") return "text-gold";
  return "text-gray";
}

export default function NotificationBell() {
  const supabase = useMemo(() => createClient(), []);
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [unread, setUnread] = useState<NotificationRow[]>([]);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const userId = user?.id || null;
  const unreadCount = unread.length;

  const fetchUnread = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const { data } = await supabase
        .from("notifications")
        .select("*")
        .eq("user_id", userId)
        .eq("read", false)
        .order("created_at", { ascending: false })
        .limit(10) as { data: NotificationRow[] | null };

      setUnread(data || []);
    } finally {
      setLoading(false);
    }
  }, [supabase, userId]);

  useEffect(() => {
    fetchUnread();
  }, [fetchUnread]);

  useEffect(() => {
    if (!userId) return;
    const channel = supabase
      .channel("notifications")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "notifications", filter: `user_id=eq.${userId}` },
        () => {
          fetchUnread();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchUnread, supabase, userId]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (!open) return;
      const el = containerRef.current;
      if (!el) return;
      if (e.target instanceof Node && !el.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, [open]);

  const markAllRead = async () => {
    if (!userId || unreadCount === 0) return;
    const ids = unread.map((n) => n.id);
    await (supabase.from("notifications") as any)
      .update({ read: true })
      .in("id", ids);
    await fetchUnread();
  };

  return (
    <div className="relative" ref={containerRef}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="relative p-2 text-gray dark:text-gray-lt hover:text-ink dark:hover:text-white transition-colors"
        aria-label="Notifications"
      >
        <Bell size={20} />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 bg-red text-white text-[10px] font-black rounded-full flex items-center justify-center border-2 border-white dark:border-[#1C1C1C]">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-3 w-[360px] bg-white dark:bg-[#1C1C1C] border border-gray-lt/10 dark:border-white/10 rounded-2xl shadow-2xl overflow-hidden z-[80]">
          <div className="px-4 py-3 border-b border-gray-lt/10 dark:border-white/10 flex items-center justify-between">
            <p className="text-[11px] font-black uppercase tracking-widest text-ink dark:text-white">
              Notifications
            </p>
            <button
              onClick={markAllRead}
              disabled={unreadCount === 0}
              className={clsx(
                "text-[10px] font-black uppercase tracking-widest text-red hover:underline",
                unreadCount === 0 && "opacity-40 pointer-events-none"
              )}
            >
              Mark all read
            </button>
          </div>

          <div className="max-h-[420px] overflow-y-auto">
            {loading ? (
              <div className="p-6 text-sm text-gray dark:text-gray-lt">Loading…</div>
            ) : unread.length > 0 ? (
              <div className="divide-y divide-gray-lt/5 dark:divide-white/5">
                {unread.map((n) => {
                  const Icon = iconForType(n.type);
                  const href = n.article_id ? `/dashboard/articles/${n.article_id}/edit` : "/dashboard/notifications";
                  return (
                    <Link
                      key={n.id}
                      href={href}
                      onClick={() => setOpen(false)}
                      className="flex items-start gap-3 px-4 py-4 hover:bg-paper-warm/30 dark:hover:bg-white/5 transition-colors"
                    >
                      <div className={clsx("w-9 h-9 rounded-xl border flex items-center justify-center shrink-0", "border-gray-lt/10 dark:border-white/10 bg-paper-warm/40 dark:bg-black/30")}>
                        <Icon size={16} className={clsx(iconColorForType(n.type))} />
                      </div>
                      <div className="min-w-0 space-y-1">
                        <p className="text-sm font-black text-ink dark:text-white line-clamp-1">{n.title}</p>
                        <p className="text-[12px] text-gray dark:text-gray-lt line-clamp-2">{n.message}</p>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-gray-lt">
                          {formatDistanceToNow(new Date(n.created_at))} ago
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <div className="p-10 text-center text-sm text-gray dark:text-gray-lt">
                No unread notifications.
              </div>
            )}
          </div>

          <div className="px-4 py-3 border-t border-gray-lt/10 dark:border-white/10 flex items-center justify-between">
            <Link
              href="/dashboard/notifications"
              onClick={() => setOpen(false)}
              className="text-[10px] font-black uppercase tracking-widest text-red hover:underline"
            >
              View all notifications →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
