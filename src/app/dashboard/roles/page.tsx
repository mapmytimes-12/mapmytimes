"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import clsx from "clsx";
import { Shield, Save, Users } from "lucide-react";
import { useAuth } from "@/lib/auth/useAuth";
import { normalizeRole } from "@/lib/role";
import type { Role } from "@/types";
import Button from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { getAllUsers } from "@/lib/api/adminApi";
import { getAllRoles, updateUserRoles } from "@/lib/api/superAdminApi";

type ApiUser = {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  roles?: string[];
  profileImageUrl?: string | null;
  createdAt?: string;
  lastActiveAt?: string;
};

const ALLOWED_ROLES: Role[] = ["SUPER_ADMIN"];

const ROLE_BADGE: Record<Role, string> = {
  USER: "bg-white/10 text-white/70 border-white/10",
  INTERN: "bg-green-500/15 text-green-700 dark:text-green-300 border-green-500/20",
  REPORTER: "bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/20",
  SR_REPORTER: "bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/20",
  EDITOR: "bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/20",
  EDITOR_IN_CHIEF: "bg-orange-500/15 text-orange-800 dark:text-orange-300 border-orange-500/20",
  ADMIN: "bg-red/15 text-red border-red/20",
  SUPER_ADMIN: "bg-gold/20 text-ink dark:text-gold border-gold/30",
};

function displayName(u: ApiUser) {
  const n = `${u.firstName || ""} ${u.lastName || ""}`.trim();
  return n || u.email || "User";
}

export default function RoleManagementPage() {
  const { user, loading } = useAuth();
  const role = normalizeRole(user?.roles?.[0]);
  const { showToast } = useToast();

  const [fetching, setFetching] = useState(true);
  const [users, setUsers] = useState<ApiUser[]>([]);
  const [roles, setRoles] = useState<string[]>([]);
  const [draftRoles, setDraftRoles] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setFetching(true);
    try {
      const [r, u] = await Promise.all([getAllRoles(), getAllUsers(0, 100)]);
      const roleNames = (Array.isArray(r) ? r : r?.roles || []).map((x: any) => (typeof x === "string" ? x : x?.name)).filter(Boolean);
      const userRows = (u?.content || u?.users || u || []).map((x: any) => x) as ApiUser[];
      setRoles(roleNames);
      setUsers(userRows);
      setDraftRoles(
        userRows.reduce<Record<string, string>>((acc, item) => {
          acc[item.id] = item.roles?.[0] || "USER";
          return acc;
        }, {})
      );
    } catch (e: any) {
      showToast(e?.response?.data?.message || e.message || "Failed to load roles", "error");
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

  const saveRole = async (targetUserId: string) => {
    const next = draftRoles[targetUserId];
    if (!next) return;
    setSavingId(targetUserId);
    try {
      await updateUserRoles(targetUserId, [next]);
      showToast("Role updated", "success");
      await load();
    } catch (e: any) {
      showToast(e?.response?.data?.message || e.message || "Failed to update role", "error");
    } finally {
      setSavingId(null);
    }
  };

  const stats = useMemo(() => {
    const counts = users.reduce<Record<string, number>>((acc, u) => {
      const r = (u.roles?.[0] || "USER").toUpperCase();
      acc[r] = (acc[r] || 0) + 1;
      return acc;
    }, {});
    return counts;
  }, [users]);

  if (loading) return null;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between gap-6">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <Shield size={22} className="text-red" />
            <h1 className="font-playfair text-3xl font-black text-ink dark:text-white italic">Role Management</h1>
          </div>
          <p className="text-sm text-gray dark:text-gray-lt">SUPER_ADMIN only — assign roles from Spring Boot backend.</p>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {Object.entries(stats).map(([r, c]) => {
          const rr = normalizeRole(r);
          return (
            <div key={r} className="bg-white dark:bg-[#1C1C1C] border border-gray-lt/10 dark:border-white/10 rounded-2xl p-4">
              <p className="text-[10px] font-black uppercase tracking-widest text-gray dark:text-gray-lt">Role</p>
              <div className="mt-2 flex items-center justify-between">
                <span className={clsx("text-[11px] font-black uppercase tracking-widest px-3 py-1 rounded-full border", ROLE_BADGE[rr])}>
                  {rr.replaceAll("_", " ")}
                </span>
                <span className="font-playfair text-2xl font-black text-ink dark:text-white">{c}</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-white dark:bg-[#1C1C1C] border border-gray-lt/10 dark:border-white/10 rounded-2xl overflow-hidden">
        <div className="px-6 py-5 border-b border-gray-lt/10 dark:border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users size={18} className="text-gray dark:text-gray-lt" />
            <h2 className="text-sm font-black uppercase tracking-widest text-ink dark:text-white">Users</h2>
          </div>
          <span className="text-[11px] text-gray dark:text-gray-lt">{users.length}</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px]">
            <thead className="bg-paper-warm/60 dark:bg-black/30 text-[10px] text-gray-lt dark:text-white/50 font-black uppercase tracking-[0.15em]">
              <tr>
                <th className="px-6 py-4 text-left">Name</th>
                <th className="px-6 py-4 text-left">Email</th>
                <th className="px-6 py-4 text-left">Current Role</th>
                <th className="px-6 py-4 text-left">Change Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-white/5">
              {fetching ? (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-sm text-gray dark:text-gray-lt">
                    Loading…
                  </td>
                </tr>
              ) : (
                users.map((u) => {
                  const current = normalizeRole(u.roles?.[0]);
                  return (
                    <tr key={u.id} className="hover:bg-paper-warm/40 dark:hover:bg-white/5 transition-colors">
                      <td className="px-6 py-4 font-bold text-ink dark:text-white">{displayName(u)}</td>
                      <td className="px-6 py-4 text-sm text-gray dark:text-gray-lt">{u.email}</td>
                      <td className="px-6 py-4">
                        <span className={clsx("text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full border", ROLE_BADGE[current])}>
                          {current.replaceAll("_", " ")}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <select
                            className="h-10 rounded-xl border border-gray-lt/20 dark:border-white/10 bg-white dark:bg-[#141414] px-3 text-[13px] text-ink dark:text-white outline-none focus:border-red"
                            value={draftRoles[u.id] || current}
                            onChange={(e) => setDraftRoles((p) => ({ ...p, [u.id]: e.target.value }))}
                          >
                            {(roles.length > 0 ? roles : ["USER", "INTERN", "REPORTER", "SR_REPORTER", "EDITOR", "EDITOR_IN_CHIEF", "ADMIN", "SUPER_ADMIN"]).map((r) => (
                              <option key={r} value={r}>
                                {r.replaceAll("_", " ")}
                              </option>
                            ))}
                          </select>
                          <Button
                            onClick={() => saveRole(u.id)}
                            loading={savingId === u.id}
                            className="h-10 px-4 rounded-xl text-[11px] font-black uppercase tracking-widest !bg-red text-white"
                          >
                            <Save size={16} />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

