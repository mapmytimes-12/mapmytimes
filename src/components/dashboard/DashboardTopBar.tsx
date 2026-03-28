"use client";

import { Search, ChevronDown } from "lucide-react";
import { useAuth } from "@/lib/auth/useAuth";
import NotificationBell from "@/components/dashboard/NotificationBell";

export default function DashboardTopBar() {
  const { user, loading } = useAuth();
  const name = `${user?.firstName || ""} ${user?.lastName || ""}`.trim() || user?.email || "User";
  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase())
    .join("");

  return (
    <header className="bg-white dark:bg-[#141414] border-b border-gray-lt/20 dark:border-white/10 px-6 h-14 flex items-center justify-between sticky top-0 z-30 transition-colors duration-300">
      <div className="flex items-center gap-4">
        <h2 className="text-[15px] font-bold text-ink dark:text-white">
          {loading ? "Loading…" : `Good morning, ${name.split(" ")[0]}`}
        </h2>
      </div>

      <div className="flex items-center gap-6">
        {/* Search */}
        <div className="relative group hidden md:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-lt group-focus-within:text-red transition-colors" size={16} />
          <input 
            type="text" 
            placeholder="Search articles..."
            className="bg-paper-warm dark:bg-[#1C1C1C] rounded-lg pl-9 pr-4 py-1.5 text-[13px] w-48 focus:w-64 focus:bg-white dark:focus:bg-[#1C1C1C] border border-transparent dark:border-white/10 focus:border-red outline-none transition-all text-ink dark:text-white"
          />
        </div>

        {/* Notifications */}
        <NotificationBell />

        {/* User Profile Dropdown */}
        <button className="flex items-center gap-2 group">
          <div className="w-8 h-8 rounded-full bg-paper dark:bg-white/5 flex items-center justify-center text-red font-bold text-xs border border-gray-lt/20 dark:border-white/10 group-hover:border-red transition-all">
            {loading ? "" : initials}
          </div>
          <ChevronDown size={14} className="text-gray dark:text-gray-lt group-hover:text-ink dark:group-hover:text-white transition-colors" />
        </button>
      </div>
    </header>
  );
}
