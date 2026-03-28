"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Button from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { Mail, Lock, Loader2 } from "lucide-react";
import { loginUser } from "@/lib/api/authApi";

function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect") || "/dashboard";
  const { showToast } = useToast();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const data = await loginUser({ email, password });
      const firstName =
        (data?.user?.firstName || email).toString().split(" ").filter(Boolean)[0] || "User";
      showToast(`Welcome back, ${firstName}!`, "success");
      router.push(redirectTo);
      router.refresh();
    } catch (error: any) {
      const msg = error?.response?.data?.message;
      if (msg === "Email not verified") {
        showToast("Please verify your email first. Check your inbox.", "error");
      } else if (msg === "Invalid credentials") {
        showToast("Wrong email or password.", "error");
      } else {
        showToast("Login failed. Please try again.", "error");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-black text-ink dark:text-white">Welcome back</h1>
        <p className="text-gray dark:text-gray-lt text-sm">Enter your credentials to access the dashboard</p>
      </div>

      <form onSubmit={handleLogin} className="space-y-4">
        <div className="space-y-1.5">
          <label className="text-[11px] font-bold text-gray dark:text-gray-lt uppercase tracking-widest">Email Address</label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-lt" size={18} />
            <input
              type="email"
              placeholder="journalist@mapmytimes.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-paper dark:bg-[#1C1C1C] border border-gray-lt/20 dark:border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm outline-none focus:border-red transition-all dark:text-white"
              required
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-[11px] font-bold text-gray dark:text-gray-lt uppercase tracking-widest">Password</label>
            <Link href="/forgot-password" className="text-[11px] font-bold text-red uppercase tracking-widest hover:underline">
              Forgot?
            </Link>
          </div>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-lt" size={18} />
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-paper dark:bg-[#1C1C1C] border border-gray-lt/20 dark:border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm outline-none focus:border-red transition-all dark:text-white"
              required
            />
          </div>
        </div>

        <Button
          type="submit"
          className="w-full !bg-red text-white h-12 rounded-xl font-black uppercase tracking-widest shadow-lg shadow-red/20"
          loading={loading}
        >
          Sign In
        </Button>
      </form>

      <div className="pt-4 text-center border-t border-gray-lt/10 dark:border-white/5">
        <p className="text-xs text-gray dark:text-gray-lt">
          Don't have an account?{" "}
          <Link href="/register" className="font-bold text-red hover:underline uppercase tracking-widest">
            Request Access
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center p-8"><Loader2 className="animate-spin text-red" /></div>}>
      <LoginForm />
    </Suspense>
  );
}
