"use client";

import { useState } from "react";
import { Mail, MessageSquare, Send } from "lucide-react";
import Button from "@/components/ui/Button";
import { submitContactForm } from "@/lib/api/notificationApi";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const resetForm = () => {
    setName("");
    setEmail("");
    setSubject("");
    setMessage("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await submitContactForm({
        name, email, subject, message
      });
      setSuccess(true);
      setName(''); setEmail('')
      setSubject(''); setMessage('')
    } catch (err: any) {
      const s = err.response?.status
      if (s === 400)
        setError('Please fill all fields.')
      else if (s === 503)
        setError('Service down. Try again later.')
      else
        setError('Failed to send. Try again.')
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-[980px] mx-auto px-6 py-12 space-y-10">
      <div className="space-y-3">
        <h1 className="font-playfair text-4xl font-black text-ink dark:text-white italic">Contact</h1>
        <p className="text-gray dark:text-gray-lt max-w-2xl">
          Have feedback, a correction, or a story tip? Send us a message and our newsroom will get back to you.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-10">
        <div className="bg-white dark:bg-[#1C1C1C] border border-gray-lt/10 dark:border-white/10 rounded-3xl p-8">
          {success ? (
            <div className="bg-green-50 dark:bg-green-500/10 border border-green-200 dark:border-green-500/20 text-green-800 dark:text-green-200 rounded-2xl p-6">
              <p className="font-black">Message sent.</p>
              <p className="text-sm mt-1 opacity-90">We’ll reply to your email as soon as possible.</p>
              <button
                onClick={() => setSuccess(false)}
                className="mt-5 text-[11px] font-black uppercase tracking-widest text-red"
              >
                Send another →
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-gray dark:text-gray-lt uppercase tracking-widest">Name</label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-paper dark:bg-[#141414] border border-gray-lt/20 dark:border-white/10 rounded-xl px-4 py-3 text-sm outline-none focus:border-red transition-all dark:text-white"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-gray dark:text-gray-lt uppercase tracking-widest">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-lt" size={18} />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-paper dark:bg-[#141414] border border-gray-lt/20 dark:border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm outline-none focus:border-red transition-all dark:text-white"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-gray dark:text-gray-lt uppercase tracking-widest">Subject</label>
                <input
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full bg-paper dark:bg-[#141414] border border-gray-lt/20 dark:border-white/10 rounded-xl px-4 py-3 text-sm outline-none focus:border-red transition-all dark:text-white"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-gray dark:text-gray-lt uppercase tracking-widest">Message</label>
                <div className="relative">
                  <MessageSquare className="absolute left-3 top-3 text-gray-lt" size={18} />
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    rows={6}
                    className="w-full bg-paper dark:bg-[#141414] border border-gray-lt/20 dark:border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm outline-none focus:border-red transition-all dark:text-white resize-none"
                    required
                  />
                </div>
              </div>

              {error && <p className="text-red text-[12px] font-medium">{error}</p>}

              <Button
                type="submit"
                loading={loading}
                className="w-full !bg-red hover:!bg-red-dark h-12 rounded-xl font-black uppercase tracking-widest shadow-lg shadow-red/20 flex items-center justify-center gap-2"
              >
                <Send size={16} /> Send Message
              </Button>
            </form>
          )}
        </div>

        <div className="space-y-4">
          <div className="bg-paper-warm dark:bg-[#181818] border border-gray-lt/10 dark:border-white/10 rounded-3xl p-6">
            <p className="text-[11px] font-black uppercase tracking-widest text-gray dark:text-white/50">
              Newsroom
            </p>
            <p className="mt-3 text-sm text-ink dark:text-white font-bold">MapMyTimes</p>
            <p className="mt-1 text-[13px] text-gray dark:text-gray-lt">
              For editorial corrections and tips, include links and screenshots when possible.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
