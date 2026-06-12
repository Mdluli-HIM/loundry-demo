"use client";

import { ProtectedRoute } from "@/components/layout/protected-route";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { AppTopbar } from "@/components/layout/app-topbar";

type DashboardShellProps = {
  children: React.ReactNode;
};

export function DashboardShell({ children }: DashboardShellProps) {
  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-neutral-100 text-neutral-950">
        <div className="flex min-h-screen">
          <AppSidebar />

          <div className="flex min-h-screen flex-1 flex-col">
            <AppTopbar />

            <main className="flex-1 px-4 py-6 lg:px-8">{children}</main>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
