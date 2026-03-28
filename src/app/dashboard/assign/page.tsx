"use client";

import { useCallback, useEffect, useState } from "react";
import clsx from "clsx";
import { format, formatDistanceToNowStrict, isPast } from "date-fns";
import { Calendar, Clock, Send, X, RefreshCcw } from "lucide-react";

import { useAuth } from "@/components/auth/AuthProvider";
import { normalizeRole } from "@/lib/role";
import { useToast } from "@/components/ui/Toast";
import Button from "@/components/ui/Button";
import {
  createStoryAssignment,
  getActiveAssignments,
  getAssignableUsers,
  updateAssignment,
  cancelAssignment,
} from "@/utils/supabase/queries";
import { getCategories } from "@/lib/supabase/queries";

type Priority = "low" | "medium" | "high" | "breaking";

const ALLOWED_ROLES = ["SR_REPORTER", "EDITOR", "EDITOR_IN_CHIEF", "ADMIN", "SUPER_ADMIN"];

const PRIORITIES: { key: Priority; label: string; className: string }[] = [
  { key: "low", label: "Low", className: "bg-gray-lt/10 text-gray" },
  { key: "medium", label: "Medium", className: "bg-blue-50 text-blue-700" },
  { key: "high", label: "High", className: "bg-amber-50 text-amber-800" },
  { key: "breaking", label: "Breaking", className: "bg-red/10 text-red" },
];

export default function AssignPage() {
  const { user, loading } = useAuth();
  const role = normalizeRole(user?.role);
  const { showToast } = useToast();

  const [categories, setCategories] = useState<any[]>([]);
  const [assignees, setAssignees] = useState<any[]>([]);
  const [assignments, setAssignments] = useState<any[]>([]);
  const [fetching, setFetching] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    title: "",
    description: "",
    categoryId: "",
    assignedTo: "",
    deadline: "",
    priority: "medium" as Priority,
    notes: "",
  });

  const loadData = useCallback(async () => {
    setFetching(true);
    try {
      const [cats, users, list] = await Promise.all([
        getCategories(),
        getAssignableUsers(),
        getActiveAssignments(),
      ]);
      setCategories(cats);
      setAssignees(users);
      setAssignments(list);
    } catch (e: any) {
      showToast(e.message || "Failed to load assignments", "error");
    } finally {
      setFetching(false);
    }
  }, [showToast]);

  useEffect(() => {
    if (!loading && (!user || !ALLOWED_ROLES.includes(role))) {
      window.location.href = "/dashboard";
      return;
    }
    if (!loading && user && ALLOWED_ROLES.includes(role)) loadData();
  }, [loadData, loading, role, user]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setSubmitting(true);
    try {
      await createStoryAssignment({
        title: form.title.trim(),
        description: form.description.trim() || undefined,
        categoryId: form.categoryId || null,
        assignedTo: form.assignedTo || null,
        deadline: form.deadline ? new Date(form.deadline).toISOString() : null,
        priority: form.priority,
        notes: form.notes.trim() || undefined,
      });
      showToast("Story assigned", "success");
      setForm({ title: "", description: "", categoryId: "", assignedTo: "", deadline: "", priority: "medium", notes: "" });
      await loadData();
    } catch (e: any) {
      showToast(e.message || "Failed to assign story", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const reassign = async (id: string, newUserId: string) => {
    try {
      await updateAssignment(id, { assigned_to: newUserId });
      showToast("Reassigned", "success");
      await loadData();
    } catch (e: any) {
      showToast(e.message || "Failed to reassign", "error");
    }
  };

  const cancel = async (id: string) => {
    if (!confirm("Cancel this assignment?")) return;
    try {
      await cancelAssignment(id);
      showToast("Assignment cancelled", "success");
      await loadData();
    } catch (e: any) {
      showToast(e.message || "Failed to cancel", "error");
    }
  };

  if (loading) return null;

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="font-playfair text-3xl font-black text-ink dark:text-white italic">Assign Stories</h1>
        <p className="text-sm text-gray dark:text-gray-lt">Create and manage newsroom assignments.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <form onSubmit={submit} className="bg-white dark:bg-[#1C1C1C] border border-gray-lt/10 dark:border-white/10 rounded-[32px] p-8 shadow-sm space-y-5">
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-black uppercase tracking-widest text-gray dark:text-gray-lt">Assign New Story</p>
            <div className="flex items-center gap-2 text-[11px] font-black uppercase tracking-widest text-gray-lt">
              <Send size={14} className="text-red" />
              {assignments.length} active
            </div>
          </div>

          <input
            value={form.title}
            onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
            placeholder="Story title"
            className="w-full bg-paper-warm/30 dark:bg-black/30 border border-gray-lt/10 dark:border-white/10 rounded-2xl px-5 py-4 text-sm outline-none focus:border-red transition-all text-ink dark:text-white"
            required
          />

          <textarea
            value={form.description}
            onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
            placeholder="Brief description"
            className="w-full bg-paper-warm/30 dark:bg-black/30 border border-gray-lt/10 dark:border-white/10 rounded-2xl px-5 py-4 text-sm outline-none focus:border-red transition-all text-ink dark:text-white min-h-[110px]"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <select
              value={form.categoryId}
              onChange={(e) => setForm((p) => ({ ...p, categoryId: e.target.value }))}
              className="w-full bg-paper-warm/30 dark:bg-black/30 border border-gray-lt/10 dark:border-white/10 rounded-2xl px-5 py-4 text-sm outline-none focus:border-red transition-all text-ink dark:text-white"
            >
              <option value="">Category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>

            <select
              value={form.assignedTo}
              onChange={(e) => setForm((p) => ({ ...p, assignedTo: e.target.value }))}
              className="w-full bg-paper-warm/30 dark:bg-black/30 border border-gray-lt/10 dark:border-white/10 rounded-2xl px-5 py-4 text-sm outline-none focus:border-red transition-all text-ink dark:text-white"
            >
              <option value="">Assign to</option>
              {assignees.map((u) => (
                <option key={u.id} value={u.id}>{u.name || u.email}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="relative">
              <Calendar size={16} className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-lt" />
              <input
                type="datetime-local"
                value={form.deadline}
                onChange={(e) => setForm((p) => ({ ...p, deadline: e.target.value }))}
                className="w-full bg-paper-warm/30 dark:bg-black/30 border border-gray-lt/10 dark:border-white/10 rounded-2xl pl-12 pr-5 py-4 text-sm outline-none focus:border-red transition-all text-ink dark:text-white"
              />
            </div>

            <div className="flex gap-2 overflow-x-auto no-scrollbar">
              {PRIORITIES.map((p) => (
                <button
                  key={p.key}
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, priority: p.key }))}
                  className={clsx(
                    "px-4 py-3 rounded-full border text-[11px] font-black uppercase tracking-widest whitespace-nowrap transition-all",
                    form.priority === p.key
                      ? "border-ink dark:border-white bg-ink dark:bg-white text-white dark:text-ink"
                      : "border-gray-lt/20 dark:border-white/10 bg-white dark:bg-[#1C1C1C] text-gray dark:text-gray-lt"
                  )}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <textarea
            value={form.notes}
            onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
            placeholder="Notes for journalist"
            className="w-full bg-paper-warm/30 dark:bg-black/30 border border-gray-lt/10 dark:border-white/10 rounded-2xl px-5 py-4 text-sm outline-none focus:border-red transition-all text-ink dark:text-white min-h-[110px]"
          />

          <Button type="submit" loading={submitting} className="w-full !bg-red text-white h-12 rounded-2xl text-[11px] font-black uppercase tracking-widest shadow-lg shadow-red/20">
            Assign Story
          </Button>
        </form>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-black uppercase tracking-widest text-gray dark:text-gray-lt">Active Assignments</p>
            <button
              onClick={loadData}
              className="text-[10px] font-black uppercase tracking-widest text-red hover:underline flex items-center gap-2"
            >
              <RefreshCcw size={14} /> Refresh
            </button>
          </div>

          {fetching ? (
            <div className="bg-white dark:bg-[#1C1C1C] border border-gray-lt/10 dark:border-white/10 rounded-2xl p-10 text-gray dark:text-gray-lt">
              Loading…
            </div>
          ) : assignments.length > 0 ? (
            <div className="space-y-4">
              {assignments.map((a) => {
                const pr = PRIORITIES.find((p) => p.key === a.priority) || PRIORITIES[1];
                const deadline = a.deadline ? new Date(a.deadline) : null;
                const overdue = deadline ? isPast(deadline) : false;
                const countdown = deadline ? formatDistanceToNowStrict(deadline) : "";
                const assignedToName = a.users?.name || a.users?.email || "Unassigned";
                return (
                  <div key={a.id} className="bg-white dark:bg-[#1C1C1C] border border-gray-lt/10 dark:border-white/10 rounded-2xl p-5 shadow-sm space-y-3">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <p className="text-sm font-black text-ink dark:text-white truncate">{a.title}</p>
                        <p className="text-[12px] text-gray dark:text-gray-lt line-clamp-2">{a.description}</p>
                      </div>
                      <span className={clsx("text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded-full", pr.className)}>
                        {pr.label}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-[11px] font-bold text-gray dark:text-gray-lt">
                      <span className="bg-paper-warm/40 dark:bg-black/30 border border-gray-lt/10 dark:border-white/10 px-3 py-1 rounded-full">
                        Assigned to: <span className="font-black text-ink dark:text-white">{assignedToName}</span>
                      </span>
                      {deadline && (
                        <span className={clsx(
                          "flex items-center gap-1.5 px-3 py-1 rounded-full border",
                          overdue ? "bg-red/10 text-red border-red/20" : "bg-paper-warm/40 dark:bg-black/30 border-gray-lt/10 dark:border-white/10"
                        )}>
                          <Clock size={12} />
                          {format(deadline, "MMM d, HH:mm")} • {overdue ? "OVERDUE" : `${countdown} left`}
                        </span>
                      )}
                      <span className="px-3 py-1 rounded-full bg-paper-warm/40 dark:bg-black/30 border border-gray-lt/10 dark:border-white/10">
                        Status: <span className="font-black text-ink dark:text-white">{a.status}</span>
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-2">
                        <select
                          value={a.assigned_to || ""}
                          onChange={(e) => reassign(a.id, e.target.value)}
                          className="bg-paper-warm/30 dark:bg-black/30 border border-gray-lt/10 dark:border-white/10 rounded-xl px-3 py-2 text-[12px] outline-none text-ink dark:text-white"
                        >
                          <option value="">Reassign</option>
                          {assignees.map((u) => (
                            <option key={u.id} value={u.id}>{u.name || u.email}</option>
                          ))}
                        </select>
                      </div>
                      <button
                        onClick={() => cancel(a.id)}
                        className="inline-flex items-center gap-2 text-[11px] font-black uppercase tracking-widest text-red hover:underline"
                      >
                        <X size={14} /> Cancel
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="bg-white dark:bg-[#1C1C1C] border-2 border-dashed border-gray-lt/20 dark:border-white/10 rounded-2xl p-16 text-center text-gray dark:text-gray-lt">
              No active assignments.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
