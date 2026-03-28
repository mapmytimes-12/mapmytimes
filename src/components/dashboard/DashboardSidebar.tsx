"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  LayoutDashboard,
  FileText,
  Plus,
  Clock,
  CheckCircle,
  Send,
  BarChart2,
  Users,
  Image as ImageIcon,
  MessageSquare,
  UserCog,
  Shield,
  Settings,
  LogOut
} from "lucide-react";
import clsx from "clsx";
import { useAuth } from "@/components/auth/AuthProvider";
import { normalizeRole } from "@/lib/role";
import type { Role } from "@/types";
import { createClient } from "@/utils/supabase/client";

const navItems: Array<{
  label: string;
  icon: any;
  href: string;
  roles: Role[];
}> = [
  { label: 'Dashboard', icon: LayoutDashboard, href: '/dashboard', roles: ['INTERN','REPORTER','SR_REPORTER','EDITOR','EDITOR_IN_CHIEF','ADMIN','SUPER_ADMIN'] },
  { label:'My Articles', icon: FileText, href:'/dashboard/articles', roles:['INTERN','REPORTER','SR_REPORTER','EDITOR','EDITOR_IN_CHIEF','ADMIN','SUPER_ADMIN'] },
  { label:'New Article', icon: Plus, href:'/dashboard/articles/new', roles:['INTERN','REPORTER','SR_REPORTER','EDITOR','EDITOR_IN_CHIEF','ADMIN','SUPER_ADMIN'] },
  { label:'Review Queue', icon: Clock, href:'/dashboard/review', roles:['EDITOR','EDITOR_IN_CHIEF','ADMIN','SUPER_ADMIN'] },
  { label:'Final Approval', icon: CheckCircle, href:'/dashboard/approval', roles:['EDITOR_IN_CHIEF','SUPER_ADMIN'] },
  { label:'Assign Stories', icon: Send, href:'/dashboard/assign', roles:['SR_REPORTER','EDITOR','EDITOR_IN_CHIEF','ADMIN','SUPER_ADMIN'] },
  { label:'Analytics', icon: BarChart2, href:'/dashboard/analytics', roles:['EDITOR','EDITOR_IN_CHIEF','ADMIN','SUPER_ADMIN'] },
  { label:'Team', icon: Users, href:'/dashboard/team', roles:['EDITOR','EDITOR_IN_CHIEF','ADMIN','SUPER_ADMIN'] },
  { label:'Media Library', icon: ImageIcon, href:'/dashboard/media', roles:['REPORTER','SR_REPORTER','EDITOR','EDITOR_IN_CHIEF','ADMIN','SUPER_ADMIN'] },
  { label:'Comments', icon: MessageSquare, href:'/dashboard/comments', roles:['EDITOR','EDITOR_IN_CHIEF','ADMIN','SUPER_ADMIN'] },
  { label:'User Management', icon: UserCog, href:'/dashboard/users', roles:['ADMIN','SUPER_ADMIN'] },
  { label:'Role Assignment', icon: Shield, href:'/dashboard/roles', roles:['SUPER_ADMIN'] },
  { label:'System Settings', icon: Settings, href:'/dashboard/settings', roles:['ADMIN','SUPER_ADMIN'] },
];

const ROLE_BADGE: Record<Role, { label: string; className: string }> = {
  INTERN: { label: "Intern", className: "bg-green-500/15 text-green-300 border-green-500/20" },
  REPORTER: { label: "Reporter", className: "bg-blue-500/15 text-blue-300 border-blue-500/20" },
  SR_REPORTER: { label: "Sr Reporter", className: "bg-purple-500/15 text-purple-300 border-purple-500/20" },
  EDITOR: { label: "Editor", className: "bg-amber-500/15 text-amber-300 border-amber-500/20" },
  EDITOR_IN_CHIEF: { label: "Editor-in-Chief", className: "bg-orange-500/15 text-orange-300 border-orange-500/20" },
  ADMIN: { label: "Admin", className: "bg-red/20 text-red border-red/30" },
  SUPER_ADMIN: { label: "Super Admin", className: "bg-gold/20 text-gold border-gold/30" },
};

export default function DashboardSidebar() {
  const pathname = usePathname();
  const { user, loading } = useAuth();
  const role = normalizeRole(user?.role);
  const items = navItems.filter((item) => item.roles.includes(role));
  const initials = (user?.name || user?.email || "U")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase())
    .join("");

  const logout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    window.location.href = "/";
  };

  return (
    <aside className="hidden md:flex w-64 bg-ink flex-shrink-0 flex-col overflow-y-auto">
      {/* Top: Logo */}
      <div className="px-5 py-5 border-b border-white/10 flex items-center justify-between">
        <Link href="/" className="flex flex-col">
          <h1 className="font-playfair font-black text-xl text-white leading-tight">
            Map<span className="text-red">My</span>Times
          </h1>
        </Link>
        <span className="bg-gold/20 text-gold text-[10px] font-bold tracking-widest uppercase px-2 py-0.5 rounded">
          Newsroom
        </span>
      </div>

      {/* User Section */}
      <div className="px-5 py-6 flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-red/20 border border-red/30 flex items-center justify-center text-red font-bold">
          {loading ? "" : initials}
        </div>
        <div className="flex flex-col min-w-0">
          <span className="text-white text-sm font-bold truncate">
            {loading ? "Loading…" : (user?.name || user?.email || "User")}
          </span>
          <span className={clsx(
            "text-[10px] font-bold rounded-full px-2 py-0.5 w-fit mt-0.5 uppercase tracking-wider border",
            ROLE_BADGE[role].className
          )}>
            {ROLE_BADGE[role].label}
          </span>
        </div>
      </div>

      <nav className="flex-1 pb-10 px-3">
        <div className="space-y-1">
          {items.map((item) => {
            const isActive = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={clsx(
                  "px-3 py-2.5 flex items-center gap-3 text-[13px] font-medium transition-all group rounded-lg",
                  isActive
                    ? "bg-red text-white shadow-lg shadow-red/20"
                    : "text-white/70 hover:text-white hover:bg-white/5"
                )}
              >
                <item.icon size={18} className={clsx(isActive ? "text-white" : "text-white/40 group-hover:text-white/80")} />
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>

      <div className="px-4 pb-5">
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] font-medium text-white/70 hover:text-white hover:bg-white/5 transition-all"
        >
          <LogOut size={18} className="text-white/40" />
          Logout
        </button>
      </div>
    </aside>
  );
}
