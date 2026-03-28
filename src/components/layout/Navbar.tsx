"use client";

import Link from "next/link";
import Image from "next/image";
import { Search, Menu, X } from "lucide-react";
import ThemeToggle from "@/components/ui/ThemeToggle";
import { useState } from "react";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import NotificationBell from "@/components/dashboard/NotificationBell";
import { useAuth } from "@/lib/auth/useAuth";

const navLinks = [
  { name: "Home", href: "/" },
  { name: "India", href: "/category/india" },
  { name: "Politics", href: "/category/politics" },
  { name: "Business", href: "/category/business" },
  { name: "World", href: "/category/world" },
  { name: "Sports", href: "/category/sports" },
  { name: "Tech", href: "/category/tech" },
  { name: "Entertainment", href: "/category/entertainment" },
  { name: "Opinion", href: "/category/opinion" },
];

export default function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const { user, isAuthenticated, logout } = useAuth();

  const roles = user?.roles || ["USER"];
  const isUser = roles.length === 0 || roles.includes("USER");
  const isEditorPlus = roles.some((r) => r === "EDITOR" || r === "EDITOR_IN_CHIEF" || r === "ADMIN" || r === "SUPER_ADMIN");
  const showMyArticles = isAuthenticated && !isUser;
  const showDashboard = isAuthenticated && !isUser;
  const showDashboardMobile = isAuthenticated && isEditorPlus;

  const displayName = `${user?.firstName || ""} ${user?.lastName || ""}`.trim() || user?.email || "User";
  const initials = displayName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((s: string) => s[0]?.toUpperCase())
    .join("");

  return (
    <nav className="sticky top-9 z-40 bg-white dark:bg-[#141414] border-b-[3px] border-red transition-colors duration-300">
      <div className="max-w-[1280px] mx-auto px-6 h-[72px] flex items-center justify-between">
        {/* Logo */}
        <div className="flex flex-col">
          <Link href="/" className="flex flex-col group">
            <h1 className="font-playfair font-black text-3xl leading-tight text-ink dark:text-white">
              Map<span className="text-red">My</span>Times
            </h1>
            <span className="text-[9px] tracking-[0.2em] uppercase text-gray dark:text-gray-lt font-bold">
              Journalism of Integrity
            </span>
          </Link>
        </div>

        {/* Nav Links (Desktop) */}
        <div className="hidden md:flex items-center gap-5 h-full">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.name}
                href={link.href}
                className={clsx(
                  "text-[13px] font-medium h-full flex items-center transition-all relative px-2 rounded-md hover:bg-paper-warm/50 dark:hover:bg-white/5",
                  isActive ? "text-red" : "text-ink dark:text-white/80 hover:text-red dark:hover:text-red"
                )}
              >
                {link.name}
                {isActive && (
                  <span className="absolute bottom-[-3px] left-0 w-full h-[3px] bg-red" />
                )}
              </Link>
            );
          })}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3 sm:gap-4">
          <ThemeToggle />
          <button className="w-9 h-9 flex items-center justify-center rounded-full border border-gray-lt/30 dark:border-white/10 text-ink dark:text-white hover:border-red hover:text-red transition-all">
            <Search size={18} />
          </button>
          {!isAuthenticated ? (
            <>
              <Link
                href="/login"
                className="hidden sm:inline-flex border border-ink dark:border-white/20 text-ink dark:text-white px-4 py-2 rounded-lg text-[13px] font-semibold hover:bg-ink hover:text-white dark:hover:bg-white dark:hover:text-ink transition"
              >
                Login
              </Link>
              <button className="hidden sm:block bg-red text-white px-5 py-2.5 rounded-lg text-[12.5px] font-bold uppercase tracking-widest hover:bg-red-dark transition-all shadow-lg shadow-red/20">
                Subscribe
              </button>
            </>
          ) : (
            <>
              <NotificationBell />
              <div className="relative group hidden sm:block">
                <div className="w-9 h-9 rounded-full border-2 border-red cursor-pointer overflow-hidden flex items-center justify-center bg-paper-warm dark:bg-[#1C1C1C]">
                  {user?.profileImageUrl ? (
                    <Image src={user.profileImageUrl} alt="Avatar" width={36} height={36} className="w-9 h-9 object-cover" />
                  ) : (
                    <span className="w-9 h-9 rounded-full bg-red text-white flex items-center justify-center text-[12px] font-black">
                      {initials || "U"}
                    </span>
                  )}
                </div>

                <div className="absolute right-0 top-12 w-[200px] bg-white dark:bg-[#1C1C1C] border border-gray-100 dark:border-white/10 rounded-xl shadow-lg z-50 hidden group-hover:block overflow-hidden">
                  <div className="px-4 py-3 border-b border-gray-100 dark:border-white/10">
                    <p className="text-[12px] font-black text-ink dark:text-white line-clamp-1">{displayName}</p>
                    <p className="text-[11px] text-gray dark:text-gray-lt line-clamp-1">{user?.email}</p>
                  </div>

                  <div className="py-2">
                    <Link href="/profile" className="block px-4 py-2.5 text-[13px] text-ink dark:text-white hover:bg-paper-warm/40 dark:hover:bg-white/5 transition-colors">
                      👤 My Profile
                    </Link>
                    {showMyArticles && (
                      <Link href="/dashboard/articles" className="block px-4 py-2.5 text-[13px] text-ink dark:text-white hover:bg-paper-warm/40 dark:hover:bg-white/5 transition-colors">
                        📰 My Articles
                      </Link>
                    )}
                    <Link href="/profile/saved" className="block px-4 py-2.5 text-[13px] text-ink dark:text-white hover:bg-paper-warm/40 dark:hover:bg-white/5 transition-colors">
                      🔖 Saved Articles
                    </Link>
                    {showDashboard && (
                      <Link href="/dashboard" className="block px-4 py-2.5 text-[13px] text-ink dark:text-white hover:bg-paper-warm/40 dark:hover:bg-white/5 transition-colors">
                        ⚙️ Dashboard
                      </Link>
                    )}
                    <div className="my-2 border-t border-gray-100 dark:border-white/10" />
                    <button
                      onClick={logout}
                      className="w-full text-left px-4 py-2.5 text-[13px] text-red hover:bg-red/5 transition-colors"
                    >
                      🚪 Logout
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}
          <button 
            className="md:hidden p-2 text-ink dark:text-white"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-ink border-t border-white/10 py-6 px-6 flex flex-col gap-4 shadow-2xl animate-in slide-in-from-top duration-300">
          {!isAuthenticated ? (
            <div className="space-y-3">
              <Link
                href="/login"
                onClick={() => setIsMobileMenuOpen(false)}
                className="w-full block text-center border border-white text-white rounded-lg py-3 text-[13px] font-semibold"
              >
                Login
              </Link>
              <Link
                href="/register"
                onClick={() => setIsMobileMenuOpen(false)}
                className="w-full block text-center bg-red text-white rounded-lg py-3 text-[13px] font-semibold"
              >
                Register
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center gap-3 px-4 py-3 border-b border-white/10">
                <div className="w-10 h-10 rounded-full border-2 border-red overflow-hidden flex items-center justify-center bg-white/10">
                  {user?.profileImageUrl ? (
                    <Image src={user.profileImageUrl} alt="Avatar" width={40} height={40} className="w-10 h-10 object-cover" />
                  ) : (
                    <span className="w-10 h-10 rounded-full bg-red text-white flex items-center justify-center text-[13px] font-black">
                      {initials || "U"}
                    </span>
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-white font-semibold truncate">{displayName}</p>
                  <span className={clsx(
                    "inline-flex mt-1 text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full border",
                    isEditorPlus
                      ? "bg-amber-500/15 text-amber-300 border-amber-500/20"
                      : showMyArticles
                        ? "bg-blue-500/15 text-blue-300 border-blue-500/20"
                        : "bg-white/10 text-white/70 border-white/10"
                  )}>
                    {(roles?.[0] || "USER").toString().replaceAll("_", " ")}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <Link href="/profile" onClick={() => setIsMobileMenuOpen(false)} className="block px-4 py-2 text-white/90 hover:text-white hover:bg-white/5 rounded-lg transition-colors">
                  My Profile
                </Link>
                <Link href="/profile/saved" onClick={() => setIsMobileMenuOpen(false)} className="block px-4 py-2 text-white/90 hover:text-white hover:bg-white/5 rounded-lg transition-colors">
                  Saved Articles
                </Link>
                {showMyArticles && (
                  <Link href="/dashboard/articles" onClick={() => setIsMobileMenuOpen(false)} className="block px-4 py-2 text-white/90 hover:text-white hover:bg-white/5 rounded-lg transition-colors">
                    My Articles
                  </Link>
                )}
                {showDashboardMobile && (
                  <Link href="/dashboard" onClick={() => setIsMobileMenuOpen(false)} className="block px-4 py-2 text-white/90 hover:text-white hover:bg-white/5 rounded-lg transition-colors">
                    Dashboard
                  </Link>
                )}
              </div>

              <button
                onClick={async () => {
                  await logout();
                }}
                className="text-left px-4 py-2 text-red/70 hover:text-red text-[13px]"
              >
                Logout 🚪
              </button>
            </div>
          )}

          <div className="pt-2">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className="text-base font-bold text-white/90 hover:text-white transition-colors flex items-center justify-between group px-4 py-2 rounded-lg hover:bg-white/5"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                {link.name}
                <div className="w-1.5 h-1.5 rounded-full bg-red opacity-0 group-hover:opacity-100 transition-opacity" />
              </Link>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
}
