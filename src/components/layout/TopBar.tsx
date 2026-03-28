"use client";

import { format } from "date-fns";
import { Youtube, Instagram, MessageCircle } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/utils/supabase/client";

export default function TopBar() {
  const currentDate = useMemo(() => format(new Date(), "EEEE, MMMM d, yyyy"), []);
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<{ name: string | null } | null>(null);

  useEffect(() => {
    const supabase = createClient();
    let isActive = true;

    const load = async () => {
      const { data } = await supabase.auth.getSession();
      const u = data.session?.user ?? null;
      if (!isActive) return;
      setUser(u);
      if (!u) {
        setProfile(null);
        return;
      }
      const { data: p } = await (supabase.from("users") as any)
        .select("name")
        .eq("id", u.id)
        .maybeSingle();
      if (!isActive) return;
      setProfile({ name: p?.name ?? null });
    };

    load();
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const u = session?.user ?? null;
      setUser(u);
      if (!u) setProfile(null);
      else {
        (supabase.from("users") as any)
          .select("name")
          .eq("id", u.id)
          .maybeSingle()
          .then(({ data: p }: any) => setProfile({ name: p?.name ?? null }));
      }
    });

    return () => {
      isActive = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const firstName =
    (profile?.name || user?.user_metadata?.full_name || user?.email || "User")
      .split(" ")
      .filter(Boolean)[0] || "User";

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

        {user ? (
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
