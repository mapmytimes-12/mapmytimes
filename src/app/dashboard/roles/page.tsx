"use client";

import { useCallback, useEffect, useState } from "react";
import clsx from "clsx";
import { format } from "date-fns";
import { Shield, Check, X } from "lucide-react";

import { useAuth } from "@/components/auth/AuthProvider";
import { normalizeRole } from "@/lib/role";
import type { Role } from "@/types";
import { useToast } from "@/components/ui/Toast";
import Button from "@/components/ui/Button";
import {
  getRoleRequests,
  listUsersForRoleManagement,
  updateRoleRequest,
  updateUserRole,
} from "@/utils/supabase/queries";

const ROLES: Role[] = ["INTERN", "REPORTER", "SR_REPORTER", "EDITOR", "EDITOR_IN_CHIEF", "ADMIN", "SUPER_ADMIN"];

const ROLE_BADGE: Record<Role, string> = {
  INTERN: "bg-green-500/15 text-green-700 dark:text-green-300 border-green-500/20",
  REPORTER: "bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/20",
  SR_REPORTER: "bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/20",
  EDITOR: "bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/20",
  EDITOR_IN_CHIEF: "bg-orange-500/15 text-orange-800 dark:text-orange-300 border-orange-500/20",
  ADMIN: "bg-red/15 text-red border-red/20",
  SUPER_ADMIN: "bg-gold/20 text-ink dark:text-gold border-gold/30",
};

const ALLOWED_ROLES = ["SUPER_ADMIN"];

export default function RoleManagementPage() {
  const { user, loading } = useAuth();
  const role = normalizeRole(user?.role);
  const { showToast } = useToast();

  const [users, setUsers] = useState<any[]>([]);
  const [requests, setRequests] = useState<any[]>([]);
  const [fetching, setFetching] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [draftRoles, setDraftRoles] = useState<Record<string, Role>>({});

  const load = useCallback(async () => {
    setFetching(true);
    try {
      const [u, r] = await Promise.all([listUsersForRoleManagement(), getRoleRequests()]);
      setUsers(u);
      setRequests(r);
      setDraftRoles(u.reduce((acc: any, item: any) => {
        acc[item.id] = normalizeRole(item.role);
        return acc;
      }, {}));
    } catch (e: any) {
      showToast(e.message || "Failed to load roles", "error");
    } finally {
      setFetching(false);
    }
  }, [showToast]);

  useEffect(() => {
    if (!loading && (!user || !ALLOWED_ROLES.includes(role))) {
      window.location.href = "/dashboard";
      return;
    }
    if (!loading && user && ALLOWED_ROLES.includes(role)) load();
  }, [load, loading, role, user]);

  const saveRole = async (userId: string) => {
    const newRole = draftRoles[userId];
    if (!newRole) return;
    setSavingId(userId);
    try {
      await updateUserRole(userId, newRole, user?.name || user?.email || undefined);
      showToast("Role updated", "success");
      await load();
    } catch (e: any) {
      showToast(e.message || "Failed to update role", "error");
    } finally {
      setSavingId(null);
    }
  };

  const handleRequest = async (req: any, next: "approved" | "rejected") => {
    if (!user?.supabaseUser?.id) return;
    try {
      const updated = await updateRoleRequest(req.id, next, user.supabaseUser.id);
      if (next === "approved") {
        await updateUserRole(req.user_id, req.requested_role as Role, user?.name || user?.email || undefined);
      }
      showToast(`Request ${next}`, "success");
      setRequests((prev) => prev.map((r) => r.id === req.id ? updated : r));
      await load();
    } catch (e: any) {
      showToast(e.message || "Failed to update request", "error");
    }
  };

  const roleStats = users.reduce<Record<string, number>>((acc, u) => {
    const r = normalizeRole(u.role);
    acc[r] = (acc[r] || 0) + 1;
    return acc;
  }, {});

  if (loading) return null;

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <div className="flex items-center gap-3">
          <Shield size={22} className="text-red" />
          <h1 className="font-playfair text-3xl font-black text-ink dark:text-white italic">Role Management</h1>
        </div>
        <p className="text-sm text-gray dark:text-gray-lt">Change user roles and manage upgrade requests.</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {ROLES.map((r) => (
          <div key={r} className="bg-white dark:bg-[#1C1C1C] border border-gray-lt/10 dark:border-white/10 rounded-2xl p-5 shadow-sm">
            <span className={clsx("text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded-full border", ROLE_BADGE[r])}>
              {r}
            </span>
            <p className="mt-3 font-playfair text-2xl font-black text-ink dark:text-white">{roleStats[r] || 0}</p>
          </div>
        ))}
      </div>

      <div className="bg-white dark:bg-[#1C1C1C] border border-gray-lt/10 dark:border-white/10 rounded-2xl shadow-sm overflow-hidden">
        <div className="px-6 py-5 border-b border-gray-lt/10 dark:border-white/10 flex items-center justify-between">
          <h2 className="text-sm font-black uppercase tracking-widest text-ink dark:text-white">Users</h2>
          <span className="text-[11px] font-bold text-gray dark:text-gray-lt">{users.length}</span>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-[900px] w-full">
            <thead className="bg-paper-warm/40 dark:bg-black/30 text-[10px] font-black uppercase tracking-[0.2em] text-gray dark:text-gray-lt border-b border-gray-lt/10 dark:border-white/10">
              <tr>
                <th className="px-6 py-4 text-left">User</th>
                <th className="px-6 py-4 text-left">Email</th>
                <th className="px-6 py-4 text-left">Current Role</th>
                <th className="px-6 py-4 text-left">Joined</th>
                <th className="px-6 py-4 text-left">Change Role</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-lt/5 dark:divide-white/5">
              {fetching ? (
                <tr><td colSpan={6} className="px-6 py-10 text-gray dark:text-gray-lt">Loading…</td></tr>
              ) : (
                users.map((u) => {
                  const current = normalizeRole(u.role);
                  const draft = draftRoles[u.id] || current;
                  return (
                    <tr key={u.id} className="hover:bg-paper-warm/20 dark:hover:bg-white/5 transition-colors">
                      <td className="px-6 py-5">
                        <p className="text-sm font-black text-ink dark:text-white">{u.name || "User"}</p>
                      </td>
                      <td className="px-6 py-5 text-sm text-gray dark:text-gray-lt">{u.email}</td>
                      <td className="px-6 py-5">
                        <span className={clsx("text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded-full border", ROLE_BADGE[current])}>
                          {current}
                        </span>
                      </td>
                      <td className="px-6 py-5 text-[11px] font-bold text-gray dark:text-gray-lt">
                        {u.created_at ? format(new Date(u.created_at), "MMM d, yyyy") : ""}
                      </td>
                      <td className="px-6 py-5">
                        <select
                          value={draft}
                          onChange={(e) => setDraftRoles((p) => ({ ...p, [u.id]: e.target.value as Role }))}
                          className="bg-paper-warm/30 dark:bg-black/30 border border-gray-lt/10 dark:border-white/10 rounded-xl px-3 py-2 text-[12px] outline-none text-ink dark:text-white"
                        >
                          {ROLES.map((r) => (
                            <option key={r} value={r}>{r}</option>
                          ))}
                        </select>
                      </td>
                      <td className="px-6 py-5 text-right">
                        <Button
                          loading={savingId === u.id}
                          className="h-10 px-4 rounded-xl text-[11px] font-black uppercase tracking-widest !bg-red text-white"
                          onClick={() => saveRole(u.id)}
                        >
                          Save
                        </Button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-white dark:bg-[#1C1C1C] border border-gray-lt/10 dark:border-white/10 rounded-2xl shadow-sm overflow-hidden">
        <div className="px-6 py-5 border-b border-gray-lt/10 dark:border-white/10 flex items-center justify-between">
          <h2 className="text-sm font-black uppercase tracking-widest text-ink dark:text-white">Pending Role Requests</h2>
          <span className="text-[11px] font-bold text-gray dark:text-gray-lt">
            {requests.filter((r) => r.status === "pending").length}
          </span>
        </div>

        <div className="divide-y divide-gray-lt/5 dark:divide-white/5">
          {requests.filter((r) => r.status === "pending").length > 0 ? (
            requests.filter((r) => r.status === "pending").map((r) => (
              <div key={r.id} className="px-6 py-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-sm font-black text-ink dark:text-white">
                    {r.users?.name || r.users?.email}
                  </p>
                  <p className="text-[11px] font-bold text-gray dark:text-gray-lt uppercase tracking-widest">
                    {r.current_role} → {r.requested_role} • {r.created_at ? format(new Date(r.created_at), "MMM d, yyyy") : ""}
                  </p>
                  <p className="text-[12px] text-gray dark:text-gray-lt leading-relaxed">
                    {r.reason}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    className="h-10 px-4 rounded-xl text-[11px] font-black uppercase tracking-widest !bg-green-600 text-white"
                    onClick={() => handleRequest(r, "approved")}
                  >
                    <Check size={16} className="mr-2" /> Approve
                  </Button>
                  <Button
                    variant="outline"
                    className="h-10 px-4 rounded-xl text-[11px] font-black uppercase tracking-widest border-red/30 text-red hover:bg-red/5"
                    onClick={() => handleRequest(r, "rejected")}
                  >
                    <X size={16} className="mr-2" /> Reject
                  </Button>
                </div>
              </div>
            ))
          ) : (
            <div className="px-6 py-10 text-sm text-gray dark:text-gray-lt">No pending requests.</div>
          )}
        </div>
      </div>
    </div>
  );
}
