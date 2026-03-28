"use client";

import { createClient } from "@/utils/supabase/client";
import type { ArticleStatus, Database, Role } from "@/types";
import { normalizeRole } from "@/lib/role";

type StatusHistoryEntry = {
  status: ArticleStatus;
  at: string;
  by?: string;
  note?: string;
};

function appendHistory(existing: any, entry: StatusHistoryEntry) {
  const prev = Array.isArray(existing) ? existing : [];
  return [...prev, entry];
}

async function logAudit(params: {
  userId: string;
  action: string;
  targetType: string;
  targetId?: string | null;
  metadata?: any;
}) {
  const supabase = createClient();
  await (supabase.from("audit_log") as any).insert({
    user_id: params.userId,
    action: params.action,
    target_type: params.targetType,
    target_id: params.targetId ?? null,
    metadata: params.metadata ?? {},
    created_at: new Date().toISOString(),
  });
}

async function notify(params: {
  userId: string;
  title: string;
  message: string;
  type:
    | "article_submitted"
    | "article_approved"
    | "article_rejected"
    | "revision_requested"
    | "story_assigned"
    | "article_published"
    | "role_changed";
  articleId?: string | null;
}) {
  const supabase = createClient();
  await (supabase.from("notifications") as any).insert({
    user_id: params.userId,
    title: params.title,
    message: params.message,
    type: params.type,
    article_id: params.articleId ?? null,
    read: false,
    created_at: new Date().toISOString(),
  });
}

async function getCurrentUser() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  return user;
}

async function getUserRole(userId: string): Promise<Role> {
  const supabase = createClient();
  const { data } = await supabase
    .from("users")
    .select("role")
    .eq("id", userId)
    .maybeSingle() as { data: { role: Role | null } | null };
  return normalizeRole(data?.role);
}

async function getArticleRow(articleId: string) {
  const supabase = createClient();
  const { data, error } = await (supabase.from("articles") as any)
    .select("id, title, status, status_history, author_id, review_notes, reviewed_by")
    .eq("id", articleId)
    .maybeSingle();
  if (error) throw error;
  return data as (Database["public"]["Tables"]["articles"]["Row"] | null);
}

async function getAuthorUserId(authorId: string | null) {
  if (!authorId) return null;
  const supabase = createClient();
  const { data } = await supabase
    .from("authors")
    .select("user_id")
    .eq("id", authorId)
    .maybeSingle() as { data: { user_id: string | null } | null };
  return data?.user_id ?? null;
}

export async function submitForReview(articleId: string) {
  const user = await getCurrentUser();
  if (!user) throw new Error("Not authenticated");

  const row = await getArticleRow(articleId);
  if (!row) throw new Error("Article not found");

  const supabase = createClient();
  const nextHistory = appendHistory(row.status_history, { status: "review", at: new Date().toISOString(), by: user.id });

  const { error } = await (supabase.from("articles") as any)
    .update({
      status: "review",
      status_history: nextHistory,
    })
    .eq("id", articleId);
  if (error) throw error;

  const authorUserId = await getAuthorUserId(row.author_id);
  if (authorUserId) {
    await notify({
      userId: authorUserId,
      title: "Article Submitted",
      message: `Your article “${row.title}” was submitted for review.`,
      type: "article_submitted",
      articleId,
    });
  }

  await logAudit({ userId: user.id, action: "article_submitted", targetType: "article", targetId: articleId });
}

export async function approveArticle(articleId: string, editorId: string, note?: string, options?: { publishNow?: boolean; scheduledAt?: string | null }) {
  const supabase = createClient();
  const row = await getArticleRow(articleId);
  if (!row) throw new Error("Article not found");

  const nextStatus: ArticleStatus = "approved";
  const nextHistory = appendHistory(row.status_history, { status: nextStatus, at: new Date().toISOString(), by: editorId, note });

  const update: Database["public"]["Tables"]["articles"]["Update"] = {
    status: nextStatus,
    status_history: nextHistory as any,
    reviewed_by: editorId,
    reviewed_at: new Date().toISOString(),
    review_notes: note || null,
  };

  if (options?.publishNow) {
    update.published_at = new Date().toISOString();
  }
  if (options?.scheduledAt) {
    update.status = "scheduled";
    update.published_at = options.scheduledAt;
  }

  const { error } = await (supabase.from("articles") as any).update(update).eq("id", articleId);
  if (error) throw error;

  const authorUserId = await getAuthorUserId(row.author_id);
  if (authorUserId) {
    await notify({
      userId: authorUserId,
      title: "Article Approved",
      message: `Your article “${row.title}” has been approved by an editor.`,
      type: "article_approved",
      articleId,
    });
  }

  await logAudit({ userId: editorId, action: "article_approved", targetType: "article", targetId: articleId, metadata: { note } });
}

export async function rejectArticle(articleId: string, editorId: string, reason: string) {
  const supabase = createClient();
  const row = await getArticleRow(articleId);
  if (!row) throw new Error("Article not found");

  const nextHistory = appendHistory(row.status_history, { status: "rejected", at: new Date().toISOString(), by: editorId, note: reason });

  const { error } = await (supabase.from("articles") as any)
    .update({
      status: "rejected",
      status_history: nextHistory,
      reviewed_by: editorId,
      reviewed_at: new Date().toISOString(),
      review_notes: reason,
    })
    .eq("id", articleId);
  if (error) throw error;

  const authorUserId = await getAuthorUserId(row.author_id);
  if (authorUserId) {
    await notify({
      userId: authorUserId,
      title: "Article Rejected",
      message: `Your article “${row.title}” was rejected. Reason: ${reason}`,
      type: "article_rejected",
      articleId,
    });
  }

  await logAudit({ userId: editorId, action: "article_rejected", targetType: "article", targetId: articleId, metadata: { reason } });
}

export async function requestRevision(articleId: string, editorId: string, notes: string) {
  const supabase = createClient();
  const row = await getArticleRow(articleId);
  if (!row) throw new Error("Article not found");

  const nextHistory = appendHistory(row.status_history, { status: "revision_requested", at: new Date().toISOString(), by: editorId, note: notes });

  const { error } = await (supabase.from("articles") as any)
    .update({
      status: "revision_requested",
      status_history: nextHistory,
      reviewed_by: editorId,
      reviewed_at: new Date().toISOString(),
      review_notes: notes,
    })
    .eq("id", articleId);
  if (error) throw error;

  await (supabase.from("article_comments") as any).insert({
    article_id: articleId,
    user_id: editorId,
    content: notes,
    type: "revision",
    created_at: new Date().toISOString(),
    is_resolved: false,
  });

  const authorUserId = await getAuthorUserId(row.author_id);
  if (authorUserId) {
    await notify({
      userId: authorUserId,
      title: "Revision Requested",
      message: `Revision requested for “${row.title}”. Please review the notes and re-submit.`,
      type: "revision_requested",
      articleId,
    });
  }

  await logAudit({ userId: editorId, action: "revision_requested", targetType: "article", targetId: articleId });
}

export async function finalApprove(articleId: string, eicId: string) {
  const supabase = createClient();
  const row = await getArticleRow(articleId);
  if (!row) throw new Error("Article not found");

  const nextHistory = appendHistory(row.status_history, { status: "published", at: new Date().toISOString(), by: eicId });

  const { error } = await (supabase.from("articles") as any)
    .update({
      status: "published",
      status_history: nextHistory,
      reviewed_by: eicId,
      reviewed_at: new Date().toISOString(),
      published_at: new Date().toISOString(),
    })
    .eq("id", articleId);
  if (error) throw error;

  const authorUserId = await getAuthorUserId(row.author_id);
  if (authorUserId) {
    await notify({
      userId: authorUserId,
      title: "Article Published",
      message: `Your article “${row.title}” is now live.`,
      type: "article_published",
      articleId,
    });
  }

  await logAudit({ userId: eicId, action: "article_published", targetType: "article", targetId: articleId });
}

export async function overrideAndPublish(articleId: string, eicId: string, reason: string) {
  const supabase = createClient();
  const row = await getArticleRow(articleId);
  if (!row) throw new Error("Article not found");

  const nextHistory = appendHistory(row.status_history, { status: "published", at: new Date().toISOString(), by: eicId, note: `OVERRIDE: ${reason}` });

  const { error } = await (supabase.from("articles") as any)
    .update({
      status: "published",
      status_history: nextHistory,
      reviewed_by: eicId,
      reviewed_at: new Date().toISOString(),
      review_notes: reason,
      published_at: new Date().toISOString(),
    })
    .eq("id", articleId);
  if (error) throw error;

  await logAudit({ userId: eicId, action: "article_published", targetType: "article", targetId: articleId, metadata: { override: true, reason } });
}

export async function getReviewQueue() {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("articles")
    .select("*, categories(*), authors(*)")
    .eq("status", "review")
    .order("created_at", { ascending: false }) as { data: any[] | null; error: any };
  if (error) throw error;
  return data || [];
}

export async function getPendingFinalApproval() {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("articles")
    .select("*, categories(*), authors(*)")
    .eq("status", "approved")
    .order("reviewed_at", { ascending: false }) as { data: any[] | null; error: any };
  if (error) throw error;
  return data || [];
}

export async function getMyArticlesForDashboard() {
  const user = await getCurrentUser();
  if (!user) throw new Error("Not authenticated");

  const supabase = createClient();
  const { data: author } = await supabase
    .from("authors")
    .select("id")
    .eq("user_id", user.id)
    .maybeSingle() as { data: { id: string } | null };

  if (!author?.id) return [];

  const { data, error } = await supabase
    .from("articles")
    .select("*, categories(*), authors(*)")
    .eq("author_id", author.id)
    .order("created_at", { ascending: false }) as { data: any[] | null; error: any };

  if (error) throw error;
  return data || [];
}

export async function canAccessByRole(allowed: Role[]) {
  const user = await getCurrentUser();
  if (!user) return false;
  const role = await getUserRole(user.id);
  return allowed.includes(role);
}

export async function getNotifications(params?: { unreadOnly?: boolean; type?: string }) {
  const user = await getCurrentUser();
  if (!user) throw new Error("Not authenticated");

  const supabase = createClient();
  let q = supabase
    .from("notifications")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (params?.unreadOnly) q = q.eq("read", false);
  if (params?.type && params.type !== "all") q = q.eq("type", params.type);

  const { data, error } = await q as { data: any[] | null; error: any };
  if (error) throw error;
  return data || [];
}

export async function markNotificationRead(notificationId: string) {
  const supabase = createClient();
  const { error } = await (supabase.from("notifications") as any)
    .update({ read: true })
    .eq("id", notificationId);
  if (error) throw error;
}

export async function markAllNotificationsRead() {
  const user = await getCurrentUser();
  if (!user) throw new Error("Not authenticated");
  const supabase = createClient();
  const { error } = await (supabase.from("notifications") as any)
    .update({ read: true })
    .eq("user_id", user.id)
    .eq("read", false);
  if (error) throw error;
}

export async function getAssignableUsers() {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("users")
    .select("id, name, email, role, avatar_url, created_at")
    .order("created_at", { ascending: false }) as { data: any[] | null; error: any };
  if (error) throw error;
  return (data || []).filter((u) => {
    const r = normalizeRole(u.role);
    return r === "INTERN" || r === "REPORTER";
  });
}

export async function createStoryAssignment(input: {
  title: string;
  description?: string;
  categoryId?: string | null;
  assignedTo?: string | null;
  deadline?: string | null;
  priority: "low" | "medium" | "high" | "breaking";
  notes?: string;
}) {
  const user = await getCurrentUser();
  if (!user) throw new Error("Not authenticated");

  const supabase = createClient();
  const { data, error } = await (supabase.from("story_assignments") as any)
    .insert({
      title: input.title,
      description: input.description || null,
      category_id: input.categoryId || null,
      assigned_to: input.assignedTo || null,
      assigned_by: user.id,
      deadline: input.deadline || null,
      priority: input.priority,
      status: "assigned",
      notes: input.notes || null,
      created_at: new Date().toISOString(),
    })
    .select("*")
    .single();

  if (error) throw error;

  if (input.assignedTo) {
    await notify({
      userId: input.assignedTo,
      title: "Story Assigned",
      message: `New assignment: “${input.title}”.`,
      type: "story_assigned",
      articleId: null,
    });
  }

  await logAudit({ userId: user.id, action: "story_assigned", targetType: "story_assignment", targetId: data.id });
  return data;
}

export async function getActiveAssignments() {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("story_assignments")
    .select("*, categories(*), users!story_assignments_assigned_to_fkey(id, name, email, role, avatar_url), users_assigned_by:users!story_assignments_assigned_by_fkey(id, name, email, role, avatar_url)")
    .neq("status", "cancelled")
    .order("created_at", { ascending: false }) as { data: any[] | null; error: any };
  if (error) throw error;
  return data || [];
}

export async function updateAssignment(id: string, patch: any) {
  const user = await getCurrentUser();
  if (!user) throw new Error("Not authenticated");
  const supabase = createClient();
  const { error } = await (supabase.from("story_assignments") as any).update(patch).eq("id", id);
  if (error) throw error;
  await logAudit({ userId: user.id, action: "assignment_updated", targetType: "story_assignment", targetId: id, metadata: patch });
}

export async function cancelAssignment(id: string) {
  await updateAssignment(id, { status: "cancelled" });
}

export async function sendBackToReview(articleId: string, userId: string, note?: string) {
  const supabase = createClient();
  const row = await getArticleRow(articleId);
  if (!row) throw new Error("Article not found");
  const nextHistory = appendHistory(row.status_history, { status: "review", at: new Date().toISOString(), by: userId, note });
  const { error } = await (supabase.from("articles") as any)
    .update({ status: "review", status_history: nextHistory, review_notes: note || null })
    .eq("id", articleId);
  if (error) throw error;
  await logAudit({ userId, action: "article_sent_back", targetType: "article", targetId: articleId, metadata: { note } });
}

export async function getArticleComments(articleId: string) {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("article_comments")
    .select("*, users(id, name, email, role, avatar_url)")
    .eq("article_id", articleId)
    .order("created_at", { ascending: true }) as { data: any[] | null; error: any };
  if (error) throw error;
  return data || [];
}

export async function addArticleComment(articleId: string, content: string, type: "revision" | "note") {
  const user = await getCurrentUser();
  if (!user) throw new Error("Not authenticated");
  const supabase = createClient();
  const { error } = await (supabase.from("article_comments") as any).insert({
    article_id: articleId,
    user_id: user.id,
    content,
    type,
    created_at: new Date().toISOString(),
    is_resolved: false,
  });
  if (error) throw error;
}

export async function resolveArticleComment(commentId: string, resolved: boolean) {
  const supabase = createClient();
  const { error } = await (supabase.from("article_comments") as any).update({ is_resolved: resolved }).eq("id", commentId);
  if (error) throw error;
}

export async function listUsersForRoleManagement() {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("users")
    .select("id, name, email, role, avatar_url, created_at")
    .order("created_at", { ascending: false }) as { data: any[] | null; error: any };
  if (error) throw error;
  return data || [];
}

export async function updateUserRole(targetUserId: string, newRole: Role, actorName?: string) {
  const actor = await getCurrentUser();
  if (!actor) throw new Error("Not authenticated");
  const supabase = createClient();
  const { error } = await (supabase.from("users") as any).update({ role: newRole }).eq("id", targetUserId);
  if (error) throw error;

  await notify({
    userId: targetUserId,
    title: "Role Updated",
    message: `Your role has been updated to ${newRole}${actorName ? ` by ${actorName}` : ""}.`,
    type: "role_changed",
    articleId: null,
  });
  await logAudit({ userId: actor.id, action: "role_changed", targetType: "user", targetId: targetUserId, metadata: { newRole } });
}

export async function createRoleRequest(requestedRole: Role, reason: string) {
  const user = await getCurrentUser();
  if (!user) throw new Error("Not authenticated");
  const currentRole = await getUserRole(user.id);
  const supabase = createClient();
  const { error } = await (supabase.from("role_requests") as any).insert({
    user_id: user.id,
    current_role: currentRole,
    requested_role: requestedRole,
    reason,
    status: "pending",
    created_at: new Date().toISOString(),
  });
  if (error) throw error;
  await logAudit({ userId: user.id, action: "role_upgrade_requested", targetType: "user", targetId: user.id, metadata: { requestedRole } });
}

export async function getRoleRequests() {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("role_requests")
    .select("*, users(id, name, email, role, avatar_url)")
    .order("created_at", { ascending: false }) as { data: any[] | null; error: any };
  if (error) throw error;
  return data || [];
}

export async function updateRoleRequest(id: string, status: "approved" | "rejected", reviewedBy: string) {
  const supabase = createClient();
  const { data, error } = await (supabase.from("role_requests") as any)
    .update({ status, reviewed_by: reviewedBy, reviewed_at: new Date().toISOString() })
    .eq("id", id)
    .select("*")
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function getAuditLog(params?: { userId?: string; action?: string; from?: string; to?: string }) {
  const supabase = createClient();
  let q = supabase
    .from("audit_log")
    .select("*, users(id, name, email, role, avatar_url)")
    .order("created_at", { ascending: false })
    .limit(500);

  if (params?.userId) q = q.eq("user_id", params.userId);
  if (params?.action && params.action !== "all") q = q.eq("action", params.action);
  if (params?.from) q = q.gte("created_at", params.from);
  if (params?.to) q = q.lte("created_at", params.to);

  const { data, error } = await q as { data: any[] | null; error: any };
  if (error) throw error;
  return data || [];
}
