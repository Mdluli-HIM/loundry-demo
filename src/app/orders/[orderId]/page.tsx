"use client";

"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Phone, ReceiptText, Shirt, User } from "lucide-react";

import type { LaundryOrder } from "@/lib/types";
import { getOrderById } from "@/lib/order-api";

import { DashboardShell } from "@/components/layout/dashboard-shell";
import { OrderStatusBadge } from "@/components/orders/order-status-badge";
import { StatusActions } from "@/components/orders/status-actions";
import { Button } from "@/components/ui/button";

function formatMoney(value: number | null | undefined) {
  return new Intl.NumberFormat("en-ZA", {
    style: "currency",
    currency: "ZAR",
  }).format(value || 0);
}

function formatDate(date: string | null | undefined) {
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

function formatStatus(status: string) {
  return status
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
      email: null,
    };
  }

  return order.customer;
}

function paymentStatusClass(paymentStatus: string) {
  if (paymentStatus === "paid") {
    return "bg-emerald-50 text-emerald-700 ring-emerald-100";
  }

  if (paymentStatus === "partial") {
    return "bg-amber-50 text-amber-700 ring-amber-100";
  }

  return "bg-neutral-100 text-neutral-600 ring-neutral-200";
}

function DetailCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm">
      <h2 className="text-lg font-semibold text-neutral-950">{title}</h2>
      <div className="mt-5">{children}</div>
    </section>
  );
}

function DetailRow({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-6 border-b border-neutral-100 py-3 last:border-b-0">
      <p className="text-sm text-neutral-500">{label}</p>
      <div className="text-right text-sm font-medium text-neutral-900">
        {value}
      </div>
    </div>
  );
}

export default function OrderDetailPage() {
  const params = useParams();
  const orderId = String(params.orderId);

  const orderQuery = useQuery({
    queryKey: ["order", orderId],
    queryFn: () => getOrderById(orderId),
    enabled: Boolean(orderId),
  });

  const order = orderQuery.data?.data?.order;
  const customer = order ? getCustomer(order) : null;

  return (
    <DashboardShell>
      <div className="space-y-6">
        <Button asChild variant="outline">
          <Link href="/orders">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to orders
          </Link>
        </Button>

        {orderQuery.isLoading ? (
          <div className="rounded-3xl border border-neutral-200 bg-white p-8 text-neutral-600 shadow-sm">
            Loading order details...
          </div>
        ) : orderQuery.isError ? (
          <div className="rounded-3xl border border-neutral-200 bg-white p-8 text-neutral-600 shadow-sm">
            {orderQuery.error.message}
          </div>
        ) : !order || !customer ? (
          <div className="rounded-3xl border border-neutral-200 bg-white p-8 text-neutral-600 shadow-sm">
            Order not found.
          </div>
        ) : (
          <>
            <section className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm">
              <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-start">
                <div>
                  <p className="text-sm font-medium uppercase tracking-[0.2em] text-neutral-500">
                    Order details
                  </p>

                  <h1 className="mt-3 text-4xl font-semibold tracking-tight text-neutral-950">
                    {order.orderNumber}
                  </h1>

                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <OrderStatusBadge status={order.status} />

                    <span
                      className={[
                        "inline-flex rounded-full px-3 py-1 text-xs font-medium capitalize ring-1",
                        paymentStatusClass(order.paymentStatus),
                      ].join(" ")}
                    >
                      {order.paymentStatus}
                    </span>

                    <span className="text-sm text-neutral-500">
                      Checked in {formatDate(order.checkedInAt)}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col items-start gap-3 lg:items-end">
                  <p className="text-sm text-neutral-500">Next action</p>
                  <StatusActions order={order} />
                </div>
              </div>
            </section>

            <section className="grid gap-4 md:grid-cols-3">
              <div className="rounded-3xl border border-neutral-200 bg-white p-5 shadow-sm">
                <p className="text-sm text-neutral-500">Total price</p>
                <p className="mt-3 text-4xl font-semibold text-neutral-950">
                  {formatMoney(order.totalPrice)}
                </p>
              </div>

              <div className="rounded-3xl border border-neutral-200 bg-white p-5 shadow-sm">
                <p className="text-sm text-neutral-500">Amount paid</p>
                <p className="mt-3 text-4xl font-semibold text-neutral-950">
                  {formatMoney(order.amountPaid)}
                </p>
              </div>

              <div className="rounded-3xl border border-neutral-200 bg-white p-5 shadow-sm">
                <p className="text-sm text-neutral-500">Balance due</p>
                <p className="mt-3 text-4xl font-semibold text-neutral-950">
                  {formatMoney(order.balanceDue)}
                </p>
              </div>
            </section>

            <section className="grid gap-6 xl:grid-cols-[1fr_420px]">
              <div className="space-y-6">
                <DetailCard title="Customer">
                  <div className="space-y-3">
                    <div className="flex items-start gap-3 rounded-2xl bg-neutral-50 p-4">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-neutral-600 ring-1 ring-neutral-200">
                        <User className="h-4 w-4" />
                      </div>

                      <div>
                        <Link
                          href={`/customers/${customer.id}`}
                          className="font-semibold text-neutral-950 hover:underline"
                        >
                          {customer.fullName}
                        </Link>

                        <div className="mt-2 flex flex-wrap gap-3 text-sm text-neutral-500">
                          <span className="inline-flex items-center gap-1">
                            <Phone className="h-3.5 w-3.5" />
                            {customer.phone}
                          </span>

                          <span>{customer.email || "No email"}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </DetailCard>

                <DetailCard title="Laundry details">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="rounded-2xl bg-neutral-50 p-4">
                      <div className="flex items-center gap-2 text-sm text-neutral-500">
                        <Shirt className="h-4 w-4" />
                        Service
                      </div>

                      <p className="mt-2 font-semibold text-neutral-950">
                        {formatServiceType(order.serviceType)}
                      </p>
                    </div>

                    <div className="rounded-2xl bg-neutral-50 p-4">
                      <div className="flex items-center gap-2 text-sm text-neutral-500">
                        <ReceiptText className="h-4 w-4" />
                        Measurement
                      </div>

                      <p className="mt-2 font-semibold text-neutral-950">
                        {order.weightKg
                          ? `${order.weightKg}kg`
                          : `${order.quantity} item(s)`}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 grid gap-5 md:grid-cols-2">
                    <div>
                      <p className="text-sm font-medium text-neutral-700">
                        Items description
                      </p>
                      <p className="mt-2 rounded-2xl bg-neutral-50 p-4 text-sm leading-6 text-neutral-600">
                        {order.itemsDescription ||
                          "No items description added."}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm font-medium text-neutral-700">
                        Special instructions
                      </p>
                      <p className="mt-2 rounded-2xl bg-neutral-50 p-4 text-sm leading-6 text-neutral-600">
                        {order.specialInstructions ||
                          "No special instructions added."}
                      </p>
                    </div>
                  </div>
                </DetailCard>

                <DetailCard title="Status timeline">
                  {order.statusHistory && order.statusHistory.length > 0 ? (
                    <div className="space-y-4">
                      {order.statusHistory.map((item, index) => (
                        <div
                          key={`${item.status}-${item.changedAt}-${index}`}
                          className="flex gap-4"
                        >
                          <div className="flex flex-col items-center">
                            <div className="h-3 w-3 rounded-full bg-neutral-950" />
                            {index !== order.statusHistory!.length - 1 && (
                              <div className="mt-2 h-full min-h-10 w-px bg-neutral-200" />
                            )}
                          </div>

                          <div className="pb-4">
                            <p className="font-medium text-neutral-950">
                              {formatStatus(item.status)}
                            </p>

                            <p className="mt-1 text-sm text-neutral-500">
                              {formatDate(item.changedAt)}
                            </p>

                            {item.note && (
                              <p className="mt-2 text-sm leading-6 text-neutral-600">
                                {item.note}
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-neutral-500">
                      No status history recorded.
                    </p>
                  )}
                </DetailCard>
              </div>

              <div className="space-y-6">
                <DetailCard title="Payment">
                  <DetailRow
                    label="Payment status"
                    value={order.paymentStatus}
                  />
                  <DetailRow
                    label="Payment timing"
                    value={order.paymentTiming}
                  />
                  <DetailRow
                    label="Payment method"
                    value={order.paymentMethod || "—"}
                  />
                  <DetailRow
                    label="Amount paid"
                    value={formatMoney(order.amountPaid)}
                  />
                  <DetailRow
                    label="Balance due"
                    value={formatMoney(order.balanceDue)}
                  />
                </DetailCard>

                <DetailCard title="Price breakdown">
                  <DetailRow
                    label="Subtotal"
                    value={formatMoney(order.subtotal)}
                  />
                  <DetailRow
                    label="Discount"
                    value={formatMoney(order.discount)}
                  />
                  <DetailRow
                    label="Total"
                    value={formatMoney(order.totalPrice)}
                  />

                  {order.priceSnapshot && (
                    <>
                      <DetailRow
                        label="Calculation"
                        value={order.priceSnapshot.calculationBasis}
                      />
                      <DetailRow
                        label="Minimum charge"
                        value={
                          order.priceSnapshot.minimumChargeApplied
                            ? "Applied"
                            : "Not applied"
                        }
                      />
                    </>
                  )}
                </DetailCard>

                <DetailCard title="Timestamps">
                  <DetailRow
                    label="Checked in"
                    value={formatDate(order.checkedInAt)}
                  />
                  <DetailRow
                    label="Washing started"
                    value={formatDate(order.washingStartedAt)}
                  />
                  <DetailRow
                    label="Drying started"
                    value={formatDate(order.dryingStartedAt)}
                  />
                  <DetailRow
                    label="Folding started"
                    value={formatDate(order.foldingStartedAt)}
                  />
                  <DetailRow label="Ready" value={formatDate(order.readyAt)} />
                  <DetailRow
                    label="Collected"
                    value={formatDate(order.collectedAt)}
                  />
                  <DetailRow
                    label="Cancelled"
                    value={formatDate(order.cancelledAt)}
                  />
                </DetailCard>
              </div>
            </section>
          </>
        )}
      </div>
    </DashboardShell>
  );
}
