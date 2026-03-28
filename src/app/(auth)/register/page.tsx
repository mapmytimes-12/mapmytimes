"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Button from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { Mail, Lock, User, Phone } from "lucide-react";
import { registerUser } from "@/lib/api/authApi";

export default function RegisterPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { showToast } = useToast();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const parts = name.trim().split(" ").filter(Boolean);
      const firstName = parts[0] || "";
      const lastName = parts.slice(1).join(" ") || "";
      await registerUser({
        firstName,
        lastName,
        email,
        phoneNumber: phone,
        password,
      });
      showToast("Account created! Check your email for OTP.", "success");
      router.push(`/verify-email?email=${encodeURIComponent(email)}`);
    } catch (error: any) {
      const msg = error?.response?.data?.message;
      if (msg?.includes("Email already")) {
        showToast("This email is already registered.", "error");
      } else if (msg?.includes("Phone already")) {
        showToast("This phone number is already registered.", "error");
      } else {
        showToast("Registration failed. Please try again.", "error");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-black text-ink">Join the Newsroom</h1>
        <p className="text-gray text-sm">Create your journalist account</p>
      </div>

      <form onSubmit={handleRegister} className="space-y-4">
        <div className="space-y-1.5">
          <label className="text-[11px] font-bold text-gray uppercase tracking-widest">Full Name</label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-lt" size={18} />
            <input
              type="text"
              placeholder="John Doe"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-paper border border-gray-lt/20 rounded-xl pl-10 pr-4 py-3 text-sm outline-none focus:border-red transition-all"
              required
            />
          </div>
        </div>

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

        <div className="space-y-1.5">
          <label className="text-[11px] font-bold text-gray uppercase tracking-widest">Phone Number</label>
          <div className="relative">
            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-lt" size={18} />
            <input
              type="tel"
              placeholder="+91 98765 43210"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full bg-paper border border-gray-lt/20 rounded-xl pl-10 pr-4 py-3 text-sm outline-none focus:border-red transition-all"
              required
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-[11px] font-bold text-gray uppercase tracking-widest">Password</label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-lt" size={18} />
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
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
          Create Account
        </Button>
      </form>

      <div className="pt-4 text-center border-t border-gray-lt/10">
        <p className="text-xs text-gray">
          Already have an account?{" "}
          <Link href="/login" className="font-bold text-red hover:underline uppercase tracking-widest">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
