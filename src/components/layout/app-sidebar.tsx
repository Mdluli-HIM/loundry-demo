"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BadgeDollarSign,
  LayoutDashboard,
  ShoppingBag,
  Users,
  WashingMachine,
} from "lucide-react";

const navItems = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Customers",
    href: "/customers",
    icon: Users,
  },
  {
    label: "Orders",
    href: "/orders",
    icon: ShoppingBag,
  },
  {
    label: "Pricing",
    href: "/pricing",
    icon: BadgeDollarSign,
  },
];

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden min-h-screen w-72 border-r border-neutral-200 bg-white px-4 py-5 lg:block">
      <div className="mb-8 flex items-center gap-3 px-2">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-neutral-950 text-white">
          <WashingMachine className="h-5 w-5" />
        </div>

        <div>
          <p className="text-lg font-semibold leading-none text-neutral-950">
            LaundryFlow
          </p>
          <p className="mt-1 text-xs text-neutral-500">Operations dashboard</p>
        </div>
      </div>

      <nav className="space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={[
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                isActive
                  ? "bg-neutral-950 text-white"
                  : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-950",
              ].join(" ")}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-8 rounded-2xl border border-neutral-200 bg-neutral-50 p-4">
        <p className="text-sm font-medium text-neutral-950">Today’s focus</p>
        <p className="mt-1 text-sm leading-5 text-neutral-500">
          Check in laundry, move orders through statuses, and keep customer
          records clean.
        </p>
      </div>
    </aside>
  );
}
