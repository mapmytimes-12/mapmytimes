import clsx from "clsx";

interface SkeletonCardProps {
  variant?: 'default' | 'wide' | 'mini' | 'featured';
  className?: string;
}

export default function SkeletonCard({ 
  variant = 'default',
  className 
}: SkeletonCardProps) {
  const baseClasses = "animate-pulse bg-gray-lt/20 rounded";

  if (variant === 'mini') {
    return (
      <div className={clsx("border-b py-3 space-y-3", className)}>
        <div className={clsx("h-4 w-20", baseClasses)} />
        <div className={clsx("h-5 w-full", baseClasses)} />
        <div className={clsx("h-3 w-32", baseClasses)} />
      </div>
    );
  }

  if (variant === 'wide') {
    return (
      <div className={clsx("flex flex-col sm:flex-row gap-4", className)}>
        <div className={clsx("w-full sm:w-[200px] h-40 shrink-0", baseClasses)} />
        <div className="flex-1 py-2 space-y-3">
          <div className={clsx("h-4 w-20", baseClasses)} />
          <div className={clsx("h-6 w-3/4", baseClasses)} />
          <div className={clsx("h-4 w-full", baseClasses)} />
          <div className="pt-4 flex gap-2">
            <div className={clsx("h-3 w-16", baseClasses)} />
            <div className={clsx("h-3 w-20", baseClasses)} />
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'featured') {
    return (
      <div className={clsx("h-[400px] sm:h-[500px] p-6 flex flex-col justify-end gap-4", baseClasses, className)}>
        <div className={clsx("h-5 w-24 bg-gray-lt/30")} />
        <div className={clsx("h-10 w-3/4 bg-gray-lt/30")} />
        <div className={clsx("h-4 w-1/2 bg-gray-lt/30")} />
        <div className="flex gap-2">
          <div className={clsx("h-3 w-20 bg-gray-lt/30")} />
          <div className={clsx("h-3 w-24 bg-gray-lt/30")} />
        </div>
      </div>
    );
  }

  return (
    <div className={clsx("space-y-4", className)}>
      <div className={clsx("h-40 w-full", baseClasses)} />
      <div className="space-y-3 px-1">
        <div className={clsx("h-4 w-20", baseClasses)} />
        <div className={clsx("h-5 w-full", baseClasses)} />
        <div className={clsx("h-4 w-3/4", baseClasses)} />
        <div className="pt-2 flex gap-2">
          <div className={clsx("h-3 w-16", baseClasses)} />
          <div className={clsx("h-3 w-20", baseClasses)} />
        </div>
      </div>
    </div>
  );
}
