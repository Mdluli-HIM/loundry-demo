import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { DashboardShell } from "@/components/layout/dashboard-shell";
import { CreateOrderForm } from "@/components/orders/create-order-form";
import { Button } from "@/components/ui/button";

export default function NewOrderPage() {
  return (
    <DashboardShell>
      <div className="space-y-6">
        <Button asChild variant="outline">
          <Link href="/orders">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to orders
          </Link>
        </Button>

        <section className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium uppercase tracking-[0.2em] text-neutral-500">
            New laundry order
          </p>

          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-neutral-950">
            Check in laundry
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-neutral-600">
            Select a customer, choose the laundry service, calculate the
            confirmed price, and create the order.
          </p>
        </section>

        <CreateOrderForm />
      </div>
    </DashboardShell>
  );
}
