import clsx from "clsx";

interface LiveBadgeProps {
  className?: string;
}

export default function LiveBadge({ className }: LiveBadgeProps) {
  return (
    <div className={clsx(
      "flex items-center gap-1.5 bg-red text-white text-[9px] font-bold tracking-widest uppercase rounded-full px-2.5 py-1 shadow-sm shrink-0",
      className
    )}>
      <span className="w-1.5 h-1.5 bg-white rounded-full animate-pulse shadow-[0_0_4px_#fff]" />
      <span>LIVE</span>
    </div>
  );
}
