"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import clsx from "clsx";
import { ChevronLeft, Save, Send, UploadCloud } from "lucide-react";
import Button from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { useAuth } from "@/lib/auth/useAuth";
import { normalizeRole } from "@/lib/role";
import type { Article, ArticleLanguage, Category } from "@/types";
import { createArticle, getArticleById, getCategories, submitArticleForReview, updateArticle } from "@/lib/api/contentApi";
import { approveAndPublish } from "@/lib/api/adminContentApi";

export default function ArticleEditor({ mode }: { mode: "create" | "edit" }) {
  const router = useRouter();
  const params = useParams();
  const { showToast } = useToast();
  const { user } = useAuth();
  const role = normalizeRole(user?.roles?.[0]);

  const isEditorPlus = useMemo(
    () => role === "EDITOR" || role === "EDITOR_IN_CHIEF" || role === "ADMIN" || role === "SUPER_ADMIN",
    [role]
  );

  const articleId = (params?.id as string) || "";
  const [loading, setLoading] = useState(mode === "edit");
  const [saving, setSaving] = useState(false);

  const [categories, setCategories] = useState<Category[]>([]);

  const [form, setForm] = useState({
    title: "",
    titleHindi: "",
    excerpt: "",
    content: "",
    categoryId: "",
    tags: "",
    region: "",
    isFeatured: false,
    isBreaking: false,
  });
  const [language, setLanguage] = useState<ArticleLanguage>("EN");
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [galleryFiles, setGalleryFiles] = useState<File[]>([]);

  const loadCategories = useCallback(async () => {
    try {
      const cats = await getCategories();
      setCategories((cats || []) as Category[]);
      if (!form.categoryId && (cats || []).length > 0) {
        setForm((p) => ({ ...p, categoryId: (cats[0] as any).id }));
      }
    } catch (e: any) {
      showToast(e?.response?.data?.message || e.message || "Failed to load categories", "error");
    }
  }, [form.categoryId, showToast]);

  const loadArticle = useCallback(async () => {
    if (mode !== "edit" || !articleId) return;
    setLoading(true);
    try {
      const a = (await getArticleById(articleId)) as Article;
      setForm({
        title: a.title || "",
        titleHindi: a.titleHindi || "",
        excerpt: a.excerpt || "",
        content: a.content || "",
        categoryId: a.category?.id || "",
        tags: (a.tags || []).map((t) => t.slug).join(","),
        region: a.region || "",
        isFeatured: !!a.isFeatured,
        isBreaking: !!a.isBreaking,
      });
      setLanguage(a.language);
    } catch (e: any) {
      showToast(e?.response?.data?.message || e.message || "Failed to load article", "error");
    } finally {
      setLoading(false);
    }
  }, [articleId, mode, showToast]);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  useEffect(() => {
    loadArticle();
  }, [loadArticle]);

  const parsedTags = useMemo(
    () =>
      form.tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
    [form.tags]
  );

  const upsertDraft = async (): Promise<Article> => {
    if (!form.title.trim() || !form.content.trim() || !form.categoryId) {
      throw new Error("Title, content and category are required.");
    }

    if (mode === "create") {
      const created = (await createArticle({
        title: form.title.trim(),
        titleHindi: form.titleHindi.trim() || undefined,
        excerpt: form.excerpt.trim() || undefined,
        content: form.content,
        language,
        categoryId: form.categoryId,
        tags: parsedTags,
        region: form.region.trim() || undefined,
        isFeatured: form.isFeatured,
        isBreaking: form.isBreaking,
        image: coverFile,
        video: videoFile,
        gallery: galleryFiles,
      })) as Article;
      return created;
    }

    const updated = (await updateArticle(articleId, {
      title: form.title.trim(),
      titleHindi: form.titleHindi.trim() || undefined,
      excerpt: form.excerpt.trim() || undefined,
      content: form.content,
      language,
      categoryId: form.categoryId,
      tags: parsedTags,
      region: form.region.trim() || undefined,
      isFeatured: form.isFeatured,
      isBreaking: form.isBreaking,
      image: coverFile,
      video: videoFile,
      gallery: galleryFiles,
    })) as Article;
    return updated;
  };

  const saveDraft = async () => {
    setSaving(true);
    try {
      const a = await upsertDraft();
      showToast("Draft saved!", "success");
      if (mode === "create") router.replace(`/dashboard/articles/${a.id}/edit`);
    } catch (e: any) {
      showToast(e?.response?.data?.message || e.message || "Save failed", "error");
    } finally {
      setSaving(false);
    }
  };

  const submitReview = async () => {
    setSaving(true);
    try {
      const a = await upsertDraft();
      await submitArticleForReview(a.id);
      showToast("Submitted for review!", "success");
      router.push("/dashboard/articles");
    } catch (e: any) {
      showToast(e?.response?.data?.message || e.message || "Submit failed", "error");
    } finally {
      setSaving(false);
    }
  };

  const publish = async () => {
    setSaving(true);
    try {
      const a = await upsertDraft();
      await approveAndPublish(a.id);
      showToast("Article published!", "success");
      router.push("/dashboard/articles");
    } catch (e: any) {
      showToast(e?.response?.data?.message || e.message || "Publish failed", "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-sm text-gray dark:text-gray-lt">Loading…</div>;
  }

  return (
    <div className="bg-paper dark:bg-[#0E0E0E] min-h-[calc(100vh-56px)] transition-colors duration-300">
      <div className="max-w-[1200px] mx-auto px-6 py-10 space-y-8">
        <div className="flex items-center justify-between gap-4">
          <button
            onClick={() => router.push("/dashboard/articles")}
            className="inline-flex items-center gap-2 text-[11px] font-black uppercase tracking-widest text-gray hover:text-ink dark:text-gray-lt dark:hover:text-white transition-colors"
          >
            <ChevronLeft size={16} /> Back
          </button>
          <div className="flex items-center gap-2">
            <Button onClick={saveDraft} loading={saving} className="h-10 px-4 rounded-xl text-[11px] font-black uppercase tracking-widest">
              <Save size={16} className="mr-2" /> Save Draft
            </Button>
            <Button onClick={submitReview} loading={saving} className="h-10 px-4 rounded-xl text-[11px] font-black uppercase tracking-widest !bg-red text-white">
              <Send size={16} className="mr-2" /> Submit Review
            </Button>
            {isEditorPlus && (
              <Button onClick={publish} loading={saving} className="h-10 px-4 rounded-xl text-[11px] font-black uppercase tracking-widest !bg-green-600 text-white">
                <UploadCloud size={16} className="mr-2" /> Publish
              </Button>
            )}
          </div>
        </div>

        <div className="bg-white dark:bg-[#1C1C1C] border border-gray-lt/10 dark:border-white/10 rounded-3xl p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-gray dark:text-gray-lt uppercase tracking-widest">Title</label>
              <input
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                className="w-full h-12 rounded-xl bg-paper dark:bg-[#141414] border border-gray-lt/20 dark:border-white/10 px-4 text-sm outline-none focus:border-red dark:text-white"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-gray dark:text-gray-lt uppercase tracking-widest">Title (Hindi)</label>
              <input
                value={form.titleHindi}
                onChange={(e) => setForm((p) => ({ ...p, titleHindi: e.target.value }))}
                className="w-full h-12 rounded-xl bg-paper dark:bg-[#141414] border border-gray-lt/20 dark:border-white/10 px-4 text-sm outline-none focus:border-red dark:text-white font-deva"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-gray dark:text-gray-lt uppercase tracking-widest">Excerpt</label>
            <textarea
              value={form.excerpt}
              onChange={(e) => setForm((p) => ({ ...p, excerpt: e.target.value }))}
              className="w-full h-24 rounded-2xl bg-paper dark:bg-[#141414] border border-gray-lt/20 dark:border-white/10 px-4 py-3 text-sm outline-none focus:border-red dark:text-white"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-gray dark:text-gray-lt uppercase tracking-widest">Content</label>
            <textarea
              value={form.content}
              onChange={(e) => setForm((p) => ({ ...p, content: e.target.value }))}
              className="w-full min-h-[320px] rounded-2xl bg-paper dark:bg-[#141414] border border-gray-lt/20 dark:border-white/10 px-4 py-3 text-sm outline-none focus:border-red dark:text-white"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-gray dark:text-gray-lt uppercase tracking-widest">Language</label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as ArticleLanguage)}
                className="w-full h-12 rounded-xl bg-paper dark:bg-[#141414] border border-gray-lt/20 dark:border-white/10 px-4 text-sm outline-none focus:border-red dark:text-white"
              >
                <option value="EN">English</option>
                <option value="HI">Hindi / हिंदी</option>
                <option value="BOTH">Bilingual</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-gray dark:text-gray-lt uppercase tracking-widest">Category</label>
              <select
                value={form.categoryId}
                onChange={(e) => setForm((p) => ({ ...p, categoryId: e.target.value }))}
                className="w-full h-12 rounded-xl bg-paper dark:bg-[#141414] border border-gray-lt/20 dark:border-white/10 px-4 text-sm outline-none focus:border-red dark:text-white"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-gray dark:text-gray-lt uppercase tracking-widest">Region</label>
              <input
                value={form.region}
                onChange={(e) => setForm((p) => ({ ...p, region: e.target.value }))}
                className="w-full h-12 rounded-xl bg-paper dark:bg-[#141414] border border-gray-lt/20 dark:border-white/10 px-4 text-sm outline-none focus:border-red dark:text-white"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-gray dark:text-gray-lt uppercase tracking-widest">Tags (comma separated)</label>
            <input
              value={form.tags}
              onChange={(e) => setForm((p) => ({ ...p, tags: e.target.value }))}
              className="w-full h-12 rounded-xl bg-paper dark:bg-[#141414] border border-gray-lt/20 dark:border-white/10 px-4 text-sm outline-none focus:border-red dark:text-white"
              placeholder="politics, economy, mp"
            />
          </div>

          <div className="flex flex-wrap gap-6">
            <label className="flex items-center gap-3 text-sm text-ink dark:text-white">
              <input
                type="checkbox"
                checked={form.isFeatured}
                onChange={(e) => setForm((p) => ({ ...p, isFeatured: e.target.checked }))}
                className="w-4 h-4"
              />
              Featured
            </label>
            <label className="flex items-center gap-3 text-sm text-ink dark:text-white">
              <input
                type="checkbox"
                checked={form.isBreaking}
                onChange={(e) => setForm((p) => ({ ...p, isBreaking: e.target.checked }))}
                className="w-4 h-4"
              />
              Breaking
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="space-y-2">
              <label className="text-[11px] font-bold text-gray dark:text-gray-lt uppercase tracking-widest">Cover Image</label>
              <input type="file" accept="image/*" onChange={(e) => setCoverFile(e.target.files?.[0] || null)} />
              {coverFile ? (
                <div className="relative w-full h-36 rounded-2xl overflow-hidden border border-gray-lt/10 dark:border-white/10">
                  <Image src={URL.createObjectURL(coverFile)} alt="Cover preview" fill className="object-cover" />
                </div>
              ) : null}
            </div>
            <div className="space-y-2">
              <label className="text-[11px] font-bold text-gray dark:text-gray-lt uppercase tracking-widest">Video</label>
              <input type="file" accept="video/*" onChange={(e) => setVideoFile(e.target.files?.[0] || null)} />
              {videoFile ? (
                <p className="text-[12px] text-gray dark:text-gray-lt truncate">{videoFile.name}</p>
              ) : null}
            </div>
            <div className="space-y-2">
              <label className="text-[11px] font-bold text-gray dark:text-gray-lt uppercase tracking-widest">Gallery</label>
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={(e) => setGalleryFiles(Array.from(e.target.files || []))}
              />
              {galleryFiles.length > 0 ? (
                <p className={clsx("text-[12px] text-gray dark:text-gray-lt", galleryFiles.length > 0 && "font-bold")}>
                  {galleryFiles.length} files selected
                </p>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

