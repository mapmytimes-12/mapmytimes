"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Users } from "lucide-react";
import { useToast } from "@/components/ui/Toast";
import Button from "@/components/ui/Button";
import { getAllUsers } from "@/lib/api/adminApi";

type ApiUser = {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  roles?: string[];
};

export default function TeamManagementPage() {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<ApiUser[]>([]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAllUsers(0, 50);
      setUsers((res?.content || res?.users || res || []) as ApiUser[]);
    } catch (e: any) {
      showToast(e?.response?.data?.message || e.message || "Failed to load team", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Users className="text-red" size={22} />
          <h1 className="font-playfair text-2xl font-black text-ink dark:text-white">Team</h1>
        </div>
        <Link href="/dashboard/roles">
          <Button className="h-10 px-4 rounded-xl text-[11px] font-black uppercase tracking-widest !bg-red text-white">
            Manage Roles
          </Button>
        </Link>
      </div>

      <div className="bg-white dark:bg-[#1C1C1C] border border-gray-lt/10 dark:border-white/10 rounded-2xl overflow-hidden">
        {loading ? (
          <div className="p-8 text-sm text-gray dark:text-gray-lt">Loading…</div>
        ) : users.length === 0 ? (
          <div className="p-10 text-center text-sm text-gray dark:text-gray-lt">No users.</div>
        ) : (
          <div className="divide-y divide-gray-100 dark:divide-white/5">
            {users.map((u) => (
              <div key={u.id} className="p-6 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="font-bold text-ink dark:text-white truncate">
                    {`${u.firstName || ""} ${u.lastName || ""}`.trim() || u.email}
                  </p>
                  <p className="text-[12px] text-gray dark:text-gray-lt truncate">{u.email}</p>
                </div>
                <span className="text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full border border-gray-lt/20 dark:border-white/10 text-gray dark:text-white/60">
                  {(u.roles?.[0] || "USER").replaceAll("_", " ")}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

