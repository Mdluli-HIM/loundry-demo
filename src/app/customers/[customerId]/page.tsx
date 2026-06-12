"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Mail, MapPin, Phone, ShoppingBag } from "lucide-react";

import { DashboardShell } from "@/components/layout/dashboard-shell";
import { UpdateCustomerForm } from "@/components/customers/update-customer-form";
import { getCustomerById } from "@/lib/customer-api";

import { Button } from "@/components/ui/button";

function formatDate(date: string | null) {
  if (!date) return "No visits yet";

  return new Intl.DateTimeFormat("en-ZA", {
    year: "numeric",
    month: "short",
    day: "2-digit",
  }).format(new Date(date));
}

export default function CustomerDetailPage() {
  const params = useParams();
  const customerId = String(params.customerId);

  const customerQuery = useQuery({
    queryKey: ["customer", customerId],
    queryFn: () => getCustomerById(customerId),
    enabled: Boolean(customerId),
  });

  const customer = customerQuery.data?.data?.customer;

  return (
    <DashboardShell>
      <div className="space-y-6">
        <Button asChild variant="outline">
          <Link href="/customers">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to customers
          </Link>
        </Button>

        {customerQuery.isLoading ? (
          <div className="rounded-3xl border border-neutral-200 bg-white p-8 text-neutral-600 shadow-sm">
            Loading customer profile...
          </div>
        ) : customerQuery.isError ? (
          <div className="rounded-3xl border border-red-200 bg-red-50 p-8 text-red-700 shadow-sm">
            {customerQuery.error.message}
          </div>
        ) : !customer ? (
          <div className="rounded-3xl border border-neutral-200 bg-white p-8 text-neutral-600 shadow-sm">
            Customer not found.
          </div>
        ) : (
          <>
            <section className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm">
              <p className="text-sm font-medium uppercase tracking-[0.2em] text-neutral-500">
                Customer profile
              </p>

              <div className="mt-4 flex flex-col justify-between gap-6 lg:flex-row lg:items-start">
                <div>
                  <h1 className="text-4xl font-semibold tracking-tight text-neutral-950">
                    {customer.fullName}
                  </h1>

                  <div className="mt-5 grid gap-3 text-sm text-neutral-600 sm:grid-cols-2">
                    <div className="flex items-center gap-2">
                      <Phone className="h-4 w-4 text-neutral-400" />
                      {customer.phone}
                    </div>

                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-neutral-400" />
                      {customer.email || "No email"}
                    </div>

                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-neutral-400" />
                      {customer.address || "No address"}
                    </div>

                    <div className="flex items-center gap-2">
                      <ShoppingBag className="h-4 w-4 text-neutral-400" />
                      Last visit: {formatDate(customer.lastVisitAt)}
                    </div>
                  </div>
                </div>

                <Button
                  asChild
                  className="bg-neutral-950 text-white hover:bg-neutral-800"
                >
                  <Link href={`/orders/new?customerId=${customer.id}`}>
                    Create laundry order
                  </Link>
                </Button>
              </div>
            </section>

            <section className="grid gap-4 md:grid-cols-3">
              <div className="rounded-3xl border border-neutral-200 bg-white p-5 shadow-sm">
                <p className="text-sm text-neutral-500">Total orders</p>
                <p className="mt-3 text-4xl font-semibold text-neutral-950">
                  {customer.totalOrders}
                </p>
              </div>

              <div className="rounded-3xl border border-neutral-200 bg-white p-5 shadow-sm">
                <p className="text-sm text-neutral-500">Total weight</p>
                <p className="mt-3 text-4xl font-semibold text-neutral-950">
                  {customer.totalWeightKg}kg
                </p>
              </div>

              <div className="rounded-3xl border border-neutral-200 bg-white p-5 shadow-sm">
                <p className="text-sm text-neutral-500">Total spent</p>
                <p className="mt-3 text-4xl font-semibold text-neutral-950">
                  R{customer.totalSpent}
                </p>
              </div>
            </section>

            <section className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm">
              <h2 className="text-xl font-semibold text-neutral-950">
                Update customer details
              </h2>

              <p className="mt-2 text-sm leading-6 text-neutral-600">
                Keep the customer profile clean so staff can search and check in
                laundry quickly.
              </p>

              <div className="mt-8">
                <UpdateCustomerForm customer={customer} />
              </div>
            </section>
          </>
        )}
      </div>
    </DashboardShell>
  );
}
