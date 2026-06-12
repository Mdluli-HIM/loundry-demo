"use client";

import Link from "next/link";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus, Search } from "lucide-react";

import { DashboardShell } from "@/components/layout/dashboard-shell";
import { CustomerTable } from "@/components/customers/customer-table";
import { getCustomers } from "@/lib/customer-api";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function CustomersPage() {
  const [search, setSearch] = useState("");

  const customersQuery = useQuery({
    queryKey: ["customers", search],
    queryFn: () =>
      getCustomers({
        page: 1,
        limit: 20,
        search: search || undefined,
      }),
  });

  const customers = customersQuery.data?.data?.customers || [];

  return (
    <DashboardShell>
      <div className="space-y-6">
        <section className="flex flex-col justify-between gap-4 rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm lg:flex-row lg:items-center">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.2em] text-neutral-500">
              Customers
            </p>

            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-neutral-950">
              Customer records
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-neutral-600">
              Search existing customers by name, phone number or email before
              creating a laundry order.
            </p>
          </div>

          <Button
            asChild
            className="bg-neutral-950 text-white hover:bg-neutral-800"
          >
            <Link href="/customers/new">
              <Plus className="mr-2 h-4 w-4" />
              New customer
            </Link>
          </Button>
        </section>

        <section className="rounded-3xl border border-neutral-200 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-neutral-100 text-neutral-600">
              <Search className="h-5 w-5" />
            </div>

            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by name, phone or email..."
              className="h-11 border-neutral-300 bg-white text-neutral-950"
            />
          </div>
        </section>

        {customersQuery.isLoading ? (
          <div className="rounded-3xl border border-neutral-200 bg-white p-8 text-neutral-600 shadow-sm">
            Loading customers...
          </div>
        ) : customersQuery.isError ? (
          <div className="rounded-3xl border border-red-200 bg-red-50 p-8 text-red-700 shadow-sm">
            {customersQuery.error.message}
          </div>
        ) : (
          <CustomerTable customers={customers} />
        )}
      </div>
    </DashboardShell>
  );
}
