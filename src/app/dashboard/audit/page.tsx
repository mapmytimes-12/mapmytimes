"use client";

import { ScrollText } from "lucide-react";

export default function AuditLogPage() {
  return (
    <div className="max-w-[900px] mx-auto space-y-4">
      <div className="flex items-center gap-3">
        <ScrollText className="text-red" size={22} />
        <h1 className="font-playfair text-2xl font-black text-ink dark:text-white">Audit Log</h1>
      </div>
      <p className="text-gray dark:text-gray-lt">
        Audit log is moving to the Spring Boot services. This page will be re-enabled when the gateway exposes audit endpoints.
      </p>
    </div>
  );
}

