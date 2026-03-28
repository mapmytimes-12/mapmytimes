"use client";

import { useState } from "react";
import { createClient } from "@/utils/supabase/client";
import Link from "next/navigation";
import Button from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { Mail, ArrowLeft, CheckCircle2 } from "lucide-react";
import NextLink from "next/link";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const supabase = createClient();
  const { showToast } = useToast();

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/callback?next=/profile/settings`,
      });

      if (error) throw error;

      setIsSubmitted(true);
      showToast("Reset link sent to your email!", "success");
    } catch (error: any) {
      showToast(error.message || "Failed to send reset link", "error");
    } finally {
      setLoading(false);
    }
  };

  if (isSubmitted) {
    return (
      <div className="space-y-8 text-center py-4">
        <div className="flex justify-center">
          <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center text-green-600">
            <CheckCircle2 size={48} />
          </div>
        </div>
        
        <div className="space-y-2">
          <h1 className="text-2xl font-black text-ink">Check your email</h1>
          <p className="text-gray text-sm leading-relaxed">
            We've sent a password reset link to <br />
            <span className="font-bold text-ink">{email}</span>
          </p>
        </div>

        <div className="pt-6 border-t border-gray-lt/10">
          <NextLink 
            href="/login" 
            className="flex items-center justify-center gap-2 text-[11px] font-bold text-gray uppercase tracking-[0.2em] hover:text-red transition-colors"
          >
            <ArrowLeft size={14} /> Back to Login
          </NextLink>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2 text-center">
        <h1 className="text-2xl font-black text-ink">Reset password</h1>
        <p className="text-gray text-sm">Enter your email and we'll send you a link to reset your password</p>
      </div>

      <form onSubmit={handleResetPassword} className="space-y-6">
        <div className="space-y-1.5">
          <label className="text-[11px] font-bold text-gray uppercase tracking-widest">Email Address</label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-lt" size={18} />
            <input
              type="email"
              placeholder="journalist@mapmytimes.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-paper border border-gray-lt/20 rounded-xl pl-10 pr-4 py-3 text-sm outline-none focus:border-red transition-all"
              required
            />
          </div>
        </div>

        <Button
          type="submit"
          className="w-full !bg-red text-white h-12 rounded-xl font-black uppercase tracking-widest shadow-lg shadow-red/20"
          loading={loading}
        >
          Send Reset Link
        </Button>
      </form>

      <div className="pt-6 text-center border-t border-gray-lt/10">
        <NextLink 
          href="/login" 
          className="flex items-center justify-center gap-2 text-[11px] font-bold text-gray uppercase tracking-[0.2em] hover:text-red transition-colors"
        >
          <ArrowLeft size={14} /> Back to Login
        </NextLink>
      </div>
    </div>
  );
}
