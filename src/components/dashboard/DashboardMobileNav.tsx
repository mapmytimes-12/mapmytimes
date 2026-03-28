"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  Home,
  FileText,
  Plus,
  Clock,
  Settings
} from "lucide-react";
import clsx from "clsx";
import { useAuth } from "@/components/auth/AuthProvider";
import { normalizeRole } from "@/lib/role";
import type { Role } from "@/types";

export default function DashboardMobileNav() {
  const pathname = usePathname();
  const { user } = useAuth();
  const role = normalizeRole(user?.role);

  const navItems: Array<{ name: string; href: string; icon: any; roles: Role[] }> = [
    { name: "Home", href: "/dashboard", icon: Home, roles: ['INTERN','REPORTER','SR_REPORTER','EDITOR','EDITOR_IN_CHIEF','ADMIN','SUPER_ADMIN'] },
    { name: "Articles", href: "/dashboard/articles", icon: FileText, roles: ['INTERN','REPORTER','SR_REPORTER','EDITOR','EDITOR_IN_CHIEF','ADMIN','SUPER_ADMIN'] },
    { name: "New", href: "/dashboard/articles/new", icon: Plus, roles: ['INTERN','REPORTER','SR_REPORTER','EDITOR','EDITOR_IN_CHIEF','ADMIN','SUPER_ADMIN'] },
    { name: "Review", href: "/dashboard/review", icon: Clock, roles: ['EDITOR','EDITOR_IN_CHIEF','ADMIN','SUPER_ADMIN'] },
    { name: "Settings", href: "/dashboard/settings", icon: Settings, roles: ['ADMIN','SUPER_ADMIN','EDITOR','EDITOR_IN_CHIEF'] },
  ];

  const items = navItems.filter((i) => i.roles.includes(role)).slice(0, 5);

  return (
    <nav className="md:hidden fixed bottom-0 left-0 w-full bg-white dark:bg-[#1C1C1C] border-t border-gray-lt/20 dark:border-white/10 flex justify-around py-2 z-[60] shadow-[0_-4px_10px_rgba(0,0,0,0.05)]">
      {items.map((item) => {
        const isActive = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
        return (
          <Link
            key={item.name}
            href={item.href}
            className={clsx(
              "flex flex-col items-center gap-1 transition-all duration-300 px-3",
              isActive ? "text-red scale-110" : "text-gray-lt hover:text-ink dark:hover:text-white"
            )}
          >
            <item.icon size={20} strokeWidth={isActive ? 2.5 : 2} />
            <span className={clsx(
              "text-[10px] font-bold uppercase tracking-wider",
              isActive ? "opacity-100" : "opacity-60"
            )}>
              {item.name}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
