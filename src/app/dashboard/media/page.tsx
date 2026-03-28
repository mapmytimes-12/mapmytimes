"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { 
  Search, 
  Upload, 
  Copy, 
  Trash2, 
  FileIcon, 
  ImageIcon, 
  VideoIcon,
  X,
  Loader2
} from "lucide-react";
import Image from "next/image";
import { createClient } from "@/utils/supabase/client";
import { useToast } from "@/components/ui/Toast";
import Button from "@/components/ui/Button";
import clsx from "clsx";

interface MediaFile {
  name: string;
  id: string;
  updated_at: string;
  created_at: string;
  last_accessed_at: string;
  metadata: {
    size: number;
    mimetype: string;
  };
}

export default function MediaPage() {
  const { showToast } = useToast();
  const supabase = useMemo(() => createClient(), []);
  const [files, setFiles] = useState<MediaFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "images" | "videos">("all");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchFiles = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.storage.from("media").list("", {
        sortBy: { column: "created_at", order: "desc" },
      });

      if (error) throw error;
      setFiles(data as any || []);
    } catch (error) {
      console.error("Error fetching media:", error);
      showToast("Failed to load media files", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast, supabase]);

  useEffect(() => {
    fetchFiles();
  }, [fetchFiles]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 50 * 1024 * 1024) {
      showToast("File size exceeds 50MB", "error");
      return;
    }

    setUploading(true);
    setProgress(0);

    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random().toString(36).substring(2, 15)}.${fileExt}`;
      const filePath = `${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from("media")
        .upload(filePath, file, {
          cacheControl: "3600",
          upsert: false,
        });

      if (uploadError) throw uploadError;

      showToast("File uploaded successfully", "success");
      fetchFiles();
    } catch (error) {
      console.error("Upload error:", error);
      showToast("Failed to upload file", "error");
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  const handleDelete = async (name: string) => {
    if (!confirm("Are you sure you want to delete this file?")) return;

    try {
      const { error } = await supabase.storage.from("media").remove([name]);
      if (error) throw error;

      showToast("File deleted", "success");
      setFiles(files.filter(f => f.name !== name));
    } catch (error) {
      showToast("Failed to delete file", "error");
    }
  };

  const copyUrl = async (name: string) => {
    const { data } = supabase.storage.from("media").getPublicUrl(name);
    try {
      await navigator.clipboard.writeText(data.publicUrl);
      showToast("URL copied to clipboard", "success");
    } catch (err) {
      showToast("Failed to copy URL", "error");
    }
  };

  const filteredFiles = files.filter(file => {
    const matchesSearch = file.name.toLowerCase().includes(search.toLowerCase());
    const isImage = file.metadata.mimetype?.startsWith("image/");
    const isVideo = file.metadata.mimetype?.startsWith("video/");
    
    if (filter === "images") return matchesSearch && isImage;
    if (filter === "videos") return matchesSearch && isVideo;
    return matchesSearch;
  });

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-playfair text-2xl font-black text-ink">Media Library</h1>
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap gap-4 items-center bg-white p-4 rounded-xl border border-gray-lt/20 shadow-sm">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-lt" size={16} />
          <input
            type="text"
            placeholder="Search media..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-paper border border-gray-lt/20 rounded-lg pl-10 pr-4 py-2 text-sm outline-none focus:border-red transition-all"
          />
        </div>

        <div className="flex bg-paper p-1 rounded-lg">
          {(['all', 'images', 'videos'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setFilter(t)}
              className={clsx(
                "px-4 py-1.5 rounded-md text-xs font-bold uppercase tracking-wider transition-all",
                filter === t ? "bg-white text-ink shadow-sm" : "text-gray-lt hover:text-ink"
              )}
            >
              {t}
            </button>
          ))}
        </div>

        <Button 
          onClick={() => fileInputRef.current?.click()}
          className="!bg-red text-white h-10 px-6 font-bold"
          loading={uploading}
        >
          <Upload size={18} className="mr-2" /> Upload Files
        </Button>
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleUpload} 
          className="hidden" 
          accept="image/*,video/*"
        />
      </div>

      {/* Upload Zone */}
      <div 
        onClick={() => fileInputRef.current?.click()}
        className="border-2 border-dashed border-gray-lt/30 rounded-xl p-10 text-center hover:border-red hover:bg-red/5 transition cursor-pointer group"
      >
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-paper flex items-center justify-center text-gray-lt group-hover:text-red group-hover:bg-red/10 transition-all">
            {uploading ? <Loader2 size={24} className="animate-spin text-red" /> : <Upload size="24" />}
          </div>
          <div>
            <p className="font-bold text-ink">Drag & drop files here, or click to browse</p>
            <p className="text-xs text-gray-lt mt-1 uppercase tracking-widest font-medium">PNG, JPG, MP4 up to 50MB</p>
          </div>
        </div>
        {uploading && (
          <div className="mt-6 max-w-xs mx-auto">
            <div className="h-1.5 w-full bg-paper rounded-full overflow-hidden">
              <div 
                className="h-full bg-red transition-all duration-300" 
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-[10px] font-bold text-red mt-2 uppercase tracking-widest">Uploading... {progress}%</p>
          </div>
        )}
      </div>

      {/* Media Grid */}
      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="aspect-square bg-paper rounded-xl animate-pulse" />
          ))}
        </div>
      ) : filteredFiles.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {filteredFiles.map((file) => {
            const isImage = file.metadata.mimetype?.startsWith("image/");
            const { data } = supabase.storage.from("media").getPublicUrl(file.name);
            
            return (
              <div key={file.id} className="relative aspect-square rounded-xl overflow-hidden bg-paper border border-gray-lt/10 group">
                {isImage ? (
                  <Image 
                    src={data.publicUrl} 
                    alt={file.name} 
                    fill 
                    className="object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-gray-lt gap-2">
                    <VideoIcon size={32} />
                    <span className="text-[10px] font-bold uppercase tracking-widest">{file.name.split('.').pop()}</span>
                  </div>
                )}
                
                {/* Hover Overlay */}
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-3">
                  <div className="min-w-0">
                    <p className="text-white text-[10px] font-bold truncate uppercase tracking-wider">{file.name}</p>
                    <p className="text-white/60 text-[9px] font-medium mt-0.5">{formatSize(file.metadata.size)}</p>
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => copyUrl(file.name)}
                      className="flex-1 bg-white/20 hover:bg-white/30 backdrop-blur-md text-white p-2 rounded-lg flex items-center justify-center transition-all"
                      title="Copy URL"
                    >
                      <Copy size={14} />
                    </button>
                    <button 
                      onClick={() => handleDelete(file.name)}
                      className="flex-1 bg-red/80 hover:bg-red text-white p-2 rounded-lg flex items-center justify-center transition-all"
                      title="Delete"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="py-20 text-center bg-white rounded-2xl border border-gray-lt/10">
          <div className="flex flex-col items-center gap-3 text-gray-lt">
            <ImageIcon size={48} strokeWidth={1} />
            <p className="text-sm font-medium">No media files found</p>
          </div>
        </div>
      )}
    </div>
  );
}
