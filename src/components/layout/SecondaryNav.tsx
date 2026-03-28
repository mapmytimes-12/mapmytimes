import Link from "next/link";

const secondaryLinks = [
  { name: "🔴 LIVE", href: "/live", color: "text-gold" },
  { name: "Madhya Pradesh", href: "/category/madhya-pradesh" },
  { name: "Chhindwara", href: "/category/chhindwara" },
  { name: "Delhi", href: "/category/delhi" },
  { name: "Elections 2026", href: "/category/elections-2026" },
  { name: "Economy", href: "/category/economy" },
  { name: "Health", href: "/category/health" },
  { name: "Fact Check", href: "/category/fact-check" },
  { name: "MapMyMorning", href: "/category/mapmymorning" },
];

export default function SecondaryNav() {
  return (
    <div className="bg-ink dark:bg-black sticky top-[108px] z-30 border-b border-white/10 shadow-lg transition-colors duration-300">
      <div className="max-w-[1280px] mx-auto px-6 overflow-x-auto no-scrollbar scroll-smooth flex items-center">
        <div className="flex shrink-0">
          {secondaryLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              className={`text-[11px] font-medium tracking-[0.08em] uppercase px-4 py-3 border-b-2 border-transparent hover:text-white hover:border-red transition-all whitespace-nowrap ${
                link.color || "text-gray-400"
              }`}
            >
              {link.name}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
