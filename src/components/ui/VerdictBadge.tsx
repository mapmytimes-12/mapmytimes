import clsx from "clsx";

interface VerdictBadgeProps {
  verdict: 'TRUE' | 'FALSE' | 'MISLEADING' | 'UNVERIFIED';
  className?: string;
}

export default function VerdictBadge({ verdict, className }: VerdictBadgeProps) {
  const styles = {
    TRUE: "bg-green-600 text-white",
    FALSE: "bg-red text-white",
    MISLEADING: "bg-gold text-ink",
    UNVERIFIED: "bg-gray-500 text-white",
  };

  return (
    <div className={clsx(
      "px-3 py-1 text-[10px] font-black uppercase tracking-widest rounded-sm shadow-lg",
      styles[verdict],
      className
    )}>
      Verdict: {verdict}
    </div>
  );
}
