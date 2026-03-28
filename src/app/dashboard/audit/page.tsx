"use client";

import { useCallback, useEffect, useState } from "react";
import clsx from "clsx";
import { format } from "date-fns";
import { Download, Filter, Shield } from "lucide-react";

import { useAuth } from "@/components/auth/AuthProvider";
import { normalizeRole } from "@/lib/role";
import { useToast } from "@/components/ui/Toast";
import Button from "@/components/ui/Button";
import { getAuditLog } from "@/utils/supabase/queries";

const ALLOWED_ROLES = ["ADMIN", "SUPER_ADMIN"];

function toCsv(rows: any[]) {
  const header = ["time", "user", "role", "action", "target_type", "target_id", "metadata"];
  const lines = [header.join(",")];
  for (const r of rows) {
    const cells = [
      r.created_at,
      (r.users?.name || r.users?.email || "").replaceAll('"', '""'),
      normalizeRole(r.users?.role),
      r.action,
      r.target_type,
      r.target_id || "",
      JSON.stringify(r.metadata || {}).replaceAll('"', '""'),
    ].map((v) => `"${String(v)}"`);
    lines.push(cells.join(","));
  }
  return lines.join("\n");
}

export default function AuditLogPage() {
  const { user, loading } = useAuth();
  const role = normalizeRole(user?.role);
  const { showToast } = useToast();

  const [items, setItems] = useState<any[]>([]);
  const [fetching, setFetching] = useState(true);

  const [action, setAction] = useState("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const load = useCallback(async () => {
    setFetching(true);
    try {
      const data = await getAuditLog({
        action: action === "all" ? undefined : action,
        from: from ? new Date(from).toISOString() : undefined,
        to: to ? new Date(to).toISOString() : undefined,
      });
      setItems(data);
    } catch (e: any) {
      showToast(e.message || "Failed to load audit log", "error");
    } finally {
      setFetching(false);
    }
  }, [action, from, showToast, to]);

  useEffect(() => {
    if (!loading && (!user || !ALLOWED_ROLES.includes(role))) {
      window.location.href = "/dashboard";
      return;
    }
    if (!loading && user && ALLOWED_ROLES.includes(role)) load();
  }, [load, loading, role, user]);

  const downloadCsv = () => {
    const csv = toCsv(items);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `audit_log_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) return null;

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <div className="flex items-center gap-3">
          <Shield size={22} className="text-red" />
          <h1 className="font-playfair text-3xl font-black text-ink dark:text-white italic">Audit Log</h1>
        </div>
        <p className="text-sm text-gray dark:text-gray-lt">Administrative activity log and exports.</p>
      </div>

      <div className="bg-white dark:bg-[#1C1C1C] border border-gray-lt/10 dark:border-white/10 rounded-2xl p-6 shadow-sm flex flex-col lg:flex-row lg:items-end gap-4 justify-between">
        <div className="flex items-center gap-3 text-[11px] font-black uppercase tracking-widest text-gray dark:text-gray-lt">
          <Filter size={16} className="text-red" />
          Filters
        </div>

        <div className="flex flex-col md:flex-row gap-3 w-full lg:w-auto">
          <select
            value={action}
            onChange={(e) => setAction(e.target.value)}
            className="bg-paper-warm/30 dark:bg-black/30 border border-gray-lt/10 dark:border-white/10 rounded-2xl px-5 py-3 text-sm outline-none text-ink dark:text-white"
          >
            <option value="all">All actions</option>
            {[
              "article_created",
              "article_submitted",
              "article_approved",
              "article_rejected",
              "revision_requested",
              "article_published",
              "article_deleted",
              "role_changed",
              "user_invited",
              "login",
              "logout",
            ].map((a) => (
              <option key={a} value={a}>{a}</option>
            ))}
          </select>

          <input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="bg-paper-warm/30 dark:bg-black/30 border border-gray-lt/10 dark:border-white/10 rounded-2xl px-5 py-3 text-sm outline-none text-ink dark:text-white"
          />
          <input
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="bg-paper-warm/30 dark:bg-black/30 border border-gray-lt/10 dark:border-white/10 rounded-2xl px-5 py-3 text-sm outline-none text-ink dark:text-white"
          />

          <Button className="h-11 px-5 rounded-2xl text-[11px] font-black uppercase tracking-widest !bg-ink dark:!bg-white text-white dark:text-ink" onClick={downloadCsv}>
            <Download size={16} className="mr-2" /> Download CSV
          </Button>
        </div>
      </div>

      <div className="bg-white dark:bg-[#1C1C1C] border border-gray-lt/10 dark:border-white/10 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-[900px] w-full">
            <thead className="bg-paper-warm/40 dark:bg-black/30 text-[10px] font-black uppercase tracking-[0.2em] text-gray dark:text-gray-lt border-b border-gray-lt/10 dark:border-white/10">
              <tr>
                <th className="px-6 py-4 text-left">Time</th>
                <th className="px-6 py-4 text-left">User</th>
                <th className="px-6 py-4 text-left">Role</th>
                <th className="px-6 py-4 text-left">Action</th>
                <th className="px-6 py-4 text-left">Target</th>
                <th className="px-6 py-4 text-left">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-lt/5 dark:divide-white/5">
              {fetching ? (
                <tr><td colSpan={6} className="px-6 py-10 text-gray dark:text-gray-lt">Loading…</td></tr>
              ) : items.length > 0 ? (
                items.map((r) => (
                  <tr key={r.id} className="hover:bg-paper-warm/20 dark:hover:bg-white/5 transition-colors">
                    <td className="px-6 py-5 text-[11px] font-bold text-gray dark:text-gray-lt whitespace-nowrap">
                      {r.created_at ? format(new Date(r.created_at), "MMM d, yyyy HH:mm") : ""}
                    </td>
                    <td className="px-6 py-5 text-sm font-black text-ink dark:text-white">
                      {r.users?.name || r.users?.email}
                    </td>
                    <td className="px-6 py-5 text-[11px] font-black uppercase tracking-widest text-gray dark:text-gray-lt">
                      {normalizeRole(r.users?.role)}
                    </td>
                    <td className="px-6 py-5">
                      <span className={clsx(
                        "text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded-full border",
                        "bg-paper-warm/40 dark:bg-black/30 border-gray-lt/10 dark:border-white/10 text-ink dark:text-white"
                      )}>
                        {r.action}
                      </span>
                    </td>
                    <td className="px-6 py-5 text-[11px] font-bold text-gray dark:text-gray-lt">
                      {r.target_type}{r.target_id ? `:${r.target_id}` : ""}
                    </td>
                    <td className="px-6 py-5 text-[11px] text-gray dark:text-gray-lt">
                      {r.metadata ? JSON.stringify(r.metadata) : ""}
                    </td>
                  </tr>
                ))
              ) : (
                <tr><td colSpan={6} className="px-6 py-12 text-sm text-gray dark:text-gray-lt">No entries found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
