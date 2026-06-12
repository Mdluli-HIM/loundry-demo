"use client";

import Link from "next/link";

import type { LaundryOrder } from "@/lib/types";
import { OrderStatusBadge } from "@/components/orders/order-status-badge";
import { StatusActions } from "@/components/orders/status-actions";
import { Button } from "@/components/ui/button";

type OrderTableProps = {
  orders: LaundryOrder[];
};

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

function getCustomer(order: LaundryOrder) {
  if (typeof order.customer === "string") {
    return {
      id: order.customer,
      fullName: "Customer",
      phone: "—",
    };
  }

  return {
    id: order.customer.id,
    fullName: order.customer.fullName,
    phone: order.customer.phone,
  };
}

function getPaymentBadgeClass(paymentStatus: string) {
  if (paymentStatus === "paid") {
    return "bg-emerald-50 text-emerald-700 ring-emerald-100";
  }

  if (paymentStatus === "partial") {
    return "bg-amber-50 text-amber-700 ring-amber-100";
  }

  return "bg-neutral-100 text-neutral-600 ring-neutral-200";
}

export function OrderTable({ orders }: OrderTableProps) {
  if (orders.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-neutral-300 bg-white p-10 text-center">
        <h3 className="text-lg font-semibold text-neutral-950">
          No laundry orders found
        </h3>

        <p className="mt-2 text-sm text-neutral-500">
          Create a new laundry order or adjust your filters.
        </p>

        <Button
          asChild
          className="mt-5 bg-neutral-950 text-white hover:bg-neutral-800"
        >
          <Link href="/orders/new">Create laundry order</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1250px] text-left text-sm">
          <thead className="border-b border-neutral-200 bg-neutral-50/80 text-[11px] uppercase tracking-[0.18em] text-neutral-500">
            <tr>
              <th className="px-5 py-4 font-medium">Order</th>
              <th className="px-5 py-4 font-medium">Customer</th>
              <th className="px-5 py-4 font-medium">Service</th>
              <th className="px-5 py-4 font-medium">Status</th>
              <th className="px-5 py-4 font-medium">Payment</th>
              <th className="px-5 py-4 font-medium">Total</th>
              <th className="px-5 py-4 font-medium">Checked in</th>
              <th className="px-5 py-4 font-medium text-right">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-neutral-100">
            {orders.map((order) => {
              const customer = getCustomer(order);

              return (
                <tr
                  key={order.id}
                  className="transition hover:bg-neutral-50/70"
                >
                  <td className="px-5 py-4 align-top">
                    <Link
                      href={`/orders/${order.id}`}
                      className="font-medium text-neutral-950 hover:underline"
                    >
                      {order.orderNumber}
                    </Link>

                    <p className="mt-1 text-xs text-neutral-500">
                      {order.weightKg
                        ? `${order.weightKg}kg`
                        : `${order.quantity} item(s)`}
                    </p>
                  </td>

                  <td className="px-5 py-4 align-top">
                    <Link
                      href={`/customers/${customer.id}`}
                      className="font-medium text-neutral-900 hover:underline"
                    >
                      {customer.fullName}
                    </Link>

                    <p className="mt-1 text-xs text-neutral-500">
                      {customer.phone}
                    </p>
                  </td>

                  <td className="px-5 py-4 align-top text-neutral-700">
                    {formatServiceType(order.serviceType)}
                  </td>

                  <td className="px-5 py-4 align-top">
                    <OrderStatusBadge status={order.status} />
                  </td>

                  <td className="px-5 py-4 align-top">
                    <span
                      className={[
                        "inline-flex rounded-full px-3 py-1 text-xs font-medium capitalize ring-1",
                        getPaymentBadgeClass(order.paymentStatus),
                      ].join(" ")}
                    >
                      {order.paymentStatus}
                    </span>

                    <p className="mt-2 text-xs text-neutral-500">
                      Balance: {formatMoney(order.balanceDue)}
                    </p>
                  </td>

                  <td className="px-5 py-4 align-top font-medium text-neutral-950">
                    {formatMoney(order.totalPrice)}
                  </td>

                  <td className="px-5 py-4 align-top text-neutral-600">
                    {formatDate(order.checkedInAt)}
                  </td>

                  <td className="px-5 py-4 align-top text-right">
                    <StatusActions order={order} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
