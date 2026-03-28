"use client";

import { useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

export default function ProgressBar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let timer: NodeJS.Timeout;

    const start = () => {
      setVisible(true);
      setProgress(0);
      
      // Animate to 70%
      timer = setInterval(() => {
        setProgress((oldProgress) => {
          if (oldProgress >= 70) {
            clearInterval(timer);
            return 70;
          }
          return oldProgress + 5;
        });
      }, 100);
    };

    const complete = () => {
      clearInterval(timer);
      setProgress(100);
      
      setTimeout(() => {
        setVisible(false);
        setProgress(0);
      }, 300);
    };

    start();
    complete(); // For client-side navigations that happen fast

    return () => clearInterval(timer);
  }, [pathname, searchParams]);

  if (!visible) return null;

  return (
    <div
      className="fixed top-0 left-0 right-0 z-[9999] h-[3px] bg-red transition-all duration-300 ease-out pointer-events-none"
      style={{ width: `${progress}%` }}
    />
  );
}
