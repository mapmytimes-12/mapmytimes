"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { createClient } from "@/utils/supabase/client";
import { normalizeRole } from "@/lib/role";
import type { Role } from "@/types";
import { 
  getUserProfile, 
  updateUserProfile, 
  getSiteSettings, 
  updateSiteSettings,
  updateUserNotifications
} from "@/lib/supabase/queries";
import { useToast } from "@/components/ui/Toast";
import Button from "@/components/ui/Button";
import { getAuditLog, createRoleRequest } from "@/utils/supabase/queries";
import { 
  User, 
  Settings, 
  Bell, 
  Camera, 
  Twitter, 
  Instagram, 
  Linkedin, 
  Globe, 
  Layout, 
  Zap, 
  Lock, 
  Save,
  Loader2,
  CheckCircle2
} from "lucide-react";
import clsx from "clsx";
import Image from "next/image";

type SettingsTab = "profile" | "site" | "notifications";

export default function DashboardSettingsPage() {
  const [activeTab, setActiveTab] = useState<SettingsTab>("profile");
  const [user, setUser] = useState<any>(null);
  const [role, setRole] = useState<Role>("INTERN");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  // Profile state
  const [profileData, setProfileData] = useState({
    name: "",
    bio: "",
    twitter: "",
    instagram: "",
    linkedin: "",
    avatarUrl: ""
  });

  // Site settings state
  const [siteData, setSiteData] = useState({
    siteName: "MapMyTimes",
    tagline: "India's Voice, Your Story",
    breakingNewsEnabled: true,
    footerText: "© 2026 MapMyTimes. All rights reserved.",
    facebookUrl: "",
    twitterUrl: ""
  });

  // Notifications state
  const [notifData, setNotifData] = useState({
    newComment: true,
    articlePublished: true,
    breakingNews: true,
    teamMention: true,
    analyticsDigest: false
  });

  const [passwords, setPasswords] = useState({
    current: "",
    new: "",
    confirm: ""
  });

  const fileInputRef = useRef<HTMLInputElement>(null);
  const supabase = useMemo(() => createClient(), []);
  const { showToast } = useToast();
  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [roleRequest, setRoleRequest] = useState({ requestedRole: "REPORTER" as Role, reason: "" });
  const [requestingRole, setRequestingRole] = useState(false);

  useEffect(() => {
    if (!user?.id) return;
    let isActive = true;
    const run = async () => {
      try {
        const data = await getAuditLog({ userId: user.id });
        if (isActive) setRecentActivity((data || []).slice(0, 10));
      } catch {
        if (isActive) setRecentActivity([]);
      }
    };
    run();
    return () => {
      isActive = false;
    };
  }, [user?.id]);

  const handleRoleRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!roleRequest.reason.trim() || roleRequest.reason.trim().length < 20) {
      showToast("Please provide a reason (min 20 characters)", "error");
      return;
    }
    setRequestingRole(true);
    try {
      await createRoleRequest(roleRequest.requestedRole, roleRequest.reason.trim());
      showToast("Role upgrade request submitted", "success");
      setRoleRequest((p) => ({ ...p, reason: "" }));
    } catch (err: any) {
      showToast(err.message || "Failed to submit request", "error");
    } finally {
      setRequestingRole(false);
    }
  };

  useEffect(() => {
    let isActive = true;

    const run = async () => {
      setLoading(true);
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;
        if (!isActive) return;

        setUser(user);

        const defaultNotifications = {
          newComment: true,
          articlePublished: true,
          breakingNews: true,
          teamMention: true,
          analyticsDigest: false,
        };

        const [profile, site, notifications] = await Promise.all([
          getUserProfile(user.id),
          getSiteSettings(),
          Promise.resolve(user.user_metadata?.notifications_pref || defaultNotifications)
        ]);

        if (!isActive) return;

        setRole(normalizeRole(profile?.role ?? user.user_metadata?.role));

        if (profile) {
          setProfileData({
            name: profile.name || "",
            bio: profile.bio || "",
            twitter: profile.social_links?.twitter || "",
            instagram: profile.social_links?.instagram || "",
            linkedin: profile.social_links?.linkedin || "",
            avatarUrl: profile.avatar_url || ""
          });
        }

        if (Object.keys(site).length > 0) {
          setSiteData(prev => ({ ...prev, ...site }));
        }

        setNotifData(notifications);
      } catch (error) {
        if (isActive) showToast("Failed to fetch settings", "error");
      } finally {
        if (isActive) setLoading(false);
      }
    };

    run();
    return () => {
      isActive = false;
    };
  }, [showToast, supabase]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateUserProfile(user.id, {
        name: profileData.name,
        bio: profileData.bio,
        social_links: {
          twitter: profileData.twitter,
          instagram: profileData.instagram,
          linkedin: profileData.linkedin
        }
      });
      showToast("Profile updated successfully", "success");
    } catch (error) {
      showToast("Failed to update profile", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleSaveSite = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateSiteSettings(siteData);
      showToast("Site settings updated", "success");
    } catch (error) {
      showToast("Failed to update site settings", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleSaveNotifs = async () => {
    setSaving(true);
    try {
      await updateUserNotifications(user.id, notifData);
      showToast("Notification preferences updated", "success");
    } catch (error) {
      showToast("Failed to update preferences", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    setSaving(true);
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

      await updateUserProfile(user.id, { avatar_url: publicUrl });
      setProfileData({ ...profileData, avatarUrl: publicUrl });
      showToast("Avatar updated successfully", "success");
    } catch (error) {
      showToast("Failed to upload avatar", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwords.new !== passwords.confirm) {
      showToast("New passwords do not match", "error");
      return;
    }
    setSaving(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: passwords.new });
      if (error) throw error;
      showToast("Password changed successfully", "success");
      setPasswords({ current: "", new: "", confirm: "" });
    } catch (error: any) {
      showToast(error.message || "Failed to change password", "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center py-20 gap-4">
        <Loader2 className="animate-spin text-red" size={40} />
        <p className="text-gray text-sm font-medium">Loading settings...</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-8 space-y-10">
      <div className="space-y-2">
        <h1 className="text-3xl font-black text-ink flex items-center gap-3 font-playfair italic">
          <Settings size={32} className="text-red" /> Dashboard Settings
        </h1>
        <p className="text-gray">Configure your personal profile and site-wide preferences.</p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-lt/10">
        <button 
          onClick={() => setActiveTab("profile")}
          className={clsx(
            "px-8 py-4 text-[11px] font-black uppercase tracking-widest transition-all relative",
            activeTab === "profile" ? "text-red" : "text-gray hover:text-ink"
          )}
        >
          My Profile
          {activeTab === "profile" && <div className="absolute bottom-0 left-0 right-0 h-1 bg-red" />}
        </button>
        {(role === "ADMIN" || role === "SUPER_ADMIN") && (
          <button 
            onClick={() => setActiveTab("site")}
            className={clsx(
              "px-8 py-4 text-[11px] font-black uppercase tracking-widest transition-all relative",
              activeTab === "site" ? "text-red" : "text-gray hover:text-ink"
            )}
          >
            Site Settings
            {activeTab === "site" && <div className="absolute bottom-0 left-0 right-0 h-1 bg-red" />}
          </button>
        )}
        <button 
          onClick={() => setActiveTab("notifications")}
          className={clsx(
            "px-8 py-4 text-[11px] font-black uppercase tracking-widest transition-all relative",
            activeTab === "notifications" ? "text-red" : "text-gray hover:text-ink"
          )}
        >
          Notifications
          {activeTab === "notifications" && <div className="absolute bottom-0 left-0 right-0 h-1 bg-red" />}
        </button>
      </div>

      <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
        {activeTab === "profile" && (
          <div className="space-y-10">
            {/* Profile Section */}
            <form onSubmit={handleSaveProfile} className="bg-white rounded-[32px] border border-gray-lt/10 p-10 space-y-10 shadow-sm">
              <div className="flex flex-col md:flex-row gap-10 items-start">
                {/* Avatar Column */}
                <div className="relative group mx-auto md:mx-0">
                  <div className="w-32 h-32 md:w-40 md:h-40 rounded-[32px] bg-paper-warm border-4 border-white shadow-xl overflow-hidden flex items-center justify-center">
                    {profileData.avatarUrl ? (
                      <Image
                        src={profileData.avatarUrl}
                        alt="Avatar"
                        width={160}
                        height={160}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <User size={48} className="text-gray-lt" />
                    )}
                  </div>
                  <button 
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute -bottom-2 -right-2 bg-red text-white p-3 rounded-2xl shadow-xl hover:bg-red-dark transition-all transform hover:scale-110"
                  >
                    <Camera size={18} />
                  </button>
                  <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleAvatarUpload} />
                </div>

                {/* Info Column */}
                <div className="flex-1 space-y-6 w-full">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-gray">Full Name</label>
                      <input 
                        type="text" 
                        value={profileData.name}
                        onChange={(e) => setProfileData({...profileData, name: e.target.value})}
                        className="w-full bg-paper-warm/30 border border-gray-lt/10 rounded-2xl px-5 py-3.5 text-sm outline-none focus:border-red transition-all"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-gray">Bio</label>
                      <textarea 
                        value={profileData.bio}
                        onChange={(e) => setProfileData({...profileData, bio: e.target.value})}
                        className="w-full bg-paper-warm/30 border border-gray-lt/10 rounded-2xl px-5 py-3.5 text-sm outline-none focus:border-red transition-all h-24 resize-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-gray flex items-center gap-2">
                        <Twitter size={14} className="text-blue-400" /> Twitter
                      </label>
                      <input 
                        type="text" 
                        placeholder="@username"
                        value={profileData.twitter}
                        onChange={(e) => setProfileData({...profileData, twitter: e.target.value})}
                        className="w-full bg-paper-warm/30 border border-gray-lt/10 rounded-2xl px-5 py-3.5 text-sm outline-none focus:border-red transition-all"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-gray flex items-center gap-2">
                        <Instagram size={14} className="text-pink-500" /> Instagram
                      </label>
                      <input 
                        type="text" 
                        placeholder="@username"
                        value={profileData.instagram}
                        onChange={(e) => setProfileData({...profileData, instagram: e.target.value})}
                        className="w-full bg-paper-warm/30 border border-gray-lt/10 rounded-2xl px-5 py-3.5 text-sm outline-none focus:border-red transition-all"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-gray flex items-center gap-2">
                        <Linkedin size={14} className="text-blue-700" /> LinkedIn
                      </label>
                      <input 
                        type="text" 
                        placeholder="profile-url"
                        value={profileData.linkedin}
                        onChange={(e) => setProfileData({...profileData, linkedin: e.target.value})}
                        className="w-full bg-paper-warm/30 border border-gray-lt/10 rounded-2xl px-5 py-3.5 text-sm outline-none focus:border-red transition-all"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-4">
                <Button 
                  type="submit" 
                  loading={saving}
                  className="!bg-red text-white px-10 h-12 rounded-xl text-[11px] font-black uppercase tracking-widest flex items-center gap-2 shadow-lg shadow-red/20"
                >
                  <Save size={16} /> Save Profile
                </Button>
              </div>
            </form>

            {/* Change Password */}
            <form onSubmit={handleChangePassword} className="bg-white rounded-[32px] border border-gray-lt/10 p-10 space-y-8 shadow-sm">
              <div className="flex items-center gap-3">
                <Lock size={20} className="text-red" />
                <h2 className="text-xl font-black text-ink font-playfair italic">Change Password</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray">Current Password</label>
                  <input 
                    type="password" 
                    value={passwords.current}
                    onChange={(e) => setPasswords({...passwords, current: e.target.value})}
                    className="w-full bg-paper-warm/30 border border-gray-lt/10 rounded-2xl px-5 py-3.5 text-sm outline-none focus:border-red transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray">New Password</label>
                  <input 
                    type="password" 
                    value={passwords.new}
                    onChange={(e) => setPasswords({...passwords, new: e.target.value})}
                    className="w-full bg-paper-warm/30 border border-gray-lt/10 rounded-2xl px-5 py-3.5 text-sm outline-none focus:border-red transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray">Confirm New Password</label>
                  <input 
                    type="password" 
                    value={passwords.confirm}
                    onChange={(e) => setPasswords({...passwords, confirm: e.target.value})}
                    className="w-full bg-paper-warm/30 border border-gray-lt/10 rounded-2xl px-5 py-3.5 text-sm outline-none focus:border-red transition-all"
                  />
                </div>
              </div>
              <div className="flex justify-end">
                <Button 
                  type="submit" 
                  loading={saving}
                  className="!bg-ink !text-white px-10 h-12 rounded-xl text-[11px] font-black uppercase tracking-widest flex items-center gap-2 shadow-lg"
                >
                  Update Password
                </Button>
              </div>
            </form>
          </div>
        )}

        {activeTab === "site" && (role === "ADMIN" || role === "SUPER_ADMIN") && (
          <form onSubmit={handleSaveSite} className="bg-white rounded-[32px] border border-gray-lt/10 p-10 space-y-10 shadow-sm">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <div className="space-y-6">
                <div className="flex items-center gap-3">
                  <Globe size={20} className="text-red" />
                  <h2 className="text-xl font-black text-ink font-playfair italic">General Settings</h2>
                </div>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray">Site Name</label>
                    <input 
                      type="text" 
                      value={siteData.siteName}
                      onChange={(e) => setSiteData({...siteData, siteName: e.target.value})}
                      className="w-full bg-paper-warm/30 border border-gray-lt/10 rounded-2xl px-5 py-3.5 text-sm outline-none focus:border-red transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray">Tagline</label>
                    <input 
                      type="text" 
                      value={siteData.tagline}
                      onChange={(e) => setSiteData({...siteData, tagline: e.target.value})}
                      className="w-full bg-paper-warm/30 border border-gray-lt/10 rounded-2xl px-5 py-3.5 text-sm outline-none focus:border-red transition-all"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div className="flex items-center gap-3">
                  <Layout size={20} className="text-red" />
                  <h2 className="text-xl font-black text-ink font-playfair italic">Content & Display</h2>
                </div>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-paper-warm/20 rounded-2xl border border-gray-lt/5">
                    <div className="flex items-center gap-3">
                      <Zap size={18} className="text-red" />
                      <span className="text-sm font-bold text-ink">Global Breaking News</span>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        className="sr-only peer" 
                        checked={siteData.breakingNewsEnabled}
                        onChange={(e) => setSiteData({...siteData, breakingNewsEnabled: e.target.checked})}
                      />
                      <div className="w-11 h-6 bg-gray-lt/20 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red"></div>
                    </label>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray">Footer Copyright Text</label>
                    <input 
                      type="text" 
                      value={siteData.footerText}
                      onChange={(e) => setSiteData({...siteData, footerText: e.target.value})}
                      className="w-full bg-paper-warm/30 border border-gray-lt/10 rounded-2xl px-5 py-3.5 text-sm outline-none focus:border-red transition-all"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-4">
              <Button 
                type="submit" 
                loading={saving}
                className="!bg-red text-white px-10 h-12 rounded-xl text-[11px] font-black uppercase tracking-widest flex items-center gap-2 shadow-lg shadow-red/20"
              >
                <Save size={16} /> Save Site Settings
              </Button>
            </div>
          </form>
        )}

        {activeTab === "notifications" && (
          <div className="bg-white rounded-[32px] border border-gray-lt/10 p-10 space-y-10 shadow-sm">
            <div className="flex items-center gap-3">
              <Bell size={20} className="text-red" />
              <h2 className="text-xl font-black text-ink font-playfair italic">Notification Preferences</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                { id: 'newComment', label: 'New Comments', desc: 'Notify when someone comments on your articles' },
                { id: 'articlePublished', label: 'Article Published', desc: 'Get alerted when a new story goes live' },
                { id: 'breakingNews', label: 'Breaking News', desc: 'Instant alerts for critical updates' },
                { id: 'teamMention', label: 'Team Mentions', desc: 'When someone tags you in a dashboard comment' },
                { id: 'analyticsDigest', label: 'Weekly Analytics', desc: 'Receive a summary of your traffic performance' }
              ].map((item) => (
                <div key={item.id} className="flex items-center justify-between p-6 bg-paper-warm/20 rounded-2xl border border-gray-lt/5 hover:border-red/20 transition-all group">
                  <div className="space-y-1">
                    <p className="text-sm font-black text-ink uppercase tracking-wider group-hover:text-red transition-colors">{item.label}</p>
                    <p className="text-xs text-gray">{item.desc}</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input 
                      type="checkbox" 
                      className="sr-only peer" 
                      checked={notifData[item.id as keyof typeof notifData]}
                      onChange={(e) => setNotifData({...notifData, [item.id]: e.target.checked})}
                    />
                    <div className="w-14 h-7 bg-gray-lt/20 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[3px] after:left-[3px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red"></div>
                  </label>
                </div>
              ))}
            </div>

            <div className="flex justify-end pt-4">
              <Button 
                onClick={handleSaveNotifs}
                loading={saving}
                className="!bg-red text-white px-10 h-12 rounded-xl text-[11px] font-black uppercase tracking-widest flex items-center gap-2 shadow-lg shadow-red/20"
              >
                <CheckCircle2 size={16} /> Save Preferences
              </Button>
            </div>
          </div>
        )}

        <div className="bg-white rounded-[32px] border border-gray-lt/10 p-10 space-y-10 shadow-sm">
          <div className="flex items-center gap-3">
            <Lock size={20} className="text-red" />
            <h2 className="text-xl font-black text-ink font-playfair italic">Role Upgrade Request</h2>
          </div>

          <form onSubmit={handleRoleRequest} className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-gray">Requested Role</label>
              <select
                value={roleRequest.requestedRole}
                onChange={(e) => setRoleRequest((p) => ({ ...p, requestedRole: e.target.value as Role }))}
                className="w-full bg-paper-warm/30 border border-gray-lt/10 rounded-2xl px-5 py-3.5 text-sm outline-none focus:border-red transition-all"
              >
                {["REPORTER","SR_REPORTER","EDITOR","EDITOR_IN_CHIEF","ADMIN"].map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>
            <div className="space-y-2 md:col-span-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-gray">Reason</label>
              <textarea
                value={roleRequest.reason}
                onChange={(e) => setRoleRequest((p) => ({ ...p, reason: e.target.value }))}
                className="w-full bg-paper-warm/30 border border-gray-lt/10 rounded-2xl px-5 py-3.5 text-sm outline-none focus:border-red transition-all min-h-[120px]"
                placeholder="Why do you need this role? (min 20 chars)"
                required
              />
            </div>
            <div className="flex justify-end md:col-span-2">
              <Button
                type="submit"
                loading={requestingRole}
                className="!bg-red text-white px-10 h-12 rounded-xl text-[11px] font-black uppercase tracking-widest flex items-center gap-2 shadow-lg shadow-red/20"
              >
                <CheckCircle2 size={16} /> Submit Request
              </Button>
            </div>
          </form>
        </div>

        <div className="bg-white rounded-[32px] border border-gray-lt/10 p-10 space-y-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Settings size={20} className="text-red" />
              <h2 className="text-xl font-black text-ink font-playfair italic">Your Recent Activity</h2>
            </div>
          </div>

          {recentActivity.length > 0 ? (
            <div className="divide-y divide-gray-lt/10">
              {recentActivity.map((a) => (
                <div key={a.id} className="py-4 flex items-center justify-between gap-6">
                  <div className="min-w-0">
                    <p className="text-sm font-black text-ink truncate">{a.action}</p>
                    <p className="text-[11px] text-gray uppercase tracking-widest font-bold">
                      {a.target_type}{a.target_id ? `:${a.target_id}` : ""}
                    </p>
                  </div>
                  <span className="text-[11px] font-bold text-gray whitespace-nowrap">
                    {a.created_at ? new Date(a.created_at).toLocaleString() : ""}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray">No activity yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
