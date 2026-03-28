"use client";

import type { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";

export async function requireAuth(router: AppRouterInstance, currentPath: string) {
  const token = typeof window !== "undefined" ? window.localStorage.getItem("mmt_access_token") : null;
  if (!token) {
    router.push(`/login?redirect=${encodeURIComponent(currentPath)}`);
    return false;
  }
  return true;
}
