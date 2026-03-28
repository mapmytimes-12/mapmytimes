"use client";

import { useState } from "react";
import { KeyRound, Settings } from "lucide-react";
import Button from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { changePassword } from "@/lib/api/authApi";

export default function DashboardSettingsPage() {
  const { showToast } = useToast();
  const [saving, setSaving] = useState(false);
  const [passwords, setPasswords] = useState({ current: "", next: "", confirm: "" });

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwords.next !== passwords.confirm) {
      showToast("New passwords do not match", "error");
      return;
    }
    setSaving(true);
    try {
      await changePassword({
        currentPassword: passwords.current,
        newPassword: passwords.next,
        confirmPassword: passwords.confirm,
      });
      showToast("Password changed successfully", "success");
      setPasswords({ current: "", next: "", confirm: "" });
    } catch (error: any) {
      showToast(error?.response?.data?.message || error.message || "Failed to change password", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-[900px] mx-auto space-y-8">
      <div className="flex items-center gap-3">
        <Settings className="text-red" size={22} />
        <h1 className="font-playfair text-2xl font-black text-ink dark:text-white">Settings</h1>
      </div>

      <div className="bg-white dark:bg-[#1C1C1C] border border-gray-lt/10 dark:border-white/10 rounded-2xl p-6 space-y-5">
        <div className="flex items-center gap-2">
          <KeyRound size={18} className="text-gray dark:text-gray-lt" />
          <h2 className="text-sm font-black uppercase tracking-widest text-ink dark:text-white">Change Password</h2>
        </div>

        <form onSubmit={handleChangePassword} className="space-y-4">
          <input
            type="password"
            value={passwords.current}
            onChange={(e) => setPasswords((p) => ({ ...p, current: e.target.value }))}
            placeholder="Current password"
            className="w-full h-12 rounded-xl bg-paper dark:bg-[#141414] border border-gray-lt/20 dark:border-white/10 px-4 text-sm outline-none focus:border-red dark:text-white"
          />
          <input
            type="password"
            value={passwords.next}
            onChange={(e) => setPasswords((p) => ({ ...p, next: e.target.value }))}
            placeholder="New password"
            className="w-full h-12 rounded-xl bg-paper dark:bg-[#141414] border border-gray-lt/20 dark:border-white/10 px-4 text-sm outline-none focus:border-red dark:text-white"
          />
          <input
            type="password"
            value={passwords.confirm}
            onChange={(e) => setPasswords((p) => ({ ...p, confirm: e.target.value }))}
            placeholder="Confirm new password"
            className="w-full h-12 rounded-xl bg-paper dark:bg-[#141414] border border-gray-lt/20 dark:border-white/10 px-4 text-sm outline-none focus:border-red dark:text-white"
          />

          <Button
            type="submit"
            loading={saving}
            className="h-12 px-6 rounded-xl text-[11px] font-black uppercase tracking-widest !bg-red text-white"
          >
            Update Password
          </Button>
        </form>
      </div>
    </div>
  );
}

