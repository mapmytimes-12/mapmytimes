import Link from "next/link";
import clsx from "clsx";

interface SectionHeaderProps {
  title: string;
  titleHindi?: string;
  link?: string;
  linkLabel?: string;
  className?: string;
}

export default function SectionHeader({
  title,
  titleHindi,
  link,
  linkLabel = "See All →",
  className
}: SectionHeaderProps) {
  return (
    <div className={clsx(
      "flex justify-between items-end border-b-2 border-ink dark:border-white/20 pb-3 mb-5 transition-colors duration-300",
      className
    )}>
      <div className="flex items-center gap-3">
        <div className="w-1.5 h-6 bg-red rounded" />
        <h2 className="font-playfair text-2xl font-black flex items-baseline gap-2 text-ink dark:text-white">
          {title}
          {titleHindi && (
            <span className="font-deva text-lg font-bold text-gray-lt dark:text-gray-lt/60">
              {titleHindi}
            </span>
          )}
        </h2>
      </div>
      {link && (
        <Link 
          href={link} 
          className="text-red text-xs font-semibold hover:underline transition-all"
        >
          {linkLabel}
        </Link>
      )}
    </div>
  );
}
