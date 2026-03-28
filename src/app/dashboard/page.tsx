"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import clsx from "clsx";
import { Plus, FileText, Clock, Eye, Shield, Crown, ClipboardCheck } from "lucide-react";
import { useAuth } from "@/lib/auth/useAuth";
import { normalizeRole } from "@/lib/role";
import type { Role } from "@/types";
import { getMyArticles } from "@/lib/api/contentApi";
import { getArticlesByStatus, getReviewQueue } from "@/lib/api/adminContentApi";

const ROLE_LABEL: Record<Role, string> = {
  USER: "User",
  INTERN: "Intern",
  REPORTER: "Reporter",
  SR_REPORTER: "Senior Reporter",
  EDITOR: "Editor",
  EDITOR_IN_CHIEF: "Editor-in-Chief",
  ADMIN: "Admin",
  SUPER_ADMIN: "Super Admin",
};

function StatCard({
  label,
  value,
  icon,
  className,
}: {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={clsx("bg-white dark:bg-[#1C1C1C] rounded-2xl p-6 border border-gray-lt/10 dark:border-white/10 shadow-sm", className)}>
      <div className="flex items-center justify-between">
        <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-paper-warm/60 dark:bg-white/5 text-ink dark:text-white">
          {icon}
        </div>
        <span className="text-[10px] font-black uppercase tracking-widest text-gray-lt dark:text-white/40">{label}</span>
      </div>
      <p className="mt-5 font-playfair text-3xl font-black text-ink dark:text-white">{value}</p>
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const role = normalizeRole(user?.roles?.[0]);
  const displayName = `${user?.firstName || ""} ${user?.lastName || ""}`.trim() || user?.email || "User";

  const [myDrafts, setMyDrafts] = useState(0);
  const [myReview, setMyReview] = useState(0);
  const [myPublished, setMyPublished] = useState(0);
  const [reviewQueueCount, setReviewQueueCount] = useState(0);
  const [finalApprovalCount, setFinalApprovalCount] = useState(0);

  const isJournalist = role !== "USER";
  const isEditorPlus = role === "EDITOR" || role === "EDITOR_IN_CHIEF" || role === "ADMIN" || role === "SUPER_ADMIN";
  const isEic = role === "EDITOR_IN_CHIEF" || role === "SUPER_ADMIN";
  const isSuperAdmin = role === "SUPER_ADMIN";

  useEffect(() => {
    let isActive = true;

    const load = async () => {
      if (!user?.id) return;

      try {
        const [drafts, review, published] = await Promise.all([
          getMyArticles(0, 1, "DRAFT"),
          getMyArticles(0, 1, "REVIEW"),
          getMyArticles(0, 1, "PUBLISHED"),
        ]);
        if (!isActive) return;
        setMyDrafts(drafts?.totalElements || 0);
        setMyReview(review?.totalElements || 0);
        setMyPublished(published?.totalElements || 0);
      } catch {
        if (!isActive) return;
        setMyDrafts(0);
        setMyReview(0);
        setMyPublished(0);
      }

      if (isEditorPlus) {
        try {
          const q = await getReviewQueue(0, 1);
          if (!isActive) return;
          setReviewQueueCount(q?.totalElements || 0);
        } catch {
          if (!isActive) return;
          setReviewQueueCount(0);
        }
      }

      if (isEic) {
        try {
          const a = await getArticlesByStatus("APPROVED", 0, 1);
          if (!isActive) return;
          setFinalApprovalCount(a?.totalElements || 0);
        } catch {
          if (!isActive) return;
          setFinalApprovalCount(0);
        }
      }
    };

    load();
    return () => {
      isActive = false;
    };
  }, [isEditorPlus, isEic, user?.id]);

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between gap-6">
        <div className="space-y-1">
          <h1 className="font-playfair text-3xl font-black text-ink dark:text-white italic">Dashboard</h1>
          <p className="text-sm text-gray dark:text-gray-lt">
            {ROLE_LABEL[role]} view for {displayName}
          </p>
        </div>
        {isJournalist && (
          <Link
            href="/dashboard/articles/new"
            className="bg-red text-white px-6 py-3 rounded-2xl text-[11px] font-black uppercase tracking-widest hover:bg-red-dark transition-all shadow-lg shadow-red/20 flex items-center gap-2"
          >
            <Plus size={18} /> Write New Article
          </Link>
        )}
      </div>

      {isJournalist && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StatCard label="My Drafts" value={myDrafts} icon={<FileText size={22} />} />
          <StatCard label="Submitted" value={myReview} icon={<Clock size={22} />} />
          <StatCard label="Published" value={myPublished} icon={<Eye size={22} />} />
        </div>
      )}

      {(isEditorPlus || isEic || isSuperAdmin) && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {isEditorPlus && (
            <StatCard label="Review Queue" value={reviewQueueCount} icon={<ClipboardCheck size={22} />} />
          )}
          {isEic && (
            <StatCard label="Final Approval" value={finalApprovalCount} icon={<Crown size={22} />} />
          )}
          {isSuperAdmin && (
            <StatCard label="Role Management" value=" " icon={<Shield size={22} />} className="flex flex-col justify-center" />
          )}
        </div>
      )}

      <div className="bg-white dark:bg-[#1C1C1C] rounded-2xl border border-gray-lt/10 dark:border-white/10 shadow-sm overflow-hidden">
        <div className="px-6 py-5 border-b border-gray-lt/10 dark:border-white/10 flex justify-between items-center">
          <h3 className="text-sm font-bold text-ink dark:text-white uppercase tracking-widest">Quick Links</h3>
        </div>
        <div className="p-6 flex flex-wrap gap-3">
          <Link href="/dashboard/articles" className="px-4 py-2 rounded-xl border border-gray-lt/20 dark:border-white/10 text-[12px] font-black uppercase tracking-widest text-ink dark:text-white hover:bg-paper-warm/50 dark:hover:bg-white/5 transition-colors">
            Articles
          </Link>
          {isEditorPlus && (
            <Link href="/dashboard/review" className="px-4 py-2 rounded-xl border border-gray-lt/20 dark:border-white/10 text-[12px] font-black uppercase tracking-widest text-ink dark:text-white hover:bg-paper-warm/50 dark:hover:bg-white/5 transition-colors">
              Review Queue
            </Link>
          )}
          {isEic && (
            <Link href="/dashboard/approval" className="px-4 py-2 rounded-xl border border-gray-lt/20 dark:border-white/10 text-[12px] font-black uppercase tracking-widest text-ink dark:text-white hover:bg-paper-warm/50 dark:hover:bg-white/5 transition-colors">
              Final Approval
            </Link>
          )}
          {isSuperAdmin && (
            <Link href="/dashboard/roles" className="px-4 py-2 rounded-xl border border-gray-lt/20 dark:border-white/10 text-[12px] font-black uppercase tracking-widest text-ink dark:text-white hover:bg-paper-warm/50 dark:hover:bg-white/5 transition-colors">
              Roles
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
