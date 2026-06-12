"use client";

import { useRouter } from "next/navigation";
import { LogOut, Menu } from "lucide-react";

import { useAuthStore } from "@/lib/auth-store";
import { Button } from "@/components/ui/button";

export function AppTopbar() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  function handleLogout() {
    logout();
    router.push("/login");
  }

  return (
    <header className="sticky top-0 z-30 border-b border-neutral-200 bg-white/90 px-4 py-4 backdrop-blur lg:px-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button className="flex h-10 w-10 items-center justify-center rounded-xl border border-neutral-200 text-neutral-700 lg:hidden">
            <Menu className="h-5 w-5" />
          </button>

          <div>
            <p className="text-sm text-neutral-500">Signed in as</p>
            <h2 className="text-base font-semibold text-neutral-950">
              {user?.name || "Laundry Staff"}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden rounded-full border border-neutral-200 px-3 py-1.5 text-sm capitalize text-neutral-600 sm:block">
            {user?.role || "staff"}
          </div>

          <Button variant="outline" onClick={handleLogout}>
            <LogOut className="mr-2 h-4 w-4" />
            Logout
          </Button>
        </div>
      </div>
    </header>
  );
}
