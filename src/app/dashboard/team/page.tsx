"use client";

import { useState, useEffect } from "react";
import { 
  getTeamMembers, 
  updateUserRole, 
  deleteUser,
  getCategories 
} from "@/lib/supabase/queries";
import { useToast } from "@/components/ui/Toast";
import Image from "next/image";
import { normalizeRole } from "@/lib/role";
import { 
  Users, 
  Plus, 
  Mail, 
  PenTool, 
  X,
  User as UserIcon,
  Loader2,
  CheckCircle2,
  Trash2
} from "lucide-react";
import { format } from "date-fns";
import clsx from "clsx";
import Button from "@/components/ui/Button";

export default function TeamManagementPage() {
  const [team, setTeam] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("journalist");
  const [sendingInvite, setSendingInvite] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    let isActive = true;

    const run = async () => {
      setLoading(true);
      try {
        const [members, cats] = await Promise.all([
          getTeamMembers(),
          getCategories()
        ]);
        if (!isActive) return;
        setTeam(members);
        setCategories(cats);
      } catch (error) {
        if (isActive) showToast("Failed to fetch team data", "error");
      } finally {
        if (isActive) setLoading(false);
      }
    };

    run();
    return () => {
      isActive = false;
    };
  }, [showToast]);

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setSendingInvite(true);
    try {
      // In a real app, you would call supabase.auth.admin.inviteUserByEmail()
      // But for this project, let's simulate the success.
      await new Promise(resolve => setTimeout(resolve, 1500));
      showToast(`Invite sent to ${inviteEmail}`, "success");
      setShowInviteModal(false);
      setInviteEmail("");
    } catch (error) {
      showToast("Failed to send invite", "error");
    } finally {
      setSendingInvite(false);
    }
  };

  const handleUpdateRole = async (userId: string, newRole: string) => {
    try {
      await updateUserRole(userId, newRole);
      setTeam(prev => prev.map(m => m.id === userId ? { ...m, role: newRole } : m));
      showToast("Role updated", "success");
    } catch (error) {
      showToast("Failed to update role", "error");
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!confirm("Are you sure you want to remove this team member?")) return;
    try {
      await deleteUser(userId);
      setTeam(prev => prev.filter(m => m.id !== userId));
      showToast("Member removed", "success");
    } catch (error) {
      showToast("Failed to remove member", "error");
    }
  };

  const roleBadgeStyles = {
    admin: "bg-red/10 text-red border-red/20",
    editor: "bg-purple-100 text-purple-700 border-purple-200",
    journalist: "bg-blue-100 text-blue-700 border-blue-200",
    reader: "bg-gray-lt/10 text-gray border-gray-lt/20"
  };

  return (
    <div className="space-y-10 p-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black text-ink flex items-center gap-3">
            <Users size={32} className="text-red" />
            Newsroom Team
          </h1>
          <p className="text-gray mt-2">Manage roles and permissions for your staff.</p>
        </div>
        <Button 
          onClick={() => setShowInviteModal(true)}
          className="!bg-red text-white px-8 h-12 rounded-xl text-[11px] font-black uppercase tracking-widest flex items-center gap-2 shadow-lg shadow-red/20"
        >
          <Plus size={16} /> Invite Member
        </Button>
      </div>

      {/* Team Table */}
      <div className="bg-white rounded-3xl border border-gray-lt/10 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-paper-warm/30 border-b border-gray-lt/10">
                <th className="px-6 py-5 text-[11px] font-black uppercase tracking-[0.2em] text-gray">Avatar + Name</th>
                <th className="px-6 py-5 text-[11px] font-black uppercase tracking-[0.2em] text-gray">Role</th>
                <th className="px-6 py-5 text-[11px] font-black uppercase tracking-[0.2em] text-gray">Articles</th>
                <th className="px-6 py-5 text-[11px] font-black uppercase tracking-[0.2em] text-gray">Joined Date</th>
                <th className="px-6 py-5 text-[11px] font-black uppercase tracking-[0.2em] text-gray text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-lt/5">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-20 text-center">
                    <Loader2 className="animate-spin text-red mx-auto" size={32} />
                  </td>
                </tr>
              ) : team.map((member) => (
                <tr key={member.id} className="hover:bg-paper-warm/10 transition-colors">
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-paper-warm border border-gray-lt/10 flex items-center justify-center overflow-hidden shrink-0">
                        {member.avatar_url ? (
                          <Image
                            src={member.avatar_url}
                            alt={member.name || "Avatar"}
                            width={40}
                            height={40}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <UserIcon size={20} className="text-gray-lt" />
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-ink">{member.name || "Unnamed User"}</p>
                        <p className="text-xs text-gray-lt">{member.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <span className={clsx(
                      "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border",
                      roleBadgeStyles[member.role as keyof typeof roleBadgeStyles] || roleBadgeStyles.reader
                    )}>
                      {member.role}
                    </span>
                  </td>
                  <td className="px-6 py-5">
                    <span className="text-sm font-bold text-ink">{member.articleCount}</span>
                  </td>
                  <td className="px-6 py-5">
                    <span className="text-[11px] text-gray-lt font-medium">
                      {format(new Date(member.created_at), "MMM d, yyyy")}
                    </span>
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex items-center justify-end gap-2">
                      <select 
                        value={member.role}
                        onChange={(e) => handleUpdateRole(member.id, e.target.value)}
                        className="bg-paper-warm/50 border border-gray-lt/10 rounded-lg px-2 py-1 text-[10px] font-bold text-gray-lt focus:outline-none focus:border-red"
                      >
                        <option value="journalist">Journalist</option>
                        <option value="editor">Editor</option>
                        <option value="admin">Admin</option>
                      </select>
                      <button 
                        onClick={() => handleDeleteUser(member.id)}
                        className="p-2 text-gray-lt hover:text-red transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Beat Assignments */}
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-black text-ink italic font-playfair">Beat Assignments</h2>
          <p className="text-gray text-sm mt-1">Assign journalists to specific categories.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((category) => {
            // Simulate assignment logic for now
            const journalists = team.filter(m => {
              const r = normalizeRole(m.role);
              return r === "REPORTER" || r === "SR_REPORTER";
            });
            const assignedJournalist = journalists[0]?.name || "Unassigned";
            return (
              <div key={category.id} className="bg-white border border-gray-lt/10 rounded-2xl p-6 flex items-center justify-between shadow-sm">
                <div className="flex items-center gap-4">
                  <div 
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-white"
                    style={{ backgroundColor: category.color || "#D9231B" }}
                  >
                    <PenTool size={20} />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-ink">{category.name}</h3>
                    <p className="text-xs text-gray-lt">Journalist: {assignedJournalist}</p>
                  </div>
                </div>
                <select className="bg-paper-warm/50 border border-gray-lt/10 rounded-lg px-2 py-1 text-[10px] font-bold text-gray-lt focus:outline-none focus:border-red">
                  <option>Reassign</option>
                  {journalists.map(m => (
                    <option key={m.id} value={m.id}>{m.name}</option>
                  ))}
                </select>
              </div>
            );
          })}
        </div>
      </div>

      {/* Invite Modal */}
      {showInviteModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[200] flex items-center justify-center p-6 animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-md rounded-[32px] overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300">
            <div className="p-8 space-y-8">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-black text-ink font-playfair italic">Invite Team Member</h2>
                <button 
                  onClick={() => setShowInviteModal(false)}
                  className="text-gray-lt hover:text-ink transition-colors"
                >
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={handleInvite} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[11px] font-black uppercase tracking-widest text-gray">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-lt" size={18} />
                    <input 
                      type="email" 
                      required
                      placeholder="journalist@mapmytimes.com"
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                      className="w-full bg-paper-warm/50 border border-gray-lt/20 rounded-2xl pl-12 pr-4 py-4 text-sm outline-none focus:border-red transition-all shadow-inner"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[11px] font-black uppercase tracking-widest text-gray">Select Role</label>
                  <div className="grid grid-cols-2 gap-4">
                    {['journalist', 'editor'].map((role) => (
                      <button
                        key={role}
                        type="button"
                        onClick={() => setInviteRole(role)}
                        className={clsx(
                          "px-4 py-4 rounded-2xl border-2 text-[11px] font-black uppercase tracking-widest transition-all",
                          inviteRole === role 
                            ? "bg-red text-white border-red shadow-lg shadow-red/20" 
                            : "bg-paper-warm/30 border-gray-lt/10 text-gray hover:border-red/30"
                        )}
                      >
                        {role}
                      </button>
                    ))}
                  </div>
                </div>

                <Button 
                  type="submit"
                  loading={sendingInvite}
                  className="w-full !bg-ink !text-white h-14 rounded-2xl text-[11px] font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:!bg-red transition-all shadow-xl"
                >
                  <CheckCircle2 size={16} /> Send Invite
                </Button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
