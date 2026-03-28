import clsx from "clsx";

interface CategoryBadgeProps {
  category: string;
  variant?: 'filled' | 'outline';
  className?: string;
}

export default function CategoryBadge({ 
  category, 
  variant = 'filled',
  className 
}: CategoryBadgeProps) {
  return (
    <span className={clsx(
      "text-[10px] font-bold tracking-[0.12em] uppercase px-2 py-0.5 rounded inline-block transition-colors duration-300",
      variant === 'filled' ? "bg-red dark:bg-red-dark text-white" : "border border-red dark:border-red-dark text-red dark:text-red-dark",
      className
    )}>
      {category}
    </span>
  );
}
