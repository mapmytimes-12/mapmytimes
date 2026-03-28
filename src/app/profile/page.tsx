"use client";

import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { createClient } from "@/utils/supabase/client";
import { useRouter } from "next/navigation";
import { Article, User as UserType } from "@/types";
import { useToast } from "@/components/ui/Toast";
import Button from "@/components/ui/Button";
import NewsCard from "@/components/ui/NewsCard";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import Image from "next/image";
import { 
  User, 
  Settings, 
  Bookmark, 
  History, 
  Camera, 
  Mail, 
  LogOut, 
  ShieldCheck,
  ChevronRight,
  Bell
} from "lucide-react";
import clsx from "clsx";

type Tab = "saved" | "history" | "settings";

export default function ProfilePage() {
  const [activeTab, setActiveTab] = useState<Tab>("saved");
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<UserType | null>(null);
  const [loading, setLoading] = useState(true);
  const [savedArticles, setSavedArticles] = useState<Article[]>([]);
  const [readingHistory, setReadingHistory] = useState<Article[]>([]);
  const [updating, setUpdating] = useState(false);
  
  // Settings form state
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    newsletter: false,
  });

  const fileInputRef = useRef<HTMLInputElement>(null);
  const supabase = useMemo(() => createClient(), []);
  const router = useRouter();
  const { showToast } = useToast();

  const fetchProfile = useCallback(async (userId: string) => {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', userId)
      .single() as { data: any | null; error: any };

    if (!error && data) {
      const profileData: UserType = {
        id: data.id,
        name: data.name,
        email: data.email,
        role: data.role,
        avatarUrl: data.avatar_url,
        createdAt: data.created_at,
      };
      setProfile(profileData);
      setFormData({
        name: data.name || "",
        email: data.email || "",
        newsletter: true, // Assuming newsletter pref for now
      });
    }
  }, [supabase]);

  const fetchSavedArticles = useCallback(async (userId: string) => {
    const { data, error } = await supabase
      .from('saved_articles')
      .select('*, articles(*, categories(*), authors(*))')
      .eq('user_id', userId)
      .order('saved_at', { ascending: false }) as { data: any[] | null; error: any };

    if (!error && data) {
      const articles = data.map(row => mapArticle(row.articles));
      setSavedArticles(articles);
    }
  }, [supabase]);

  const fetchReadingHistory = useCallback(async (userId: string) => {
    const { data, error } = await supabase
      .from('reading_history')
      .select('*, articles(*, categories(*), authors(*))')
      .eq('user_id', userId)
      .order('read_at', { ascending: false })
      .limit(20) as { data: any[] | null; error: any };

    if (!error && data) {
      const articles = data.map(row => mapArticle(row.articles));
      setReadingHistory(articles);
    }
  }, [supabase]);

  useEffect(() => {
    let isActive = true;

    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push("/login?next=/profile");
        return;
      }

      if (!isActive) return;
      setUser(user);

      await Promise.all([
        fetchProfile(user.id),
        fetchSavedArticles(user.id),
        fetchReadingHistory(user.id)
      ]);

      if (isActive) setLoading(false);
    };

    init();
    return () => {
      isActive = false;
    };
  }, [fetchProfile, fetchReadingHistory, fetchSavedArticles, router, supabase]);

  const mapArticle = (row: any): Article => ({
    id: row.id,
    slug: row.slug,
    title: row.title,
    titleHindi: row.title_hindi,
    excerpt: row.excerpt,
    content: row.content,
    categoryId: row.category_id,
    authorId: row.author_id,
    publishedAt: row.published_at,
    imageUrl: row.image_url,
    tags: row.tags,
    lang: row.lang,
    isBreaking: row.is_breaking || false,
    isFeatured: row.is_featured || false,
    readTime: row.read_time,
    views: row.views || 0,
    status: row.status,
    createdAt: row.created_at,
    category: row.categories ? {
      id: row.categories.id,
      slug: row.categories.slug,
      name: row.categories.name,
      nameHindi: row.categories.name_hindi,
      color: row.categories.color,
    } : undefined,
    author: row.authors ? {
      id: row.authors.id,
      name: row.authors.name,
      nameHindi: row.authors.name_hindi,
      role: row.authors.role,
      avatarUrl: row.authors.avatar_url,
      bio: row.authors.bio,
      userId: row.authors.user_id,
    } : undefined,
  });

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setUpdating(true);
    try {
      // 1. Update Supabase Auth
      const { error: authError } = await supabase.auth.updateUser({
        email: formData.email,
        data: { full_name: formData.name }
      });
      if (authError) throw authError;

      // 2. Update users table
      const { error: dbError } = await (supabase.from('users') as any)
        .update({
          name: formData.name,
          email: formData.email,
        })
        .eq('id', user.id);
      if (dbError) throw dbError;

      showToast("Profile updated successfully!", "success");
      await fetchProfile(user.id);
    } catch (error: any) {
      showToast(error.message || "Failed to update profile", "error");
    } finally {
      setUpdating(false);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    setUpdating(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}-${Math.random()}.${fileExt}`;
      const filePath = `avatars/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath);

      // Update auth and db
      await supabase.auth.updateUser({
        data: { avatar_url: publicUrl }
      });

      await (supabase.from('users') as any)
        .update({ avatar_url: publicUrl })
        .eq('id', user.id);

      showToast("Avatar updated successfully!", "success");
      await fetchProfile(user.id);
    } catch (error: any) {
      showToast(error.message || "Failed to upload avatar", "error");
    } finally {
      setUpdating(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/");
    showToast("Logged out successfully", "success");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-paper">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-paper pb-20">
      {/* Profile Header */}
      <div className="bg-white border-b border-gray-lt/10">
        <div className="max-w-6xl mx-auto px-6 py-12 md:py-20">
          <div className="flex flex-col md:flex-row items-center md:items-end gap-8 md:gap-12">
            {/* Avatar */}
            <div className="relative group">
              <div className="w-32 h-32 md:w-48 md:h-48 rounded-[40px] bg-paper-warm border-4 border-white shadow-2xl overflow-hidden flex items-center justify-center transition-transform group-hover:scale-[1.02]">
                {profile?.avatarUrl ? (
                  <Image
                    src={profile.avatarUrl}
                    alt={profile.name || "Avatar"}
                    width={192}
                    height={192}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User size={64} className="text-gray-lt" />
                )}
              </div>
              <button 
                onClick={() => fileInputRef.current?.click()}
                disabled={updating}
                className="absolute -bottom-2 -right-2 bg-red text-white p-4 rounded-2xl shadow-xl hover:bg-red-dark transition-all transform hover:scale-110 active:scale-95 disabled:opacity-50"
              >
                <Camera size={20} />
              </button>
              <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept="image/*"
                onChange={handleAvatarUpload}
              />
            </div>

            {/* Info */}
            <div className="flex-1 text-center md:text-left space-y-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
                  <h1 className="text-4xl md:text-5xl font-playfair font-black text-ink">
                    {profile?.name || "Member"}
                  </h1>
                  <span className="bg-red/10 text-red px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-1.5 border border-red/20">
                    <ShieldCheck size={12} />
                    {profile?.role || "Reader"}
                  </span>
                </div>
                <p className="text-gray font-medium flex items-center justify-center md:justify-start gap-2">
                  <Mail size={16} className="text-gray-lt" />
                  {profile?.email}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center md:justify-start gap-4">
                <Button 
                  onClick={handleLogout}
                  className="!bg-ink !text-white px-8 h-12 rounded-xl text-[11px] font-black uppercase tracking-widest flex items-center gap-2 hover:!bg-red transition-all shadow-lg"
                >
                  <LogOut size={16} /> Logout
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs & Content */}
      <div className="max-w-6xl mx-auto px-6 mt-12">
        <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-12">
          {/* Navigation */}
          <aside className="space-y-2">
            <button 
              onClick={() => setActiveTab("saved")}
              className={clsx(
                "w-full flex items-center justify-between px-6 py-4 rounded-2xl font-black uppercase tracking-widest text-[11px] transition-all group",
                activeTab === "saved" ? "bg-ink text-white shadow-xl shadow-ink/20" : "bg-white text-gray hover:bg-white/50"
              )}
            >
              <span className="flex items-center gap-3">
                <Bookmark size={18} className={activeTab === "saved" ? "text-red" : "text-gray-lt group-hover:text-red transition-colors"} />
                Saved Articles
              </span>
              <ChevronRight size={16} className={activeTab === "saved" ? "opacity-100" : "opacity-0"} />
            </button>
            <button 
              onClick={() => setActiveTab("history")}
              className={clsx(
                "w-full flex items-center justify-between px-6 py-4 rounded-2xl font-black uppercase tracking-widest text-[11px] transition-all group",
                activeTab === "history" ? "bg-ink text-white shadow-xl shadow-ink/20" : "bg-white text-gray hover:bg-white/50"
              )}
            >
              <span className="flex items-center gap-3">
                <History size={18} className={activeTab === "history" ? "text-red" : "text-gray-lt group-hover:text-red transition-colors"} />
                Reading History
              </span>
              <ChevronRight size={16} className={activeTab === "history" ? "opacity-100" : "opacity-0"} />
            </button>
            <button 
              onClick={() => setActiveTab("settings")}
              className={clsx(
                "w-full flex items-center justify-between px-6 py-4 rounded-2xl font-black uppercase tracking-widest text-[11px] transition-all group",
                activeTab === "settings" ? "bg-ink text-white shadow-xl shadow-ink/20" : "bg-white text-gray hover:bg-white/50"
              )}
            >
              <span className="flex items-center gap-3">
                <Settings size={18} className={activeTab === "settings" ? "text-red" : "text-gray-lt group-hover:text-red transition-colors"} />
                Settings
              </span>
              <ChevronRight size={16} className={activeTab === "settings" ? "opacity-100" : "opacity-0"} />
            </button>
          </aside>

          {/* Tab Panels */}
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            {activeTab === "saved" && (
              <div className="space-y-8">
                <div className="flex items-center justify-between">
                  <h2 className="font-playfair text-3xl font-black text-ink italic">Saved Articles</h2>
                  <span className="text-[11px] font-black uppercase tracking-widest text-gray-lt bg-gray-lt/10 px-4 py-1 rounded-full">
                    {savedArticles.length} items
                  </span>
                </div>
                {savedArticles.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {savedArticles.map(article => (
                      <NewsCard key={article.id} article={article} variant="mini" />
                    ))}
                  </div>
                ) : (
                  <div className="bg-white rounded-3xl border-2 border-dashed border-gray-lt/10 p-20 text-center space-y-4">
                    <Bookmark size={48} className="mx-auto text-gray-lt/30" />
                    <p className="text-gray font-medium">You haven't saved any articles yet.</p>
                    <Button onClick={() => router.push("/")} className="!bg-red text-white px-8 h-11 rounded-xl font-black uppercase tracking-widest shadow-lg">
                      Explore News
                    </Button>
                  </div>
                )}
              </div>
            )}

            {activeTab === "history" && (
              <div className="space-y-8">
                <div className="flex items-center justify-between">
                  <h2 className="font-playfair text-3xl font-black text-ink italic">Reading History</h2>
                  <span className="text-[11px] font-black uppercase tracking-widest text-gray-lt bg-gray-lt/10 px-4 py-1 rounded-full">
                    Last 20 articles
                  </span>
                </div>
                {readingHistory.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {readingHistory.map(article => (
                      <NewsCard key={article.id} article={article} variant="mini" />
                    ))}
                  </div>
                ) : (
                  <div className="bg-white rounded-3xl border-2 border-dashed border-gray-lt/10 p-20 text-center space-y-4">
                    <History size={48} className="mx-auto text-gray-lt/30" />
                    <p className="text-gray font-medium">Your reading history is empty.</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === "settings" && (
              <div className="space-y-8">
                <h2 className="font-playfair text-3xl font-black text-ink italic">Account Settings</h2>
                
                <form onSubmit={handleUpdateProfile} className="bg-white rounded-[32px] border border-gray-lt/10 p-8 md:p-12 space-y-8 shadow-sm">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                      <label className="text-[11px] font-black uppercase tracking-widest text-gray flex items-center gap-2">
                        <User size={14} className="text-red" /> Full Name
                      </label>
                      <input 
                        type="text" 
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                        placeholder="e.g. John Doe"
                        className="w-full bg-paper-warm/50 border border-gray-lt/10 rounded-2xl px-6 py-4 outline-none focus:border-red transition-all font-medium text-ink shadow-inner"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[11px] font-black uppercase tracking-widest text-gray flex items-center gap-2">
                        <Mail size={14} className="text-red" /> Email Address
                      </label>
                      <input 
                        type="email" 
                        value={formData.email}
                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                        placeholder="your@email.com"
                        className="w-full bg-paper-warm/50 border border-gray-lt/10 rounded-2xl px-6 py-4 outline-none focus:border-red transition-all font-medium text-ink shadow-inner"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-4 pt-4">
                    <div className="flex items-center justify-between p-6 bg-paper-warm/30 rounded-2xl border border-gray-lt/5">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-white border border-gray-lt/10 flex items-center justify-center text-red">
                          <Bell size={24} />
                        </div>
                        <div>
                          <p className="text-sm font-black text-ink uppercase tracking-wider">Newsletter Preference</p>
                          <p className="text-xs text-gray">Receive daily top stories from MapMyTimes</p>
                        </div>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input 
                          type="checkbox" 
                          className="sr-only peer" 
                          checked={formData.newsletter}
                          onChange={(e) => setFormData({...formData, newsletter: e.target.checked})}
                        />
                        <div className="w-14 h-7 bg-gray-lt/20 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[4px] after:left-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-[20px] after:w-[24px] after:transition-all peer-checked:bg-red"></div>
                      </label>
                    </div>
                  </div>

                  <div className="pt-6 flex justify-end">
                    <Button 
                      type="submit" 
                      loading={updating}
                      className="!bg-red text-white px-12 h-14 rounded-2xl font-black uppercase tracking-[0.2em] shadow-xl shadow-red/20 hover:scale-[1.02] active:scale-[0.98] transition-all"
                    >
                      Save Changes
                    </Button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
