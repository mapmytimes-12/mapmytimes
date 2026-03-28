"use client";

import { useEffect, useState } from "react";
import { checkGatewayHealth } from "@/lib/api/healthApi";

export default function ServiceDownBanner() {
  const [isDown, setIsDown] = useState(false);

  useEffect(() => {
    checkGatewayHealth().then((up) => setIsDown(!up));
    const interval = window.setInterval(() => {
      checkGatewayHealth().then((up) => setIsDown(!up));
    }, 30000);
    return () => window.clearInterval(interval);
  }, []);

  if (!isDown) return null;

  return (
    <div className="bg-amber-500 text-white text-center py-2 px-4 text-[13px] font-medium sticky top-9 z-[60]">
      Some services are temporarily unavailable. We are working on it.
    </div>
  );
}

