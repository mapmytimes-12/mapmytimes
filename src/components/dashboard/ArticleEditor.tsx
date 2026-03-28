"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { 
  ChevronLeft, 
  Save, 
  Eye, 
  Send, 
  Bold, 
  Italic, 
  Heading2, 
  Link as LinkIcon, 
  Image as ImageIcon, 
  Play, 
  X,
  Globe,
  Settings as SettingsIcon,
  BarChart,
  Zap,
  Star, 
  Info, 
  Trash2,
  Clock
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useParams } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { createArticle, updateArticle, getCategories, getAuthors } from "@/lib/supabase/queries";
import { Category, Author, ArticleStatus } from "@/types";
import Button from "@/components/ui/Button";
import clsx from "clsx";
import { formatDistanceToNow } from "date-fns";
import { useToast } from "@/components/ui/Toast";
import { useAuth } from "@/components/auth/AuthProvider";
import { normalizeRole } from "@/lib/role";
import { hasPermission } from "@/lib/permissions";
import {
  submitForReview,
  approveArticle,
  requestRevision,
  finalApprove,
  overrideAndPublish,
  getArticleComments,
  addArticleComment,
  resolveArticleComment,
} from "@/utils/supabase/queries";

interface EditorPageProps {
  mode: "create" | "edit";
}

export default function ArticleEditor({ mode }: EditorPageProps) {
  const router = useRouter();
  const params = useParams();
  const articleId = params?.id as string;
  const { showToast } = useToast();
  const { user } = useAuth();
  const role = normalizeRole(user?.role);
  const canSubmit = useMemo(() => hasPermission(role, "article:submit_review"), [role]);
  const canApprove = useMemo(() => hasPermission(role, "article:approve"), [role]);
  const canRequestRevision = useMemo(() => hasPermission(role, "article:request_revision"), [role]);
  const canFinalApprove = useMemo(() => hasPermission(role, "article:final_approve"), [role]);
  const canOverride = useMemo(() => hasPermission(role, "article:override"), [role]);

  const [loading, setLoading] = useState(mode === "edit");
  const [saving, setSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [submitOpen, setSubmitOpen] = useState(false);
  const [workflowOpen, setWorkflowOpen] = useState<null | "approve" | "revision" | "override">(null);
  const [workflowNote, setWorkflowNote] = useState("");
  const [overrideReason, setOverrideReason] = useState("");
  const [revisionSections, setRevisionSections] = useState({
    headline: false,
    introduction: false,
    body: false,
    sources: false,
    images: false,
  });
  const [revisionPriority, setRevisionPriority] = useState<"low" | "medium" | "high">("medium");

  const [comments, setComments] = useState<any[]>([]);
  const [commentReply, setCommentReply] = useState("");
  const [loadingComments, setLoadingComments] = useState(false);
  const [showRevisionBanner, setShowRevisionBanner] = useState(true);
  
  const [categories, setCategories] = useState<Category[]>([]);
  const [authors, setAuthors] = useState<Author[]>([]);
  
  const [formData, setFormData] = useState({
    title: "",
    titleHindi: "",
    excerpt: "",
    content: "",
    categoryId: "",
    authorId: "",
    lang: "en" as "en" | "hi",
    imageUrl: "",
    tags: [] as string[],
    slug: "",
    status: "draft" as ArticleStatus,
    isBreaking: false,
    isFeatured: false,
    metaTitle: "",
    metaDescription: "",
    publishedAt: "",
    reviewNotes: "" as string,
    reviewedBy: "" as string,
    reviewedAt: "" as string,
  });

  const [tagInput, setTagInput] = useState("");

  useEffect(() => {
    const loadInitialData = async () => {
      const [cats, auths] = await Promise.all([getCategories(), getAuthors()]);
      setCategories(cats);
      setAuthors(auths);

      if (mode === "edit" && articleId) {
        const supabase = createClient();
        const { data } = await (supabase.from('articles') as any).select('*').eq('id', articleId).single();
        if (data) {
          setFormData({
            title: data.title || "",
            titleHindi: data.title_hindi || "",
            excerpt: data.excerpt || "",
            content: data.content || "",
            categoryId: data.category_id || "",
            authorId: data.author_id || "",
            lang: (data.lang as any) || "en",
            imageUrl: data.image_url || "",
            tags: data.tags || [],
            slug: data.slug || "",
            status: (data.status as ArticleStatus) || "draft",
            isBreaking: data.is_breaking || false,
            isFeatured: data.is_featured || false,
            metaTitle: data.title || "",
            metaDescription: data.excerpt || "",
            publishedAt: data.published_at || "",
            reviewNotes: data.review_notes || "",
            reviewedBy: data.reviewed_by || "",
            reviewedAt: data.reviewed_at || "",
          });
        }
        setLoading(false);
      }
    };
    loadInitialData();
  }, [mode, articleId]);

  const refreshComments = useCallback(async () => {
    if (mode !== "edit" || !articleId) return;
    setLoadingComments(true);
    try {
      const data = await getArticleComments(articleId);
      setComments(data);
    } catch {
      setComments([]);
    } finally {
      setLoadingComments(false);
    }
  }, [articleId, mode]);

  useEffect(() => {
    refreshComments();
  }, [refreshComments]);

  useEffect(() => {
    if (mode === "create" && formData.title) {
      const generatedSlug = formData.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '');
      setFormData(prev => ({ ...prev, slug: generatedSlug }));
    }
  }, [formData.title, mode]);

  const handleSave = async (status: string = "draft") => {
    setSaving(true);
    const data = { ...formData, status: status as ArticleStatus };
    
    try {
      if (mode === "create") {
        const result = await createArticle(data);
        if (result) {
          showToast("Article created successfully!", "success");
          router.push(`/dashboard/articles/${result.id}/edit`);
        } else {
          showToast("Failed to create article", "error");
        }
      } else {
        const result = await updateArticle(articleId, data);
        if (result) {
          setLastSaved(new Date());
          showToast("Changes saved", "success");
        } else {
          showToast("Failed to save changes", "error");
        }
      }
    } catch (error) {
      console.error("Save failed:", error);
      showToast("An unexpected error occurred", "error");
    } finally {
      setSaving(false);
    }
  };

  const titleOk = !!formData.title.trim();
  const coverOk = !!formData.imageUrl.trim();
  const categoryOk = !!formData.categoryId;

  const doSubmitForReview = async () => {
    if (mode !== "edit" || !articleId) {
      showToast("Save draft first", "error");
      return;
    }
    if (!titleOk || !coverOk || !categoryOk) {
      showToast("Please complete required fields before submitting", "error");
      return;
    }
    try {
      await submitForReview(articleId);
      showToast("Article submitted! Editor will review soon.", "success");
      router.push("/dashboard/articles");
    } catch (e: any) {
      showToast(e.message || "Failed to submit for review", "error");
    } finally {
      setSubmitOpen(false);
    }
  };

  const doApprovePublish = async () => {
    if (mode !== "edit" || !articleId || !user?.supabaseUser?.id) return;
    try {
      await approveArticle(articleId, user.supabaseUser.id, workflowNote, { publishNow: true });
      showToast("Article approved", "success");
      router.push("/dashboard/articles");
    } catch (e: any) {
      showToast(e.message || "Failed to approve", "error");
    } finally {
      setWorkflowOpen(null);
      setWorkflowNote("");
    }
  };

  const doRequestRevision = async () => {
    if (mode !== "edit" || !articleId || !user?.supabaseUser?.id) return;
    if (workflowNote.trim().length < 10) {
      showToast("Please add detailed feedback", "error");
      return;
    }
    try {
      const payload = { notes: workflowNote.trim(), sections: revisionSections, priority: revisionPriority };
      await requestRevision(articleId, user.supabaseUser.id, `MMT_REVISION_JSON:${JSON.stringify(payload)}`);
      showToast("Revision requested", "success");
      router.push("/dashboard/articles");
    } catch (e: any) {
      showToast(e.message || "Failed to request revision", "error");
    } finally {
      setWorkflowOpen(null);
      setWorkflowNote("");
    }
  };

  const doFinalApprove = async () => {
    if (mode !== "edit" || !articleId || !user?.supabaseUser?.id) return;
    try {
      await finalApprove(articleId, user.supabaseUser.id);
      showToast("Published", "success");
      router.push("/dashboard/articles");
    } catch (e: any) {
      showToast(e.message || "Failed to publish", "error");
    } finally {
      setWorkflowOpen(null);
    }
  };

  const doOverride = async () => {
    if (mode !== "edit" || !articleId || !user?.supabaseUser?.id) return;
    if (overrideReason.trim().length < 20) {
      showToast("Reason must be at least 20 characters", "error");
      return;
    }
    try {
      await overrideAndPublish(articleId, user.supabaseUser.id, overrideReason.trim());
      showToast("Published with override", "success");
      router.push("/dashboard/articles");
    } catch (e: any) {
      showToast(e.message || "Failed to publish", "error");
    } finally {
      setWorkflowOpen(null);
      setOverrideReason("");
    }
  };

  const isRevisionRequested = formData.status === "revision_requested";

  const revisionJson = (() => {
    if (!formData.reviewNotes) return null;
    const str = String(formData.reviewNotes);
    if (!str.startsWith("MMT_REVISION_JSON:")) return null;
    try {
      return JSON.parse(str.replace("MMT_REVISION_JSON:", ""));
    } catch {
      return null;
    }
  })();

  const addTag = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && tagInput.trim()) {
      e.preventDefault();
      if (!formData.tags.includes(tagInput.trim())) {
        setFormData(prev => ({ ...prev, tags: [...prev.tags, tagInput.trim()] }));
      }
      setTagInput("");
    }
  };

  const removeTag = (tagToRemove: string) => {
    setFormData(prev => ({ ...prev, tags: prev.tags.filter(t => t !== tagToRemove) }));
  };

  const wordCount = formData.content.split(/\s+/).filter(Boolean).length;
  const readTime = Math.ceil(wordCount / 200);

  if (loading) return <div className="p-20 text-center font-playfair text-xl">Loading editor...</div>;

  return (
    <div className="flex flex-col min-h-screen bg-white dark:bg-[#141414] transition-colors duration-300">
      {/* Top Toolbar */}
      <header className="sticky top-[-24px] z-40 bg-white dark:bg-[#141414] border-b border-gray-lt/20 dark:border-white/10 pb-4 mb-6 px-6 h-16 flex items-center justify-between -mx-6 -mt-6 transition-colors duration-300">
        <div className="flex items-center gap-4">
          <Link href="/dashboard/articles">
            <Button variant="ghost" size="sm" className="text-gray hover:text-ink font-medium">
              <ChevronLeft size={20} className="mr-1" /> Back
            </Button>
          </Link>
          {lastSaved && (
            <span className="text-[11px] font-medium text-gray bg-gray-50 px-2 py-1 rounded border border-gray-100">
              Last saved {formatDistanceToNow(lastSaved)} ago
            </span>
          )}
        </div>

        <div className="flex items-center gap-3">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => handleSave("draft")}
            loading={saving}
            className="text-sm font-medium border-gray-200"
          >
            Save Draft
          </Button>
          <Button 
            variant="ghost" 
            size="sm"
            className="text-sm font-medium text-gray"
          >
            Preview
          </Button>
          {canSubmit && (
            <Button
              variant="primary"
              size="sm"
              onClick={() => setSubmitOpen(true)}
              className="!bg-red text-white text-sm font-bold px-6 h-9"
            >
              Submit for Review →
            </Button>
          )}
          {canApprove && (
            <>
              {canRequestRevision && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setWorkflowOpen("revision");
                    setWorkflowNote("");
                    setRevisionSections({ headline: false, introduction: false, body: false, sources: false, images: false });
                    setRevisionPriority("medium");
                  }}
                  className="text-sm font-bold border-amber-300 text-amber-700 hover:bg-amber-50"
                >
                  Request Revision
                </Button>
              )}
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  setWorkflowOpen("approve");
                  setWorkflowNote("");
                }}
                className="!bg-green-600 hover:!bg-green-700 text-white text-sm font-bold px-6 h-9"
              >
                Approve & Publish
              </Button>
            </>
          )}
          {canFinalApprove && (
            <Button
              variant="primary"
              size="sm"
              onClick={doFinalApprove}
              className="!bg-red text-white text-sm font-bold px-6 h-9"
            >
              Final Approve & Publish
            </Button>
          )}
          {canOverride && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setWorkflowOpen("override");
                setOverrideReason("");
              }}
              className="text-sm font-bold border-amber-300 text-amber-800 hover:bg-amber-50"
            >
              Override & Publish
            </Button>
          )}
        </div>
      </header>

      {submitOpen && (
        <div className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-sm flex items-center justify-center p-6">
          <div className="w-full max-w-xl bg-white dark:bg-[#1C1C1C] rounded-[32px] border border-gray-lt/10 dark:border-white/10 shadow-2xl overflow-hidden p-8">
            <div className="space-y-2">
              <p className="text-[10px] font-black uppercase tracking-widest text-red">Submit for Review</p>
              <h3 className="font-playfair text-2xl font-black text-ink dark:text-white">
                Submit this article for editorial review?
              </h3>
              <p className="text-sm text-gray dark:text-gray-lt">Make sure the required fields are completed.</p>
            </div>

            <div className="mt-6 space-y-3">
              <div className="flex items-center justify-between bg-paper-warm/30 dark:bg-black/30 border border-gray-lt/10 dark:border-white/10 rounded-2xl px-5 py-4">
                <span className="text-sm font-bold text-ink dark:text-white">Title added</span>
                <span className={clsx("text-sm font-black", titleOk ? "text-green-600" : "text-red")}>{titleOk ? "✓" : "✕"}</span>
              </div>
              <div className="flex items-center justify-between bg-paper-warm/30 dark:bg-black/30 border border-gray-lt/10 dark:border-white/10 rounded-2xl px-5 py-4">
                <span className="text-sm font-bold text-ink dark:text-white">Cover image</span>
                <span className={clsx("text-sm font-black", coverOk ? "text-green-600" : "text-red")}>{coverOk ? "✓" : "✕"}</span>
              </div>
              <div className="flex items-center justify-between bg-paper-warm/30 dark:bg-black/30 border border-gray-lt/10 dark:border-white/10 rounded-2xl px-5 py-4">
                <span className="text-sm font-bold text-ink dark:text-white">Category selected</span>
                <span className={clsx("text-sm font-black", categoryOk ? "text-green-600" : "text-red")}>{categoryOk ? "✓" : "✕"}</span>
              </div>
            </div>

            <div className="mt-8 flex justify-end gap-3">
              <Button variant="ghost" className="h-11 px-6 rounded-xl" onClick={() => setSubmitOpen(false)}>
                Cancel
              </Button>
              <Button
                variant="primary"
                className="h-11 px-6 rounded-xl !bg-red hover:!bg-red-dark text-[11px] font-black uppercase tracking-widest"
                onClick={doSubmitForReview}
              >
                Submit for Review
              </Button>
            </div>
          </div>
          <button className="fixed inset-0" aria-label="Close" onClick={() => setSubmitOpen(false)} />
        </div>
      )}

      {workflowOpen === "approve" && (
        <div className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-sm flex items-center justify-center p-6">
          <div className="w-full max-w-xl bg-white dark:bg-[#1C1C1C] rounded-[32px] border border-gray-lt/10 dark:border-white/10 shadow-2xl overflow-hidden p-8">
            <div className="space-y-2">
              <p className="text-[10px] font-black uppercase tracking-widest text-green-700">Approve</p>
              <h3 className="font-playfair text-2xl font-black text-ink dark:text-white">Approve & Publish</h3>
              <p className="text-sm text-gray dark:text-gray-lt">Optional note for the author.</p>
            </div>
            <textarea
              value={workflowNote}
              onChange={(e) => setWorkflowNote(e.target.value)}
              placeholder="Optional note…"
              className="mt-6 w-full bg-paper-warm/30 dark:bg-black/30 border border-gray-lt/10 dark:border-white/10 rounded-2xl px-5 py-4 text-sm outline-none focus:border-green-600 transition-all text-ink dark:text-white min-h-[120px]"
            />
            <div className="mt-8 flex justify-end gap-3">
              <Button variant="ghost" className="h-11 px-6 rounded-xl" onClick={() => setWorkflowOpen(null)}>
                Cancel
              </Button>
              <Button
                variant="primary"
                className="h-11 px-6 rounded-xl !bg-green-600 hover:!bg-green-700 text-[11px] font-black uppercase tracking-widest"
                onClick={doApprovePublish}
              >
                Approve & Publish
              </Button>
            </div>
          </div>
          <button className="fixed inset-0" aria-label="Close" onClick={() => setWorkflowOpen(null)} />
        </div>
      )}

      {workflowOpen === "revision" && (
        <div className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-sm flex items-center justify-center p-6">
          <div className="w-full max-w-xl bg-white dark:bg-[#1C1C1C] rounded-[32px] border border-gray-lt/10 dark:border-white/10 shadow-2xl overflow-hidden p-8">
            <div className="space-y-2">
              <p className="text-[10px] font-black uppercase tracking-widest text-amber-700">Revision</p>
              <h3 className="font-playfair text-2xl font-black text-ink dark:text-white">Request Revision</h3>
              <p className="text-sm text-gray dark:text-gray-lt">Provide detailed feedback and select sections to fix.</p>
            </div>

            <textarea
              value={workflowNote}
              onChange={(e) => setWorkflowNote(e.target.value)}
              placeholder="Detailed feedback…"
              className="mt-6 w-full bg-paper-warm/30 dark:bg-black/30 border border-gray-lt/10 dark:border-white/10 rounded-2xl px-5 py-4 text-sm outline-none focus:border-amber-600 transition-all text-ink dark:text-white min-h-[140px]"
            />

            <div className="mt-6 grid grid-cols-2 gap-3">
              {[
                ["headline", "Headline"],
                ["introduction", "Introduction"],
                ["body", "Body"],
                ["sources", "Sources"],
                ["images", "Images"],
              ].map(([k, label]) => (
                <label key={k} className="flex items-center gap-3 bg-white dark:bg-[#1C1C1C] border border-gray-lt/10 dark:border-white/10 rounded-2xl px-4 py-3">
                  <input
                    type="checkbox"
                    checked={(revisionSections as any)[k]}
                    onChange={(e) => setRevisionSections((p) => ({ ...p, [k]: e.target.checked }))}
                  />
                  <span className="text-sm font-bold text-ink dark:text-white">{label}</span>
                </label>
              ))}
            </div>

            <div className="mt-6 space-y-2">
              <p className="text-[10px] font-black uppercase tracking-widest text-gray dark:text-gray-lt">Priority</p>
              <div className="flex gap-2">
                {(["low", "medium", "high"] as const).map((p) => (
                  <button
                    key={p}
                    onClick={() => setRevisionPriority(p)}
                    className={clsx(
                      "px-4 py-2 rounded-xl text-[11px] font-black uppercase tracking-widest border",
                      revisionPriority === p
                        ? "bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/20"
                        : "bg-white dark:bg-[#1C1C1C] text-gray dark:text-gray-lt border-gray-lt/20 dark:border-white/10"
                    )}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-8 flex justify-end gap-3">
              <Button variant="ghost" className="h-11 px-6 rounded-xl" onClick={() => setWorkflowOpen(null)}>
                Cancel
              </Button>
              <Button
                variant="primary"
                className="h-11 px-6 rounded-xl !bg-amber-600 hover:!bg-amber-700 text-[11px] font-black uppercase tracking-widest"
                onClick={doRequestRevision}
              >
                Send for Revision
              </Button>
            </div>
          </div>
          <button className="fixed inset-0" aria-label="Close" onClick={() => setWorkflowOpen(null)} />
        </div>
      )}

      {workflowOpen === "override" && (
        <div className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-sm flex items-center justify-center p-6">
          <div className="w-full max-w-xl bg-white dark:bg-[#1C1C1C] rounded-[32px] border border-gray-lt/10 dark:border-white/10 shadow-2xl overflow-hidden p-8">
            <div className="space-y-2">
              <p className="text-[10px] font-black uppercase tracking-widest text-amber-700">Override</p>
              <h3 className="font-playfair text-2xl font-black text-ink dark:text-white">Override & Publish</h3>
              <div className="bg-amber-50 border border-amber-200 text-amber-900 rounded-2xl p-4 text-sm leading-relaxed">
                <p className="font-black">⚠️ You are bypassing the normal review process.</p>
                <p>This will publish immediately without Editor review.</p>
              </div>
            </div>

            <textarea
              value={overrideReason}
              onChange={(e) => setOverrideReason(e.target.value)}
              placeholder="Reason required (min 20 chars)…"
              className="mt-6 w-full bg-paper-warm/30 dark:bg-black/30 border border-gray-lt/10 dark:border-white/10 rounded-2xl px-5 py-4 text-sm outline-none focus:border-amber-600 transition-all text-ink dark:text-white min-h-[140px]"
            />

            <div className="mt-8 flex justify-end gap-3">
              <Button variant="ghost" className="h-11 px-6 rounded-xl" onClick={() => setWorkflowOpen(null)}>
                Cancel
              </Button>
              <Button
                variant="primary"
                className="h-11 px-6 rounded-xl !bg-amber-600 hover:!bg-amber-700 text-[11px] font-black uppercase tracking-widest"
                onClick={doOverride}
              >
                Publish Now
              </Button>
            </div>
          </div>
          <button className="fixed inset-0" aria-label="Close" onClick={() => setWorkflowOpen(null)} />
        </div>
      )}

      <div className="flex flex-1">
        {/* Main Editor Area */}
        <main className="flex-1 max-w-[1200px] mx-auto p-0 px-6 pb-20">
          <div className="max-w-[800px] mx-auto space-y-8">
            {isRevisionRequested && showRevisionBanner && (
              <div className="bg-amber-50 border-l-4 border-amber-400 p-4 rounded-r-xl">
                <div className="flex items-start justify-between gap-6">
                  <div className="space-y-1">
                    <p className="font-black text-amber-900">✏️ Revision Requested</p>
                    <p className="text-[12px] text-amber-900/80">
                      Address all feedback then re-submit for review.
                    </p>
                  </div>
                  <button onClick={() => setShowRevisionBanner(false)} className="text-amber-900/70 hover:text-amber-900 font-black">
                    ✕
                  </button>
                </div>
                <details className="mt-3">
                  <summary className="cursor-pointer text-[11px] font-black uppercase tracking-widest text-amber-900">
                    View Notes
                  </summary>
                  <div className="mt-3 space-y-3">
                    {revisionJson?.notes ? (
                      <p className="text-sm text-amber-950 leading-relaxed">{revisionJson.notes}</p>
                    ) : (
                      <p className="text-sm text-amber-950 leading-relaxed">{formData.reviewNotes}</p>
                    )}
                    {revisionJson?.sections && (
                      <div className="grid grid-cols-2 gap-2">
                        {Object.entries(revisionJson.sections).map(([k, v]) => (
                          <div key={k} className="text-[12px] font-bold text-amber-950 flex items-center gap-2">
                            <span className={clsx("w-2 h-2 rounded-full", v ? "bg-amber-600" : "bg-amber-200")} />
                            {k}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </details>
              </div>
            )}
            {/* Title Inputs */}
            <div className="space-y-4">
              <textarea
                placeholder="Article headline…"
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                className="w-full border-none outline-none font-playfair text-[38px] font-black placeholder-gray-300 resize-none leading-tight text-ink dark:text-white bg-transparent"
                rows={2}
              />
              <input
                placeholder="हिंदी शीर्षक (वैकल्पिक)"
                value={formData.titleHindi}
                onChange={(e) => setFormData(prev => ({ ...prev, titleHindi: e.target.value }))}
                className="w-full border-none outline-none font-deva text-2xl text-gray dark:text-gray-lt placeholder-gray-300 bg-transparent"
              />
            </div>

            {/* Meta Row */}
            <div className="flex gap-3 mt-4 mb-5 border-b pb-4 items-end">
              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-bold text-gray uppercase tracking-wider">Category</label>
                <select
                  value={formData.categoryId}
                  onChange={(e) => setFormData(prev => ({ ...prev, categoryId: e.target.value }))}
                  className="bg-paper border rounded px-3 py-1.5 text-sm outline-none cursor-pointer"
                >
                  <option value="">Select Category</option>
                  {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-bold text-gray uppercase tracking-wider">Language</label>
                <div className="flex bg-gray-100 p-0.5 rounded-lg border">
                  {["en", "hi"].map(l => (
                    <button
                      key={l}
                      onClick={() => setFormData(prev => ({ ...prev, lang: l as any }))}
                      className={clsx(
                        "px-3 py-1 rounded text-[11px] font-bold uppercase transition-all",
                        formData.lang === l ? "bg-white text-ink shadow-sm" : "text-gray"
                      )}
                    >
                      {l}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-bold text-gray uppercase tracking-wider">Author</label>
                <select
                  value={formData.authorId}
                  onChange={(e) => setFormData(prev => ({ ...prev, authorId: e.target.value }))}
                  className="bg-paper border rounded px-3 py-1.5 text-sm outline-none cursor-pointer"
                >
                  <option value="">Select Author</option>
                  {authors.map(auth => <option key={auth.id} value={auth.id}>{auth.name}</option>)}
                </select>
              </div>

              <div className="flex flex-col gap-1 flex-1">
                <label className="text-[11px] font-bold text-gray uppercase tracking-wider">Tags</label>
                <div className="bg-white border rounded px-3 py-1.5 flex flex-wrap gap-2 items-center min-h-[38px]">
                  {formData.tags.map(tag => (
                    <span key={tag} className="bg-gray-100 text-gray-700 text-[10px] font-bold uppercase px-2 py-0.5 rounded-full flex items-center gap-1 border border-gray-200">
                      {tag}
                      <X size={10} className="cursor-pointer hover:text-red" onClick={() => removeTag(tag)} />
                    </span>
                  ))}
                  <input
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={addTag}
                    placeholder="Add tags..."
                    className="outline-none text-sm flex-1 min-w-[100px]"
                  />
                </div>
              </div>
            </div>

            {/* Cover Image */}
            <div className="space-y-2">
              <label className="text-[11px] font-bold text-gray uppercase tracking-wider block">Cover Image</label>
              {formData.imageUrl ? (
                <div className="relative aspect-video rounded-xl overflow-hidden group border border-gray-200 shadow-sm">
                  <Image src={formData.imageUrl} alt="Cover" fill className="object-cover" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <button 
                      onClick={() => setFormData(prev => ({ ...prev, imageUrl: "" }))}
                      className="bg-red text-white p-2.5 rounded-full hover:scale-110 transition-transform"
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                </div>
              ) : (
                <div 
                  className="aspect-video border-2 border-dashed border-gray-200 rounded-xl flex flex-col items-center justify-center gap-3 hover:border-red/30 hover:bg-gray-50 transition-all cursor-pointer p-6"
                  onClick={() => {
                    const url = prompt("Enter image URL:");
                    if (url) setFormData(prev => ({ ...prev, imageUrl: url }));
                  }}
                >
                  <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center text-gray-400 border border-gray-100">
                    <ImageIcon size={24} />
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-bold text-ink">Drop image or enter URL</p>
                    <p className="text-xs text-gray mt-1">16:9 aspect ratio recommended</p>
                  </div>
                </div>
              )}
            </div>

            {/* Content Editor */}
            <div className="space-y-4">
              <div className="flex gap-1 border-b pb-3 mb-3 items-center">
                {[
                  { icon: Bold, label: "B" },
                  { icon: Italic, label: "I" },
                  { icon: Heading2, label: "H2" },
                  { icon: LinkIcon, label: "🔗" },
                  { icon: ImageIcon, label: "📷" },
                  { icon: Play, label: "▶" }
                ].map(tool => (
                  <button 
                    key={tool.label} 
                    className="p-1.5 bg-white border rounded hover:bg-paper transition-all text-gray hover:text-ink shadow-sm"
                    title={tool.label}
                  >
                    <tool.icon size={16} />
                  </button>
                ))}
              </div>
              <textarea
                placeholder="Start writing your story..."
                value={formData.content}
                onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
                className="w-full min-h-[400px] outline-none text-[16px] leading-relaxed p-2 font-mono border rounded-lg focus:border-red transition-all"
              />
            </div>
          </div>
        </main>

        {/* Right Settings Panel */}
        <aside className="fixed right-0 top-0 w-[280px] h-screen bg-white dark:bg-[#1C1C1C] border-l border-gray-lt/20 dark:border-white/10 p-5 overflow-y-auto space-y-8 z-50 shadow-xl transition-colors duration-300">
          <div className="flex items-center justify-between mb-4 mt-2">
            <h2 className="text-sm font-black uppercase tracking-wider text-ink dark:text-white">Settings</h2>
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          </div>

          {/* SEO Section */}
          <section className="space-y-4 pt-4 border-t border-gray-100 dark:border-white/10">
            <div className="flex items-center gap-2 text-ink dark:text-white">
              <Globe size={16} className="text-red" />
              <h3 className="text-[11px] font-black uppercase tracking-widest">SEO Settings</h3>
            </div>
            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray uppercase">Meta Title</label>
                <input
                  type="text"
                  value={formData.metaTitle}
                  onChange={(e) => setFormData(prev => ({ ...prev, metaTitle: e.target.value }))}
                  className="w-full bg-white dark:bg-black/30 border border-gray-200 dark:border-white/10 rounded px-2 py-1.5 text-xs outline-none focus:border-red text-ink dark:text-white"
                  placeholder="Meta title..."
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray uppercase">URL Slug</label>
                <input
                  type="text"
                  value={formData.slug}
                  onChange={(e) => setFormData(prev => ({ ...prev, slug: e.target.value }))}
                  className="w-full bg-white dark:bg-black/30 border border-gray-200 dark:border-white/10 rounded px-2 py-1.5 text-xs font-mono outline-none focus:border-red text-ink dark:text-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray uppercase">Meta Description</label>
                <textarea
                  value={formData.excerpt}
                  onChange={(e) => setFormData(prev => ({ ...prev, excerpt: e.target.value }))}
                  className="w-full bg-white dark:bg-black/30 border border-gray-200 dark:border-white/10 rounded px-2 py-1.5 text-xs outline-none focus:border-red resize-none text-ink dark:text-white"
                  rows={3}
                  placeholder="Brief summary..."
                />
              </div>
            </div>
          </section>

          {/* Publish Section */}
          <section className="space-y-4 pt-4 border-t border-gray-100 dark:border-white/10">
            <div className="flex items-center gap-2 text-ink dark:text-white">
              <Clock size={16} className="text-red" />
              <h3 className="text-[11px] font-black uppercase tracking-widest">Publish</h3>
            </div>
            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray uppercase">Schedule Date/Time</label>
                <input
                  type="datetime-local"
                  value={formData.publishedAt}
                  onChange={(e) => setFormData(prev => ({ ...prev, publishedAt: e.target.value }))}
                  className="w-full bg-white dark:bg-black/30 border border-gray-200 dark:border-white/10 rounded px-2 py-1.5 text-xs outline-none focus:border-red text-ink dark:text-white"
                />
              </div>
              <div className="flex items-center justify-between py-1">
                <span className="text-[11px] font-bold text-ink dark:text-white">Breaking News</span>
                <button
                  onClick={() => setFormData(prev => ({ ...prev, isBreaking: !prev.isBreaking }))}
                  className={clsx(
                    "w-8 h-4 rounded-full transition-all relative",
                    formData.isBreaking ? "bg-red" : "bg-gray-200 dark:bg-white/10"
                  )}
                >
                  <div className={clsx(
                    "absolute top-0.5 w-3 h-3 bg-white rounded-full transition-all",
                    formData.isBreaking ? "left-[18px]" : "left-0.5"
                  )} />
                </button>
              </div>
              <div className="flex items-center justify-between py-1">
                <span className="text-[11px] font-bold text-ink dark:text-white">Featured Story</span>
                <button
                  onClick={() => setFormData(prev => ({ ...prev, isFeatured: !prev.isFeatured }))}
                  className={clsx(
                    "w-8 h-4 rounded-full transition-all relative",
                    formData.isFeatured ? "bg-gold" : "bg-gray-200 dark:bg-white/10"
                  )}
                >
                  <div className={clsx(
                    "absolute top-0.5 w-3 h-3 bg-white rounded-full transition-all",
                    formData.isFeatured ? "left-[18px]" : "left-0.5"
                  )} />
                </button>
              </div>
            </div>
          </section>

          {/* Stats Section */}
          <section className="space-y-4 pt-4 border-t border-gray-100 dark:border-white/10">
            <div className="flex items-center gap-2 text-ink dark:text-white">
              <BarChart size={16} className="text-red" />
              <h3 className="text-[11px] font-black uppercase tracking-widest">Stats</h3>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-gray-50 dark:bg-black/30 p-2 rounded border border-gray-100 dark:border-white/10">
                <span className="text-[9px] font-bold text-gray uppercase block">Words</span>
                <span className="text-sm font-black text-ink dark:text-white">{wordCount}</span>
              </div>
              <div className="bg-gray-50 dark:bg-black/30 p-2 rounded border border-gray-100 dark:border-white/10">
                <span className="text-[9px] font-bold text-gray uppercase block">Read Time</span>
                <span className="text-sm font-black text-ink dark:text-white">{readTime}m</span>
              </div>
            </div>
          </section>

          {mode === "edit" && articleId && (
            <section className="space-y-4 pt-4 border-t border-gray-100 dark:border-white/10">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-ink dark:text-white">
                  <Info size={16} className="text-red" />
                  <h3 className="text-[11px] font-black uppercase tracking-widest">Revision Thread</h3>
                </div>
                <button
                  onClick={refreshComments}
                  className="text-[10px] font-black uppercase tracking-widest text-red hover:underline"
                >
                  Refresh
                </button>
              </div>

              <div className="bg-paper-warm/30 dark:bg-black/30 border border-gray-lt/10 dark:border-white/10 rounded-2xl p-4">
                <p className="text-[10px] font-black uppercase tracking-widest text-gray dark:text-gray-lt">
                  {comments.filter((c) => c.type === "revision" && c.is_resolved).length}/
                  {comments.filter((c) => c.type === "revision").length} issues resolved
                </p>
              </div>

              <div className="space-y-3">
                {loadingComments ? (
                  <div className="text-sm text-gray dark:text-gray-lt">Loading…</div>
                ) : comments.length > 0 ? (
                  comments.map((c) => {
                    const name = c.users?.name || c.users?.email || "User";
                    const r = normalizeRole(c.users?.role);
                    const badge =
                      r === "EDITOR" || r === "EDITOR_IN_CHIEF" ? "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/20"
                        : r === "ADMIN" || r === "SUPER_ADMIN" ? "bg-red/15 text-red border-red/20"
                          : "bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/20";
                    return (
                      <div key={c.id} className="bg-white dark:bg-[#1C1C1C] border border-gray-lt/10 dark:border-white/10 rounded-2xl p-4 space-y-2">
                        <div className="flex items-start justify-between gap-4">
                          <div className="min-w-0">
                            <p className="text-sm font-black text-ink dark:text-white truncate">{name}</p>
                            <p className="text-[10px] font-black uppercase tracking-widest text-gray-lt">
                              {formatDistanceToNow(new Date(c.created_at))} ago
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className={clsx("text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full border", badge)}>
                              {r}
                            </span>
                            {c.type === "revision" && (
                              <span className={clsx(
                                "text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full border",
                                c.is_resolved ? "bg-green-50 text-green-700 border-green-200" : "bg-amber-50 text-amber-800 border-amber-200"
                              )}>
                                {c.is_resolved ? "Resolved" : "Open"}
                              </span>
                            )}
                          </div>
                        </div>
                        <p className="text-[12px] text-gray dark:text-gray-lt leading-relaxed whitespace-pre-wrap">
                          {String(c.content).startsWith("MMT_REVISION_JSON:") ? (() => {
                            try {
                              const obj = JSON.parse(String(c.content).replace("MMT_REVISION_JSON:", ""));
                              return obj.notes || c.content;
                            } catch {
                              return c.content;
                            }
                          })() : c.content}
                        </p>
                        {c.type === "revision" && (
                          <button
                            onClick={async () => {
                              await resolveArticleComment(c.id, !c.is_resolved);
                              await refreshComments();
                            }}
                            className="text-[10px] font-black uppercase tracking-widest text-red hover:underline"
                          >
                            {c.is_resolved ? "Mark Unresolved" : "Resolve"}
                          </button>
                        )}
                      </div>
                    );
                  })
                ) : (
                  <div className="text-sm text-gray dark:text-gray-lt">No notes yet.</div>
                )}
              </div>

              <div className="space-y-3">
                <textarea
                  value={commentReply}
                  onChange={(e) => setCommentReply(e.target.value)}
                  placeholder="Reply / add a note…"
                  className="w-full bg-white dark:bg-black/30 border border-gray-lt/10 dark:border-white/10 rounded-2xl px-4 py-3 text-sm outline-none focus:border-red transition-all text-ink dark:text-white min-h-[90px]"
                />
                <Button
                  className="w-full !bg-ink dark:!bg-white text-white dark:text-ink h-10 rounded-xl text-[11px] font-black uppercase tracking-widest"
                  onClick={async () => {
                    if (!commentReply.trim()) return;
                    await addArticleComment(articleId, commentReply.trim(), "note");
                    setCommentReply("");
                    await refreshComments();
                  }}
                >
                  Reply
                </Button>
              </div>
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}
