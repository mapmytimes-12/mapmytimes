"use client";

import { format } from "date-fns";
import { Youtube, Instagram, MessageCircle } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";
import { useAuth } from "@/lib/auth/useAuth";

export default function TopBar() {
  const currentDate = useMemo(() => format(new Date(), "EEEE, MMMM d, yyyy"), []);
  const { user, isAuthenticated } = useAuth();
  const firstName = (user?.firstName || user?.email || "User").split(" ").filter(Boolean)[0] || "User";

  return (
    <div className="bg-[#EDE9E0] dark:bg-[#181818] border-b border-transparent dark:border-white/10 px-6 flex justify-between h-9 items-center text-[11.5px] text-gray dark:text-white/50 transition-colors duration-300">
      {/* Left */}
      <div className="flex items-center gap-4">
        <span>{currentDate}</span>
        <span className="flex items-center gap-1.5">
          Chhindwara 28°C <span className="text-[14px]">⛅</span>
        </span>
      </div>

      {/* Right */}
      <div className="flex items-center gap-6">
        <div className="flex gap-2">
          <Link href="/" className="hover:text-red transition-colors">English</Link>
          <span className="text-gray-300 dark:text-white/10">/</span>
          <Link href="/hindi" className="hover:text-red transition-colors">हिंदी</Link>
        </div>

        {isAuthenticated ? (
          <span className="text-[11px] font-bold text-gray dark:text-white/50">
            Welcome, {firstName}
          </span>
        ) : (
          <>
            <div className="flex items-center gap-2.5">
              <Link
                href="#"
                className="w-6 h-6 rounded-full bg-ink dark:bg-white/10 text-white flex items-center justify-center hover:bg-red transition-colors"
              >
                <Youtube size={12} fill="currentColor" />
              </Link>
              <Link
                href="#"
                className="w-6 h-6 rounded-full bg-ink dark:bg-white/10 text-white flex items-center justify-center hover:bg-red transition-colors"
              >
                <Instagram size={12} />
              </Link>
              <Link
                href="#"
                className="w-6 h-6 rounded-full bg-ink dark:bg-white/10 text-white flex items-center justify-center hover:bg-red transition-colors font-bold"
              >
                <span className="text-[10px]">X</span>
              </Link>
              <Link
                href="#"
                className="w-6 h-6 rounded-full bg-ink dark:bg-white/10 text-white flex items-center justify-center hover:bg-red transition-colors"
              >
                <MessageCircle size={12} fill="currentColor" />
              </Link>
            </div>
            <Link href="/login" className="text-[11px] font-bold hover:text-red transition-colors">
              Login
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
