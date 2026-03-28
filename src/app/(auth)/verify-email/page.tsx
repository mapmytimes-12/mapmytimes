"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Button from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { verifyOtp, resendOtp } from "@/lib/api/authApi";
import { Mail, RefreshCcw, ShieldCheck } from "lucide-react";

function VerifyEmailInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();

  const email = searchParams.get("email") || "";
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = window.setInterval(() => setCooldown((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearInterval(id);
  }, [cooldown]);

  const canSubmit = otp.trim().length === 6 && email;

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    setLoading(true);
    try {
      await verifyOtp(email, otp.trim());
      showToast("Email verified! You can now login.", "success");
      router.push("/login?verified=true");
    } catch {
      showToast("Invalid or expired OTP. Try again.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!email || cooldown > 0) return;
    setResending(true);
    try {
      await resendOtp(email);
      showToast("OTP resent. Check your inbox.", "success");
      setCooldown(60);
    } catch {
      showToast("Could not resend OTP.", "error");
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <ShieldCheck className="text-red" size={18} />
          <h1 className="text-2xl font-black text-ink dark:text-white">Verify your email</h1>
        </div>
        <p className="text-gray dark:text-gray-lt text-sm">
          Enter the 6-digit OTP sent to your email.
        </p>
      </div>

      <div className="flex items-center gap-2 bg-paper dark:bg-[#141414] border border-gray-lt/20 dark:border-white/10 rounded-xl px-4 py-3">
        <Mail size={16} className="text-gray-lt" />
        <span className="text-[13px] font-bold text-ink dark:text-white truncate">{email || "Missing email"}</span>
      </div>

      <form onSubmit={handleVerify} className="space-y-4">
        <div className="space-y-1.5">
          <label className="text-[11px] font-bold text-gray dark:text-gray-lt uppercase tracking-widest">
            OTP
          </label>
          <input
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
            placeholder="123456"
            className="w-full bg-paper dark:bg-[#1C1C1C] border border-gray-lt/20 dark:border-white/10 rounded-xl px-4 py-3 text-sm outline-none focus:border-red transition-all dark:text-white tracking-[0.3em] text-center font-black"
          />
        </div>

        <Button
          type="submit"
          className="w-full !bg-red text-white h-12 rounded-xl font-black uppercase tracking-widest shadow-lg shadow-red/20"
          loading={loading}
          disabled={!canSubmit}
        >
          Verify Email
        </Button>
      </form>

      <div className="pt-4 border-t border-gray-lt/10 dark:border-white/10 flex items-center justify-between">
        <button
          onClick={handleResend}
          disabled={!email || cooldown > 0 || resending}
          className="text-[11px] font-black uppercase tracking-widest text-red disabled:opacity-40"
        >
          {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend OTP"}
        </button>
        <button
          onClick={handleResend}
          disabled={!email || cooldown > 0 || resending}
          className="w-9 h-9 rounded-full border border-gray-lt/20 dark:border-white/10 flex items-center justify-center text-gray hover:text-ink dark:text-white/70 dark:hover:text-white transition-colors disabled:opacity-40"
          aria-label="Resend OTP"
        >
          <RefreshCcw size={16} className={resending ? "animate-spin" : ""} />
        </button>
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  const fallback = useMemo(
    () => (
      <div className="min-h-[180px] flex items-center justify-center">
        <div className="w-10 h-10 rounded-full border border-gray-lt/20 dark:border-white/10 animate-spin" />
      </div>
    ),
    []
  );

  return (
    <Suspense fallback={fallback}>
      <VerifyEmailInner />
    </Suspense>
  );
}

