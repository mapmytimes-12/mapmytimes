"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import clsx from "clsx";
import { formatDistanceToNow } from "date-fns";
import { Bell, Check, Clock, FileText, Send, Shield, UserCog, X } from "lucide-react";

import { useAuth } from "@/components/auth/AuthProvider";
import { useToast } from "@/components/ui/Toast";
import {
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "@/utils/supabase/queries";

type FilterKey = "all" | "unread" | "articles" | "assignments" | "system";

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: "all", label: "All" },
  { key: "unread", label: "Unread" },
  { key: "articles", label: "Articles" },
  { key: "assignments", label: "Assignments" },
  { key: "system", label: "System" },
];

type NotificationType =
  | "article_submitted"
  | "article_approved"
  | "article_rejected"
  | "revision_requested"
  | "story_assigned"
  | "article_published"
  | "role_changed";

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

function mapFilterToTypes(filter: FilterKey): NotificationType[] | null {
  if (filter === "articles") {
    return ["article_submitted", "article_approved", "article_rejected", "revision_requested", "article_published"];
  }
  if (filter === "assignments") return ["story_assigned"];
  if (filter === "system") return ["role_changed"];
  return null;
}

export default function NotificationsPage() {
  const { user, loading } = useAuth();
  const { showToast } = useToast();
  const [filter, setFilter] = useState<FilterKey>("all");
  const [items, setItems] = useState<any[]>([]);
  const [fetching, setFetching] = useState(true);

  const load = useCallback(async () => {
    if (!user) return;
    setFetching(true);
    try {
      const unreadOnly = filter === "unread";
      const data = await getNotifications({ unreadOnly });
      const types = mapFilterToTypes(filter);
      const filtered = types ? data.filter((n: any) => types.includes(n.type)) : data;
      setItems(filtered);
    } catch (e: any) {
      showToast(e.message || "Failed to load notifications", "error");
    } finally {
      setFetching(false);
    }
  }, [filter, showToast, user]);

  useEffect(() => {
    if (!loading && user) load();
  }, [load, loading, user]);

  const markRead = async (id: string) => {
    try {
      await markNotificationRead(id);
      await load();
    } catch (e: any) {
      showToast(e.message || "Failed to mark read", "error");
    }
  };

  const markAll = async () => {
    try {
      await markAllNotificationsRead();
      await load();
      showToast("All notifications marked read", "success");
    } catch (e: any) {
      showToast(e.message || "Failed to mark all read", "error");
    }
  };

  if (loading) return null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-6">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <Bell size={22} className="text-red" />
            <h1 className="font-playfair text-3xl font-black text-ink dark:text-white italic">Notifications</h1>
          </div>
          <p className="text-sm text-gray dark:text-gray-lt">All updates from editorial workflow and system.</p>
        </div>
        <button onClick={markAll} className="text-[11px] font-black uppercase tracking-widest text-red hover:underline">
          Mark all read
        </button>
      </div>

      <div className="flex gap-2 overflow-x-auto no-scrollbar">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={clsx(
              "px-5 py-2.5 rounded-full border text-[11px] font-black uppercase tracking-widest transition-all whitespace-nowrap",
              filter === f.key
                ? "bg-ink dark:bg-white text-white dark:text-ink border-ink dark:border-white"
                : "bg-white dark:bg-[#1C1C1C] text-gray dark:text-gray-lt border-gray-lt/20 dark:border-white/10 hover:border-ink dark:hover:border-white"
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      {fetching ? (
        <div className="bg-white dark:bg-[#1C1C1C] border border-gray-lt/10 dark:border-white/10 rounded-2xl p-10 text-gray dark:text-gray-lt">
          Loading…
        </div>
      ) : items.length > 0 ? (
        <div className="bg-white dark:bg-[#1C1C1C] border border-gray-lt/10 dark:border-white/10 rounded-2xl shadow-sm overflow-hidden">
          <div className="divide-y divide-gray-lt/5 dark:divide-white/5">
            {items.map((n: any) => {
              const Icon = iconForType(n.type);
              const href = n.article_id ? `/dashboard/articles/${n.article_id}/edit` : "/dashboard";
              return (
                <div key={n.id} className="px-6 py-5 flex items-start justify-between gap-6 hover:bg-paper-warm/30 dark:hover:bg-white/5 transition-colors">
                  <Link href={href} className="flex items-start gap-4 min-w-0">
                    <div className="w-10 h-10 rounded-2xl bg-paper-warm/40 dark:bg-black/30 border border-gray-lt/10 dark:border-white/10 flex items-center justify-center shrink-0">
                      <Icon size={16} className={clsx(iconColorForType(n.type))} />
                    </div>
                    <div className="min-w-0 space-y-1">
                      <p className="text-sm font-black text-ink dark:text-white truncate">
                        {n.title}
                      </p>
                      <p className="text-[12px] text-gray dark:text-gray-lt line-clamp-2">
                        {n.message}
                      </p>
                      <p className="text-[10px] font-bold uppercase tracking-widest text-gray-lt">
                        {formatDistanceToNow(new Date(n.created_at))} ago
                      </p>
                    </div>
                  </Link>
                  <div className="shrink-0 flex items-center gap-3">
                    {!n.read && (
                      <button
                        onClick={() => markRead(n.id)}
                        className="text-[10px] font-black uppercase tracking-widest text-red hover:underline"
                      >
                        Mark read
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="bg-white dark:bg-[#1C1C1C] border-2 border-dashed border-gray-lt/20 dark:border-white/10 rounded-2xl p-16 text-center text-gray dark:text-gray-lt">
          No notifications.
        </div>
      )}
    </div>
  );
}
