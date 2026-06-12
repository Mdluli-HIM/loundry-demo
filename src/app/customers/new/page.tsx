import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { DashboardShell } from "@/components/layout/dashboard-shell";
import { CreateCustomerForm } from "@/components/customers/create-customer-form";
import { Button } from "@/components/ui/button";

export default function NewCustomerPage() {
  return (
    <DashboardShell>
      <div className="space-y-6">
        <Button asChild variant="outline">
          <Link href="/customers">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to customers
          </Link>
        </Button>

        <section className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium uppercase tracking-[0.2em] text-neutral-500">
            New customer
          </p>

          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-neutral-950">
            Create customer profile
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-neutral-600">
            Add the customer’s basic information before checking in laundry.
            Phone numbers must be unique.
          </p>

          <div className="mt-8">
            <CreateCustomerForm />
          </div>
        </section>
      </div>
    </DashboardShell>
  );
}
