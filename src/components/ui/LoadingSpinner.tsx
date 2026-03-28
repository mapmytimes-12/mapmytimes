import { Loader2 } from "lucide-react";
import clsx from "clsx";

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export default function LoadingSpinner({ 
  size = 'md',
  className 
}: LoadingSpinnerProps) {
  const sizes = {
    sm: "w-6 h-6",
    md: "w-10 h-10",
    lg: "w-16 h-16",
  };

  return (
    <div className={clsx("flex items-center justify-center p-8 transition-colors duration-300", className)}>
      <Loader2 className={clsx("text-red dark:text-red-dark animate-spin", sizes[size])} />
    </div>
  );
}
