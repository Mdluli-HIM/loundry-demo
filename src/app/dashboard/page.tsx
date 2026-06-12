"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  CheckCircle2,
  Clock,
  CreditCard,
  PackageCheck,
  Plus,
  Search,
  Shirt,
  ShoppingBag,
} from "lucide-react";

import type { LaundryOrder, OrderStatus } from "@/lib/types";
import { getOrders } from "@/lib/order-api";

import { DashboardShell } from "@/components/layout/dashboard-shell";
import { OrderStatusBadge } from "@/components/orders/order-status-badge";
import { Button } from "@/components/ui/button";

function formatMoney(value: number) {
  return new Intl.NumberFormat("en-ZA", {
    style: "currency",
    currency: "ZAR",
  }).format(value);
}

function formatDate(date: string | null) {
  if (!date) return "—";

  return new Intl.DateTimeFormat("en-ZA", {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
}

function formatServiceType(serviceType: string) {
  return serviceType
    .split("_")
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(" ");
}

function getCustomerName(order: LaundryOrder) {
  if (typeof order.customer === "string") {
    return "Customer";
  }

  return order.customer.fullName;
}

function isToday(date: string | null) {
  if (!date) return false;

  const target = new Date(date);
  const today = new Date();

  return (
    target.getFullYear() === today.getFullYear() &&
    target.getMonth() === today.getMonth() &&
    target.getDate() === today.getDate()
  );
}

function countByStatus(orders: LaundryOrder[], status: OrderStatus) {
  return orders.filter((order) => order.status === status).length;
}

export default function DashboardPage() {
  const ordersQuery = useQuery({
    queryKey: ["orders", "dashboard"],
    queryFn: () =>
      getOrders({
        page: 1,
        limit: 100,
      }),
  });

  const orders = useMemo(() => {
    return ordersQuery.data?.data?.orders ?? [];
  }, [ordersQuery.data]);

  const dashboardStats = useMemo(() => {
    const checkedIn = countByStatus(orders, "checked_in");
    const washing = countByStatus(orders, "washing");
    const drying = countByStatus(orders, "drying");
    const folding = countByStatus(orders, "folding");
    const ready = countByStatus(orders, "ready_for_collection");
    const collected = countByStatus(orders, "collected");
    const cancelled = countByStatus(orders, "cancelled");

    const activeOrders = orders.filter(
      (order) => order.status !== "collected" && order.status !== "cancelled",
    );

    const todayOrders = orders.filter((order) => isToday(order.checkedInAt));

    const unpaidBalance = orders.reduce((total, order) => {
      return total + Number(order.balanceDue || 0);
    }, 0);

    const todayRevenue = todayOrders.reduce((total, order) => {
      return total + Number(order.amountPaid || 0);
    }, 0);

    const recentOrders = orders.slice(0, 6);

    return {
      totalOrders: orders.length,
      checkedIn,
      washing,
      drying,
      folding,
      ready,
      collected,
      cancelled,
      activeOrders: activeOrders.length,
      todayOrders: todayOrders.length,
      unpaidBalance,
      todayRevenue,
      recentOrders,
    };
  }, [orders]);

  const statCards = [
    {
      label: "Today’s orders",
      value: dashboardStats.todayOrders,
      description: "Laundry orders checked in today",
      icon: Clock,
      href: "/orders",
    },
    {
      label: "Active orders",
      value: dashboardStats.activeOrders,
      description: "Orders still moving through the workflow",
      icon: Shirt,
      href: "/orders",
    },
    {
      label: "Ready",
      value: dashboardStats.ready,
      description: "Orders ready for collection",
      icon: ShoppingBag,
      href: "/orders?status=ready_for_collection",
    },
    {
      label: "Collected",
      value: dashboardStats.collected,
      description: "Orders completed and collected",
      icon: CheckCircle2,
      href: "/orders?status=collected",
    },
  ];

  const workflowStats = [
    {
      label: "Checked in",
      value: dashboardStats.checkedIn,
      status: "checked_in" as OrderStatus,
    },
    {
      label: "Washing",
      value: dashboardStats.washing,
      status: "washing" as OrderStatus,
    },
    {
      label: "Drying",
      value: dashboardStats.drying,
      status: "drying" as OrderStatus,
    },
    {
      label: "Folding",
      value: dashboardStats.folding,
      status: "folding" as OrderStatus,
    },
    {
      label: "Ready",
      value: dashboardStats.ready,
      status: "ready_for_collection" as OrderStatus,
    },
    {
      label: "Cancelled",
      value: dashboardStats.cancelled,
      status: "cancelled" as OrderStatus,
    },
  ];

  return (
    <DashboardShell>
      <div className="space-y-8">
        <section className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-start">
            <div>
              <p className="text-sm font-medium uppercase tracking-[0.2em] text-neutral-500">
                Laundry operations
              </p>

              <div className="mt-3 max-w-3xl">
                <h1 className="text-4xl font-semibold tracking-tight text-neutral-950">
                  Manage today’s laundry orders from check-in to collection.
                </h1>

                <p className="mt-4 text-base leading-7 text-neutral-600">
                  Track active orders, monitor ready collections, view payment
                  balances, and keep the shop workflow moving.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <Button
                asChild
                className="rounded-full bg-neutral-950 px-5 text-white hover:bg-neutral-800"
              >
                <Link href="/orders/new">
                  <Plus className="mr-2 h-4 w-4" />
                  New order
                </Link>
              </Button>

              <Button asChild variant="outline" className="rounded-full px-5">
                <Link href="/customers">
                  <Search className="mr-2 h-4 w-4" />
                  Search customer
                </Link>
              </Button>
            </div>
          </div>
        </section>

        {ordersQuery.isLoading ? (
          <div className="rounded-3xl border border-neutral-200 bg-white p-8 text-neutral-600 shadow-sm">
            Loading dashboard data...
          </div>
        ) : ordersQuery.isError ? (
          <div className="rounded-3xl border border-neutral-200 bg-white p-8 text-neutral-600 shadow-sm">
            {ordersQuery.error.message}
          </div>
        ) : (
          <>
            <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              {statCards.map((stat) => {
                const Icon = stat.icon;

                return (
                  <Link
                    key={stat.label}
                    href={stat.href}
                    className="rounded-3xl border border-neutral-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-neutral-300 hover:shadow-md"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-sm text-neutral-500">{stat.label}</p>

                        <p className="mt-3 text-4xl font-semibold tracking-tight text-neutral-950">
                          {stat.value}
                        </p>
                      </div>

                      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-neutral-100 text-neutral-700">
                        <Icon className="h-5 w-5" />
                      </div>
                    </div>

                    <p className="mt-4 text-sm leading-5 text-neutral-500">
                      {stat.description}
                    </p>
                  </Link>
                );
              })}
            </section>

            <section className="grid gap-4 lg:grid-cols-[1fr_420px]">
              <div className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="text-lg font-semibold text-neutral-950">
                      Recent orders
                    </h2>

                    <p className="mt-1 text-sm text-neutral-600">
                      Latest laundry orders created in the system.
                    </p>
                  </div>

                  <Button asChild variant="outline" className="rounded-full">
                    <Link href="/orders">View all</Link>
                  </Button>
                </div>

                <div className="mt-6 space-y-3">
                  {dashboardStats.recentOrders.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-neutral-300 bg-neutral-50 p-6 text-sm text-neutral-600">
                      No recent orders yet. Create your first laundry order.
                    </div>
                  ) : (
                    dashboardStats.recentOrders.map((order) => (
                      <Link
                        key={order.id}
                        href={`/orders/${order.id}`}
                        className="flex flex-col gap-4 rounded-2xl border border-neutral-200 bg-white p-4 transition hover:border-neutral-300 hover:bg-neutral-50 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-medium text-neutral-950">
                              {order.orderNumber}
                            </p>

                            <OrderStatusBadge status={order.status} />
                          </div>

                          <p className="mt-2 text-sm text-neutral-500">
                            {getCustomerName(order)} ·{" "}
                            {formatServiceType(order.serviceType)}
                          </p>
                        </div>

                        <div className="text-left sm:text-right">
                          <p className="font-semibold text-neutral-950">
                            {formatMoney(order.totalPrice)}
                          </p>

                          <p className="mt-1 text-xs text-neutral-500">
                            {formatDate(order.checkedInAt)}
                          </p>
                        </div>
                      </Link>
                    ))
                  )}
                </div>
              </div>

              <div className="space-y-4">
                <div className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <h2 className="text-lg font-semibold text-neutral-950">
                        Payment overview
                      </h2>

                      <p className="mt-1 text-sm text-neutral-600">
                        In-store payment tracking only.
                      </p>
                    </div>

                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-neutral-100 text-neutral-700">
                      <CreditCard className="h-5 w-5" />
                    </div>
                  </div>

                  <div className="mt-6 grid gap-3">
                    <div className="rounded-2xl bg-neutral-50 p-4">
                      <p className="text-sm text-neutral-500">
                        Today’s recorded payments
                      </p>
                      <p className="mt-2 text-3xl font-semibold text-neutral-950">
                        {formatMoney(dashboardStats.todayRevenue)}
                      </p>
                    </div>

                    <div className="rounded-2xl bg-neutral-50 p-4">
                      <p className="text-sm text-neutral-500">
                        Outstanding balance
                      </p>
                      <p className="mt-2 text-3xl font-semibold text-neutral-950">
                        {formatMoney(dashboardStats.unpaidBalance)}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <h2 className="text-lg font-semibold text-neutral-950">
                        Workflow breakdown
                      </h2>

                      <p className="mt-1 text-sm text-neutral-600">
                        Current order status distribution.
                      </p>
                    </div>

                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-neutral-100 text-neutral-700">
                      <PackageCheck className="h-5 w-5" />
                    </div>
                  </div>

                  <div className="mt-6 space-y-3">
                    {workflowStats.map((item) => (
                      <Link
                        key={item.status}
                        href={`/orders?status=${item.status}`}
                        className="flex items-center justify-between rounded-2xl bg-neutral-50 px-4 py-3 transition hover:bg-neutral-100"
                      >
                        <div className="flex items-center gap-3">
                          <OrderStatusBadge status={item.status} />
                        </div>

                        <p className="text-lg font-semibold text-neutral-950">
                          {item.value}
                        </p>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            <section className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-neutral-950">
                Quick actions
              </h2>

              <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <Link
                  href="/customers"
                  className="rounded-2xl border border-neutral-200 p-4 text-sm font-medium text-neutral-700 transition hover:border-neutral-950 hover:text-neutral-950"
                >
                  Search customer
                </Link>

                <Link
                  href="/orders/new"
                  className="rounded-2xl border border-neutral-200 p-4 text-sm font-medium text-neutral-700 transition hover:border-neutral-950 hover:text-neutral-950"
                >
                  Create laundry order
                </Link>

                <Link
                  href="/orders?status=ready_for_collection"
                  className="rounded-2xl border border-neutral-200 p-4 text-sm font-medium text-neutral-700 transition hover:border-neutral-950 hover:text-neutral-950"
                >
                  View ready orders
                </Link>

                <Link
                  href="/pricing"
                  className="rounded-2xl border border-neutral-200 p-4 text-sm font-medium text-neutral-700 transition hover:border-neutral-950 hover:text-neutral-950"
                >
                  Manage pricing
                </Link>
              </div>
            </section>
          </>
        )}
      </div>
    </DashboardShell>
  );
}
