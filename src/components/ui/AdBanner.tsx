import clsx from "clsx";

interface AdBannerProps {
  size: 'leaderboard' | 'billboard' | 'rectangle';
  className?: string;
}

export default function AdBanner({ size, className }: AdBannerProps) {
  const sizes = {
    leaderboard: "h-20",
    billboard: "h-24",
    rectangle: "h-60",
  };

  return (
    <div className={clsx(
      "border-2 border-dashed border-gray-lt/40 dark:border-white/10 rounded bg-paper-warm dark:bg-[#181818] flex items-center justify-center text-gray-lt dark:text-white/20 text-[11.5px] uppercase tracking-widest font-semibold w-full transition-colors duration-300",
      sizes[size],
      className
    )}>
      Advertisement
    </div>
  );
}
