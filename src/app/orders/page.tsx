"use client";

import Link from "next/link";
import { Suspense, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Plus, Search, X } from "lucide-react";

import type { OrderStatus } from "@/lib/types";
import { getOrders } from "@/lib/order-api";

import { DashboardShell } from "@/components/layout/dashboard-shell";
import { OrderTable } from "@/components/orders/order-table";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const statusOptions: { label: string; value: OrderStatus | "all" }[] = [
  { label: "All statuses", value: "all" },
  { label: "Checked in", value: "checked_in" },
  { label: "Washing", value: "washing" },
  { label: "Drying", value: "drying" },
  { label: "Folding", value: "folding" },
  { label: "Ready for collection", value: "ready_for_collection" },
  { label: "Collected", value: "collected" },
  { label: "Cancelled", value: "cancelled" },
];

const validStatuses = statusOptions
  .filter((option) => option.value !== "all")
  .map((option) => option.value);

function isValidOrderStatus(value: string | null): value is OrderStatus {
  if (!value) return false;

  return validStatuses.includes(value as OrderStatus);
}

function getStatusLabel(status: OrderStatus | "all") {
  return (
    statusOptions.find((option) => option.value === status)?.label ||
    "All statuses"
  );
}

function OrdersPageFallback() {
  return (
    <DashboardShell>
      <div className="rounded-3xl border border-neutral-200 bg-white p-8 text-neutral-600 shadow-sm">
        Loading laundry orders...
      </div>
    </DashboardShell>
  );
}

function OrdersPageContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [search, setSearch] = useState("");

  const statusFromUrl = searchParams.get("status");

  const currentStatus: OrderStatus | "all" = isValidOrderStatus(statusFromUrl)
    ? statusFromUrl
    : "all";

  const ordersQuery = useQuery({
    queryKey: ["orders", search, currentStatus],
    queryFn: () =>
      getOrders({
        page: 1,
        limit: 50,
        search: search || undefined,
        status: currentStatus === "all" ? undefined : currentStatus,
      }),
  });

  const orders = useMemo(() => {
    return ordersQuery.data?.data?.orders ?? [];
  }, [ordersQuery.data]);

  function updateStatusFilter(nextStatus: OrderStatus | "all") {
    const params = new URLSearchParams(searchParams.toString());

    if (nextStatus === "all") {
      params.delete("status");
    } else {
      params.set("status", nextStatus);
    }

    const queryString = params.toString();

    router.push(queryString ? `${pathname}?${queryString}` : pathname);
  }

  function clearFilters() {
    setSearch("");
    router.push(pathname);
  }

  const hasActiveFilters = Boolean(search) || currentStatus !== "all";

  return (
    <DashboardShell>
      <div className="space-y-6">
        <section className="flex flex-col justify-between gap-4 rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm lg:flex-row lg:items-center">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.2em] text-neutral-500">
              Orders
            </p>

            <h1 className="mt-3 text-4xl font-semibold tracking-tight text-neutral-950">
              Laundry orders
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-6 text-neutral-600">
              Track laundry from check-in to collection and update order statuses
              as staff move through the cleaning workflow.
            </p>
          </div>

          <Button
            asChild
            className="rounded-full bg-neutral-950 px-5 text-white hover:bg-neutral-800"
          >
            <Link href="/orders/new">
              <Plus className="mr-2 h-4 w-4" />
              New order
            </Link>
          </Button>
        </section>

        <section className="space-y-4 rounded-3xl border border-neutral-200 bg-white p-4 shadow-sm">
          <div className="grid gap-4 lg:grid-cols-[1fr_260px_auto]">
            <div className="flex items-center gap-3 rounded-2xl border border-neutral-200 bg-neutral-50 px-3">
              <div className="flex h-11 w-9 items-center justify-center text-neutral-500">
                <Search className="h-4 w-4" />
              </div>

              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by order number..."
                className="h-11 border-0 bg-transparent px-0 text-neutral-950 shadow-none focus-visible:ring-0"
              />
            </div>

            <select
              value={currentStatus}
              onChange={(event) =>
                updateStatusFilter(event.target.value as OrderStatus | "all")
              }
              className="h-11 w-full rounded-2xl border border-neutral-200 bg-neutral-50 px-3 text-sm text-neutral-950 shadow-none outline-none focus-visible:ring-2 focus-visible:ring-neutral-950"
            >
              {statusOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            {hasActiveFilters && (
              <Button
                type="button"
                variant="outline"
                className="rounded-2xl"
                onClick={clearFilters}
              >
                <X className="mr-2 h-4 w-4" />
                Clear
              </Button>
            )}
          </div>

          {hasActiveFilters && (
            <div className="flex flex-wrap items-center gap-2 text-sm text-neutral-600">
              <span>Showing:</span>

              {currentStatus !== "all" && (
                <span className="rounded-full bg-neutral-100 px-3 py-1 text-xs font-medium text-neutral-700 ring-1 ring-neutral-200">
                  Status: {getStatusLabel(currentStatus)}
                </span>
              )}

              {search && (
                <span className="rounded-full bg-neutral-100 px-3 py-1 text-xs font-medium text-neutral-700 ring-1 ring-neutral-200">
                  Search: {search}
                </span>
              )}
            </div>
          )}
        </section>

        {ordersQuery.isLoading ? (
          <div className="rounded-3xl border border-neutral-200 bg-white p-8 text-neutral-600 shadow-sm">
            Loading laundry orders...
          </div>
        ) : ordersQuery.isError ? (
          <div className="rounded-3xl border border-neutral-200 bg-white p-8 text-neutral-600 shadow-sm">
            {ordersQuery.error.message}
          </div>
        ) : (
          <OrderTable orders={orders} />
        )}
      </div>
    </DashboardShell>
  );
}

export default function OrdersPage() {
  return (
    <Suspense fallback={<OrdersPageFallback />}>
      <OrdersPageContent />
    </Suspense>
  );
}
