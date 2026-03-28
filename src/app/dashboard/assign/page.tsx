"use client";

import { ClipboardList } from "lucide-react";

export default function AssignPage() {
  return (
    <div className="max-w-[900px] mx-auto space-y-4">
      <div className="flex items-center gap-3">
        <ClipboardList className="text-red" size={22} />
        <h1 className="font-playfair text-2xl font-black text-ink dark:text-white">Assignments</h1>
      </div>
      <p className="text-gray dark:text-gray-lt">
        This module is moving to the Spring Boot Content Service and will be re-enabled once the assignment endpoints are available via the gateway.
      </p>
    </div>
  );
}

