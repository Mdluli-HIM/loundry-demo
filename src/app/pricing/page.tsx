"use client";

import { useQuery } from "@tanstack/react-query";

import { DashboardShell } from "@/components/layout/dashboard-shell";
import { CreatePriceRuleForm } from "@/components/pricing/create-price-rule-form";
import { PriceRuleTable } from "@/components/pricing/price-rule-table";
import { getPriceRules } from "@/lib/pricing-api";

export default function PricingPage() {
  const priceRulesQuery = useQuery({
    queryKey: ["price-rules"],
    queryFn: () => getPriceRules(),
  });

  const priceRules = priceRulesQuery.data?.data?.priceRules || [];

  return (
    <DashboardShell>
      <div className="space-y-6">
        <section className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium uppercase tracking-[0.2em] text-neutral-500">
            Pricing
          </p>

          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-neutral-950">
            Service pricing
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-neutral-600">
            Create and manage the prices used when staff check in laundry.
            The backend will use active price rules to calculate confirmed order
            totals.
          </p>
        </section>

        <section className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-neutral-950">
            Create price rule
          </h2>

          <p className="mt-2 text-sm leading-6 text-neutral-600">
            Only one active price rule is allowed per service type. If you want
            to change a service price, deactivate the old one first.
          </p>

          <div className="mt-8">
            <CreatePriceRuleForm />
          </div>
        </section>

        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-semibold text-neutral-950">
              Current price rules
            </h2>

            <p className="mt-1 text-sm text-neutral-600">
              Active and inactive pricing records from the backend.
            </p>
          </div>

          {priceRulesQuery.isLoading ? (
            <div className="rounded-3xl border border-neutral-200 bg-white p-8 text-neutral-600 shadow-sm">
              Loading price rules...
            </div>
          ) : priceRulesQuery.isError ? (
            <div className="rounded-3xl border border-red-200 bg-red-50 p-8 text-red-700 shadow-sm">
              {priceRulesQuery.error.message}
            </div>
          ) : (
            <PriceRuleTable priceRules={priceRules} />
          )}
        </section>
      </div>
    </DashboardShell>
  );
}
