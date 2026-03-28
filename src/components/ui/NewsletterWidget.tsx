"use client";

import { useState } from "react";
import { createClient } from "@/utils/supabase/client";
import Button from "./Button";
import clsx from "clsx";
import { useRouter, usePathname } from "next/navigation";
import { requireAuth } from "@/lib/requireAuth";

interface NewsletterWidgetProps {
  className?: string;
}

export default function NewsletterWidget({ className }: NewsletterWidgetProps) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const pathname = usePathname();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await requireAuth(router, pathname || "/");
    if (!ok) return;
    setLoading(true);
    setError(null);

    const supabase = createClient();

    try {
      const { error: insertError } = await (supabase.from('newsletter_subscribers') as any)
        .insert({ email });

      if (insertError) {
        if (insertError.code === '23505') {
          throw new Error("You're already subscribed!");
        }
        throw insertError;
      }

      setSuccess(true);
      setEmail("");
    } catch (err: any) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={clsx("bg-white dark:bg-[#1C1C1C] border border-gray-lt/10 dark:border-white/10 rounded p-6 shadow-sm transition-colors duration-300", className)}>
      <div className="space-y-4 text-center">
        <h3 className="font-playfair text-2xl font-black text-ink dark:text-white">
          MapMyMorning Brief
        </h3>
        <p className="text-[13px] text-gray dark:text-white/50 leading-relaxed">
          Start your day with our curated selection of top stories, 
          delivered straight to your inbox every morning.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-3">
        {success ? (
          <div className="bg-green-50 text-green-700 p-4 rounded text-sm font-medium border border-green-200">
            ✓ Successfully subscribed to the morning brief!
          </div>
        ) : (
          <>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              className="w-full border border-gray-lt/20 dark:border-white/10 rounded px-4 py-2.5 text-[13px] focus:border-red outline-none transition-all bg-white dark:bg-[#141414] dark:text-white dark:placeholder:text-white/30"
              required
            />
            <Button
              type="submit"
              loading={loading}
              className="w-full !bg-red hover:!bg-red-dark h-11"
            >
              Subscribe Now
            </Button>
            {error && (
              <p className="text-red text-[11px] font-medium text-center">
                {error}
              </p>
            )}
          </>
        )}
      </form>
    </div>
  );
}
