import { Role } from "@/types";

export function normalizeRole(role: unknown): Role {
  if (!role) return "INTERN";
  if (typeof role !== "string") return "INTERN";

  const r = role.trim();
  const upper = r.toUpperCase();
  if (
    upper === "INTERN" ||
    upper === "REPORTER" ||
    upper === "SR_REPORTER" ||
    upper === "EDITOR" ||
    upper === "EDITOR_IN_CHIEF" ||
    upper === "ADMIN" ||
    upper === "SUPER_ADMIN"
  ) {
    return upper as Role;
  }

  const lower = r.toLowerCase();
  if (lower === "journalist") return "REPORTER";
  if (lower === "editor") return "EDITOR";
  if (lower === "admin") return "ADMIN";
  if (lower === "reader") return "INTERN";
  if (lower === "super_admin" || lower === "superadmin") return "SUPER_ADMIN";

  return "INTERN";
}

