import React from "react";
import DashboardSidebar from "@/components/dashboard/DashboardSidebar";
import DashboardTopBar from "@/components/dashboard/DashboardTopBar";
import DashboardMobileNav from "@/components/dashboard/DashboardMobileNav";
import ProtectedRoute from "@/components/auth/ProtectedRoute";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen overflow-hidden bg-paper dark:bg-[#0E0E0E] pb-[72px] md:pb-0 transition-colors duration-300">
      <DashboardSidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <DashboardTopBar />
        <main className="flex-1 overflow-y-auto p-4 md:p-6 scroll-smooth">
          <div className="max-w-[1400px] mx-auto">
            <ProtectedRoute
              requiredRoles={[
                "INTERN",
                "REPORTER",
                "SR_REPORTER",
                "EDITOR",
                "EDITOR_IN_CHIEF",
                "ADMIN",
                "SUPER_ADMIN",
              ]}
            >
              {children}
            </ProtectedRoute>
          </div>
        </main>
      </div>
      <DashboardMobileNav />
    </div>
  );
}
