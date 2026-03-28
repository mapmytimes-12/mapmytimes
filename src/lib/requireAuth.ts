"use client";

import type { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";
import { createClient } from "@/utils/supabase/client";

export async function requireAuth(router: AppRouterInstance, currentPath: string) {
  const supabase = createClient();
  const { data } = await supabase.auth.getSession();
  if (!data.session) {
    router.push(`/login?redirect=${encodeURIComponent(currentPath)}`);
    return false;
  }
  return true;
}
