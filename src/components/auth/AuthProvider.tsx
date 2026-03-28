"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { User as SupabaseUser } from "@supabase/supabase-js";

import { createClient } from "@/utils/supabase/client";
import { Role, User } from "@/types";
import { normalizeRole } from "@/lib/role";

type AuthState = {
  loading: boolean;
  user: (User & { supabaseUser?: SupabaseUser }) | null;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const supabase = useMemo(() => createClient(), []);
  const [state, setState] = useState<AuthState>({ loading: true, user: null });

  useEffect(() => {
    let isActive = true;

    const load = async () => {
      setState((prev) => ({ ...prev, loading: true }));

      const { data: { user: supabaseUser } } = await supabase.auth.getUser();
      if (!supabaseUser) {
        if (isActive) setState({ loading: false, user: null });
        return;
      }

      const { data } = await supabase
        .from("users")
        .select("id, name, email, role, avatar_url, bio, social_links, notifications_pref, created_at")
        .eq("id", supabaseUser.id)
        .maybeSingle() as { data: any | null };

      const role: Role = normalizeRole(data?.role ?? supabaseUser.user_metadata?.role);

      const appUser: User & { supabaseUser?: SupabaseUser } = {
        id: supabaseUser.id,
        name: data?.name ?? supabaseUser.user_metadata?.name ?? null,
        email: data?.email ?? supabaseUser.email ?? null,
        role,
        avatarUrl: data?.avatar_url ?? null,
        bio: data?.bio ?? null,
        socialLinks: data?.social_links ?? null,
        notificationsPref: data?.notifications_pref ?? null,
        createdAt: data?.created_at ?? new Date().toISOString(),
        supabaseUser,
      };

      if (isActive) setState({ loading: false, user: appUser });
    };

    load();

    const { data: sub } = supabase.auth.onAuthStateChange(() => {
      load();
    });

    return () => {
      isActive = false;
      sub.subscription.unsubscribe();
    };
  }, [supabase]);

  return <AuthContext.Provider value={state}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    return { loading: false, user: null };
  }
  return ctx;
}
