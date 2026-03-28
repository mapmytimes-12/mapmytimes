"use client";

import { useEffect, useMemo, useState } from "react";
import clsx from "clsx";

export interface LegalSection {
  id: string;
  title: string;
  content: React.ReactNode;
}

interface LegalDocPageProps {
  title: string;
  lastUpdated: string;
  sections: LegalSection[];
  footerNote?: React.ReactNode;
}

export default function LegalDocPage({ title, lastUpdated, sections, footerNote }: LegalDocPageProps) {
  const sectionIds = useMemo(() => sections.map((s) => s.id), [sections]);
  const [activeId, setActiveId] = useState(sectionIds[0] || "");

  useEffect(() => {
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter(Boolean) as HTMLElement[];

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => (a.boundingClientRect.top ?? 0) - (b.boundingClientRect.top ?? 0));

        if (visible.length > 0) {
          setActiveId((visible[0].target as HTMLElement).id);
        }
      },
      { rootMargin: "-20% 0px -70% 0px", threshold: [0.1, 0.2, 0.3] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [sectionIds]);

  return (
    <main className="max-w-[1280px] mx-auto px-6 py-12 min-h-screen transition-colors duration-300">
      <div className="space-y-3 mb-10">
        <h1 className="font-playfair text-4xl md:text-5xl font-black text-ink dark:text-white italic">
          {title}
        </h1>
        <p className="text-sm text-gray dark:text-gray-lt">
          Last updated: <span className="font-bold">{lastUpdated}</span>
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-12">
        {/* TOC */}
        <aside className="hidden lg:block">
          <div className="sticky top-28 bg-white dark:bg-[#1C1C1C] border border-gray-lt/10 dark:border-white/5 rounded-3xl p-6 shadow-sm">
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-gray dark:text-gray-lt mb-5">
              Table of Contents
            </p>
            <nav className="space-y-1">
              {sections.map((s, idx) => (
                <a
                  key={s.id}
                  href={`#${s.id}`}
                  className={clsx(
                    "flex items-center justify-between px-4 py-3 rounded-2xl text-[12px] font-bold transition-all",
                    activeId === s.id
                      ? "bg-red/10 text-red"
                      : "text-ink dark:text-white/80 hover:bg-paper-warm/40 dark:hover:bg-white/5"
                  )}
                >
                  <span className="truncate">
                    {idx + 1}. {s.title}
                  </span>
                  <span className={clsx("w-2 h-2 rounded-full", activeId === s.id ? "bg-red" : "bg-gray-lt/20")} />
                </a>
              ))}
            </nav>
          </div>
        </aside>

        {/* Content */}
        <div className="space-y-10">
          <div className="bg-white dark:bg-[#1C1C1C] border border-gray-lt/10 dark:border-white/5 rounded-[32px] p-8 md:p-12 shadow-sm">
            <div className="prose dark:prose-invert max-w-none">
              {sections.map((s) => (
                <section key={s.id} id={s.id} className="scroll-mt-28">
                  <h2 className="font-playfair">{s.title}</h2>
                  {s.content}
                </section>
              ))}
            </div>
          </div>

          {footerNote ? (
            <div className="bg-paper-warm dark:bg-[#1C1C1C] border border-gray-lt/10 dark:border-white/5 rounded-3xl p-8">
              <div className="text-sm text-gray dark:text-gray-lt leading-relaxed">
                {footerNote}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </main>
  );
}

