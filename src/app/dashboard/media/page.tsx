"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Copy, Trash2, Upload } from "lucide-react";
import Button from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { deleteMedia, getMediaList, uploadMedia } from "@/lib/api/adminContentApi";

type MediaItem = {
  id: string;
  url?: string;
  type?: string;
  name?: string;
  createdAt?: string;
};

export default function MediaPage() {
  const { showToast } = useToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [items, setItems] = useState<MediaItem[]>([]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getMediaList(0, 30);
      setItems((res?.content || res?.items || res || []) as MediaItem[]);
    } catch (e: any) {
      showToast(e?.response?.data?.message || e.message || "Failed to load media", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const onUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      await uploadMedia(file);
      showToast("Uploaded", "success");
      await load();
    } catch (err: any) {
      showToast(err?.response?.data?.message || err.message || "Upload failed", "error");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast("Copied", "success");
    } catch {
      showToast("Copy failed", "error");
    }
  };

  const remove = async (id: string) => {
    try {
      await deleteMedia(id);
      showToast("Deleted", "success");
      await load();
    } catch (err: any) {
      showToast(err?.response?.data?.message || err.message || "Delete failed", "error");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="font-playfair text-2xl font-black text-ink dark:text-white">Media</h1>
        <div className="flex items-center gap-3">
          <input ref={inputRef} type="file" className="hidden" onChange={onUpload} />
          <Button
            onClick={() => inputRef.current?.click()}
            loading={uploading}
            className="h-10 px-4 rounded-xl text-[11px] font-black uppercase tracking-widest !bg-red text-white"
          >
            <Upload size={16} className="mr-2" /> Upload
          </Button>
          <Button onClick={load} className="h-10 px-4 rounded-xl text-[11px] font-black uppercase tracking-widest">
            Refresh
          </Button>
        </div>
      </div>

      <div className="bg-white dark:bg-[#1C1C1C] border border-gray-lt/10 dark:border-white/10 rounded-2xl overflow-hidden">
        {loading ? (
          <div className="p-8 text-sm text-gray dark:text-gray-lt">Loading…</div>
        ) : items.length === 0 ? (
          <div className="p-10 text-center text-sm text-gray dark:text-gray-lt">No media uploaded.</div>
        ) : (
          <div className="divide-y divide-gray-100 dark:divide-white/5">
            {items.map((m) => (
              <div key={m.id} className="p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div className="min-w-0">
                  <p className="font-bold text-ink dark:text-white truncate">{m.name || m.id}</p>
                  <p className="text-[12px] text-gray dark:text-gray-lt truncate">{m.url || "—"}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {m.url ? (
                    <button
                      onClick={() => copy(m.url!)}
                      className="h-10 px-4 rounded-xl border border-gray-lt/20 dark:border-white/10 text-[11px] font-black uppercase tracking-widest text-ink dark:text-white hover:bg-paper-warm/40 dark:hover:bg-white/5 transition-colors inline-flex items-center gap-2"
                    >
                      <Copy size={16} /> Copy URL
                    </button>
                  ) : null}
                  <button
                    onClick={() => remove(m.id)}
                    className="h-10 px-4 rounded-xl bg-red text-white text-[11px] font-black uppercase tracking-widest hover:bg-red-dark transition-colors inline-flex items-center gap-2"
                  >
                    <Trash2 size={16} /> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

