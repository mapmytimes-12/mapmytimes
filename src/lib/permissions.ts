"use client";

import { Permission, Role } from "@/types";
import { normalizeRole } from "@/lib/role";
import { useAuth } from "@/lib/auth/useAuth";

export const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  USER: [],
  INTERN: ['article:create', 'article:edit_own', 'article:submit_review'],
  REPORTER: ['article:create', 'article:edit_own', 'article:edit_own_published', 'article:submit_review'],
  SR_REPORTER: ['article:create', 'article:edit_own', 'article:submit_review', 'story:assign', 'user:view'],
  EDITOR: ['article:create', 'article:edit_any', 'article:approve', 'article:reject', 'article:request_revision', 'article:publish', 'user:view', 'user:manage'],
  EDITOR_IN_CHIEF: [
    'article:create',
    'article:edit_any',
    'article:approve',
    'article:reject',
    'article:request_revision',
    'article:final_approve',
    'article:override',
    'article:publish',
    'article:delete',
    'story:assign',
    'user:view',
    'user:manage',
  ],
  ADMIN: [
    'article:create',
    'article:edit_own',
    'article:edit_own_published',
    'article:edit_any',
    'article:submit_review',
    'article:approve',
    'article:reject',
    'article:request_revision',
    'article:final_approve',
    'article:override',
    'article:publish',
    'article:delete',
    'story:assign',
    'user:view',
    'user:manage',
    'system:settings',
  ],
  SUPER_ADMIN: [
    'article:create',
    'article:edit_own',
    'article:edit_own_published',
    'article:edit_any',
    'article:submit_review',
    'article:approve',
    'article:reject',
    'article:request_revision',
    'article:final_approve',
    'article:override',
    'article:publish',
    'article:delete',
    'story:assign',
    'user:view',
    'user:manage',
    'system:settings',
    'user:assign_role',
  ],
};

export function hasPermission(role: Role | null | undefined, permission: Permission) {
  const r = normalizeRole(role);
  return ROLE_PERMISSIONS[r]?.includes(permission) ?? false;
}

export function usePermission(permission: Permission) {
  const { user } = useAuth();
  const role = normalizeRole(user?.roles?.[0]);
  return hasPermission(role ?? null, permission);
}
