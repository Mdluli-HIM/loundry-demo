"use client";

import Link from "next/link";
import type { Customer } from "@/lib/types";
import { Button } from "@/components/ui/button";

type CustomerTableProps = {
  customers: Customer[];
};

function formatDate(date: string | null) {
  if (!date) return "No visits yet";

  return new Intl.DateTimeFormat("en-ZA", {
    year: "numeric",
    month: "short",
    day: "2-digit",
  }).format(new Date(date));
}

export function CustomerTable({ customers }: CustomerTableProps) {
  if (customers.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-neutral-300 bg-white p-10 text-center">
        <h3 className="text-lg font-semibold text-neutral-950">
          No customers found
        </h3>
        <p className="mt-2 text-sm text-neutral-500">
          Create your first customer profile or try a different search.
        </p>

        <Button
          asChild
          className="mt-5 bg-neutral-950 text-white hover:bg-neutral-800"
        >
          <Link href="/customers/new">Create customer</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[850px] text-left text-sm">
          <thead className="border-b border-neutral-200 bg-neutral-50 text-xs uppercase tracking-[0.16em] text-neutral-500">
            <tr>
              <th className="px-5 py-4 font-medium">Customer</th>
              <th className="px-5 py-4 font-medium">Phone</th>
              <th className="px-5 py-4 font-medium">Orders</th>
              <th className="px-5 py-4 font-medium">Total weight</th>
              <th className="px-5 py-4 font-medium">Last visit</th>
              <th className="px-5 py-4 font-medium text-right">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-neutral-100">
            {customers.map((customer) => (
              <tr key={customer.id} className="transition hover:bg-neutral-50">
                <td className="px-5 py-4">
                  <div>
                    <p className="font-medium text-neutral-950">
                      {customer.fullName}
                    </p>
                    <p className="mt-1 text-xs text-neutral-500">
                      {customer.email || "No email"}
                    </p>
                  </div>
                </td>

                <td className="px-5 py-4 text-neutral-700">{customer.phone}</td>

                <td className="px-5 py-4 text-neutral-700">
                  {customer.totalOrders}
                </td>

                <td className="px-5 py-4 text-neutral-700">
                  {customer.totalWeightKg}kg
                </td>

                <td className="px-5 py-4 text-neutral-700">
                  {formatDate(customer.lastVisitAt)}
                </td>

                <td className="px-5 py-4 text-right">
                  <Button asChild variant="outline" size="sm">
                    <Link href={`/customers/${customer.id}`}>View</Link>
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
