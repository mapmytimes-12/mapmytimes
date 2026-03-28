"use client";

import { useEffect, useRef, useState } from "react";
import clsx from "clsx";
import { createClient } from "@/utils/supabase/client";
import { useToast } from "@/components/ui/Toast";

const AD_FORMATS = [
  { name: "Leaderboard", dims: "728×90", placement: "Top of article pages", rate: "₹45,000 / week" },
  { name: "Rectangle", dims: "300×250", placement: "Sidebar & in-feed", rate: "₹30,000 / week" },
  { name: "Billboard", dims: "970×90", placement: "Homepage hero", rate: "₹60,000 / week" },
  { name: "Native Article", dims: "—", placement: "Sponsored story placement", rate: "₹1,50,000 / post" },
  { name: "Breaking News Sponsorship", dims: "—", placement: "Breaking ticker + popup", rate: "₹2,00,000 / day" },
  { name: "Newsletter", dims: "—", placement: "Daily digest slot", rate: "₹50,000 / send" },
];

const STATS = [
  { label: "Monthly Readers", value: 3200000 },
  { label: "Page Views", value: 12000000 },
  { label: "Hindi Readers", value: 1400000 },
  { label: "Cities", value: 420 },
];

function useCountUp(target: number, startWhenVisible: boolean) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!startWhenVisible) return;
    let raf = 0;
    const start = performance.now();
    const duration = 900;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(Math.floor(eased * target));
      if (t < 1) raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [startWhenVisible, target]);

  return value;
}

function StatCard({ label, value, start }: { label: string; value: number; start: boolean }) {
  const v = useCountUp(value, start);
  return (
    <div className="text-center space-y-2">
      <p className="text-3xl md:text-4xl font-black text-ink dark:text-white">
        {v.toLocaleString()}
      </p>
      <p className="text-[11px] font-black uppercase tracking-widest text-gray dark:text-gray-lt">
        {label}
      </p>
    </div>
  );
}

export default function AdvertisePage() {
  const { showToast } = useToast();
  const [supabase, setSupabase] = useState<any>(null);

  const statsRef = useRef<HTMLDivElement | null>(null);
  const [statsVisible, setStatsVisible] = useState(false);

  useEffect(() => {
    try {
      setSupabase(createClient());
    } catch {}
  }, []);

  useEffect(() => {
    const el = statsRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setStatsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const [form, setForm] = useState({
    company: "",
    name: "",
    email: "",
    budget: "",
    formats: [] as string[],
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);

  const submitInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (!supabase) throw new Error("Service unavailable. Please try again later.");
      const { error } = await (supabase.from("ad_inquiries") as any).insert({
        company: form.company,
        name: form.name,
        email: form.email,
        budget_range: form.budget,
        ad_formats: form.formats,
        message: form.message,
        created_at: new Date().toISOString(),
      });

      if (error) throw error;
      showToast("Inquiry sent successfully", "success");
      setForm({ company: "", name: "", email: "", budget: "", formats: [], message: "" });
    } catch (err: any) {
      showToast(err.message || "Failed to send inquiry", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="max-w-[1280px] mx-auto px-6 py-12 min-h-screen space-y-16 transition-colors duration-300">
      {/* Hero */}
      <section className="space-y-6 text-center">
        <h1 className="font-playfair text-4xl md:text-6xl font-black text-ink dark:text-white italic">
          Reach Millions of Indian Readers
        </h1>
        <p className="text-gray dark:text-gray-lt text-lg max-w-3xl mx-auto leading-relaxed">
          Partner with MapMyTimes to connect with engaged audiences across Tier 2 and Tier 3 India, in English and Hindi.
        </p>
        <a
          href="mailto:hr@mapmytour.in"
          className="inline-flex items-center justify-center bg-red text-white px-10 py-4 rounded-2xl text-[11px] font-black uppercase tracking-widest shadow-lg shadow-red/20 hover:bg-red-dark transition-all"
        >
          Get Media Kit
        </a>
      </section>

      {/* Stats */}
      <section ref={statsRef} className="bg-white dark:bg-[#1C1C1C] border border-gray-lt/10 dark:border-white/5 rounded-[32px] p-8 md:p-12 shadow-sm">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {STATS.map((s) => (
            <StatCard key={s.label} label={s.label} value={s.value} start={statsVisible} />
          ))}
        </div>
      </section>

      {/* Ad formats */}
      <section className="space-y-8">
        <h2 className="font-playfair text-3xl md:text-4xl font-black text-ink dark:text-white italic">
          Ad Formats
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {AD_FORMATS.map((f) => (
            <div key={f.name} className="bg-white dark:bg-[#1C1C1C] border border-gray-lt/10 dark:border-white/5 rounded-3xl p-8 shadow-sm space-y-3">
              <p className="text-red text-[10px] font-black uppercase tracking-widest">{f.dims}</p>
              <h3 className="text-xl font-black text-ink dark:text-white font-playfair">{f.name}</h3>
              <p className="text-sm text-gray dark:text-gray-lt leading-relaxed">{f.placement}</p>
              <p className="text-[11px] font-black uppercase tracking-widest text-ink dark:text-white">{f.rate}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Demographics */}
      <section className="space-y-8">
        <h2 className="font-playfair text-3xl md:text-4xl font-black text-ink dark:text-white italic">
          Audience Demographics
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { title: "Age Groups", parts: [{ label: "18–24", pct: 28, color: "bg-red" }, { label: "25–34", pct: 34, color: "bg-ink" }, { label: "35+", pct: 38, color: "bg-gold" }] },
            { title: "City Tier", parts: [{ label: "Tier 1", pct: 22, color: "bg-ink" }, { label: "Tier 2", pct: 46, color: "bg-red" }, { label: "Tier 3+", pct: 32, color: "bg-gold" }] },
            { title: "Language Split", parts: [{ label: "English", pct: 56, color: "bg-ink" }, { label: "Hindi", pct: 44, color: "bg-red" }] },
          ].map((chart) => {
            const total = chart.parts.reduce((a, p) => a + p.pct, 0) || 1;
            let start = 0;
            const stops = chart.parts.map((p) => {
              const from = start;
              const to = start + (p.pct / total) * 360;
              start = to;
              return { ...p, from, to };
            });

            const gradient = `conic-gradient(${stops
              .map((s) => {
                const hex = s.color === "bg-red" ? "#D9231B" : s.color === "bg-gold" ? "#D4AF37" : "#111111";
                return `${hex} ${s.from}deg ${hex} ${s.to}deg`;
              })
              .join(",")})`;

            return (
              <div key={chart.title} className="bg-white dark:bg-[#1C1C1C] border border-gray-lt/10 dark:border-white/5 rounded-3xl p-8 shadow-sm">
                <p className="text-[11px] font-black uppercase tracking-widest text-gray dark:text-gray-lt mb-6">
                  {chart.title}
                </p>
                <div className="mx-auto w-44 h-44 rounded-full" style={{ background: gradient }} />
                <div className="mt-6 space-y-2">
                  {chart.parts.map((p) => (
                    <div key={p.label} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <span className={clsx("w-3 h-3 rounded", p.color)} />
                        <span className="text-ink dark:text-white font-bold">{p.label}</span>
                      </div>
                      <span className="text-gray dark:text-gray-lt font-bold">{p.pct}%</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Inquiry form */}
      <section className="grid grid-cols-1 lg:grid-cols-[1fr_420px] gap-10 items-start">
        <div className="space-y-4">
          <h2 className="font-playfair text-3xl md:text-4xl font-black text-ink dark:text-white italic">
            Start a Campaign
          </h2>
          <p className="text-gray dark:text-gray-lt leading-relaxed">
            Tell us what you’re looking for and we’ll share a recommended plan, inventory availability, and timelines.
          </p>
          <a href="mailto:hr@mapmytour.in" className="text-red font-black uppercase tracking-widest text-[11px] hover:underline">
            Prefer email? hr@mapmytour.in
          </a>
        </div>

        <form onSubmit={submitInquiry} className="bg-white dark:bg-[#1C1C1C] border border-gray-lt/10 dark:border-white/5 rounded-[32px] p-8 shadow-sm space-y-5">
          <input
            value={form.company}
            onChange={(e) => setForm((p) => ({ ...p, company: e.target.value }))}
            placeholder="Company"
            className="w-full bg-paper-warm/30 dark:bg-black/30 border border-gray-lt/10 dark:border-white/5 rounded-2xl px-5 py-4 text-sm outline-none focus:border-red transition-all text-ink dark:text-white"
            required
          />
          <input
            value={form.name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            placeholder="Name"
            className="w-full bg-paper-warm/30 dark:bg-black/30 border border-gray-lt/10 dark:border-white/5 rounded-2xl px-5 py-4 text-sm outline-none focus:border-red transition-all text-ink dark:text-white"
            required
          />
          <input
            type="email"
            value={form.email}
            onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
            placeholder="Email"
            className="w-full bg-paper-warm/30 dark:bg-black/30 border border-gray-lt/10 dark:border-white/5 rounded-2xl px-5 py-4 text-sm outline-none focus:border-red transition-all text-ink dark:text-white"
            required
          />
          <select
            value={form.budget}
            onChange={(e) => setForm((p) => ({ ...p, budget: e.target.value }))}
            className="w-full bg-paper-warm/30 dark:bg-black/30 border border-gray-lt/10 dark:border-white/5 rounded-2xl px-5 py-4 text-sm outline-none focus:border-red transition-all text-ink dark:text-white"
            required
          >
            <option value="">Budget Range</option>
            <option value="Under ₹50k">Under ₹50k</option>
            <option value="₹50k–₹2L">₹50k–₹2L</option>
            <option value="₹2L–₹5L">₹2L–₹5L</option>
            <option value="₹5L+">₹5L+</option>
          </select>

          <div className="space-y-2">
            <p className="text-[10px] font-black uppercase tracking-widest text-gray dark:text-gray-lt">Ad Formats</p>
            <div className="grid grid-cols-2 gap-2">
              {AD_FORMATS.map((f) => {
                const checked = form.formats.includes(f.name);
                return (
                  <label key={f.name} className={clsx(
                    "flex items-center gap-2 p-3 rounded-2xl border text-[11px] font-bold cursor-pointer transition-all",
                    checked
                      ? "border-red bg-red/5 text-ink dark:text-white"
                      : "border-gray-lt/10 dark:border-white/5 bg-paper-warm/20 dark:bg-black/20 text-gray dark:text-gray-lt hover:border-red/30"
                  )}>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) => {
                        setForm((p) => ({
                          ...p,
                          formats: e.target.checked
                            ? [...p.formats, f.name]
                            : p.formats.filter((x) => x !== f.name),
                        }));
                      }}
                    />
                    {f.name}
                  </label>
                );
              })}
            </div>
          </div>

          <textarea
            value={form.message}
            onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
            placeholder="Message"
            className="w-full bg-paper-warm/30 dark:bg-black/30 border border-gray-lt/10 dark:border-white/5 rounded-2xl px-5 py-4 text-sm outline-none focus:border-red transition-all text-ink dark:text-white min-h-[120px] resize-none"
            required
          />

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-red text-white py-4 rounded-2xl text-[11px] font-black uppercase tracking-widest hover:bg-red-dark transition-all shadow-lg shadow-red/20 disabled:opacity-60"
          >
            Send Inquiry
          </button>
        </form>
      </section>
    </main>
  );
}
