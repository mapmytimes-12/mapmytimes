"use client";

import { useState } from "react";
import clsx from "clsx";
import { subscribeNewsletter } from "@/lib/api/notificationApi";

interface NewsletterWidgetProps {
  className?: string;
}

export default function NewsletterWidget({ className }: NewsletterWidgetProps) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubscribe = async () => {
    if (!email || !email.includes("@")) {
      setError("Valid email required");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await subscribeNewsletter(email);
      setSuccess(true);
      setEmail("");
    } catch (err: any) {
      const s = err.response?.status;
      if (s === 409) setError("Already subscribed!");
      else if (s === 400) setError("Invalid email.");
      else setError("Subscribe failed. Try again.");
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

      <div className="mt-6 space-y-3">
        {success ? (
          <div className="bg-green-50 text-green-700 p-4 rounded text-sm font-medium border border-green-200">
            ✓ Successfully subscribed to the morning brief!
          </div>
        ) : (
          <>
            <input type="email" value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="your@email.com"
              className="newsletter-input" />
            <button onClick={handleSubscribe} disabled={loading}>
              {loading ? 'Subscribing...' : 'Subscribe Free →'}
            </button>
            {error && (
              <p className="text-red text-[11px] font-medium text-center">
                {error}
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
