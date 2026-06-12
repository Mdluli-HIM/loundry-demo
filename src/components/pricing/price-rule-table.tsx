"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import type { PriceRule } from "@/lib/types";
import { deactivatePriceRule } from "@/lib/pricing-api";

import { Button } from "@/components/ui/button";

type PriceRuleTableProps = {
  priceRules: PriceRule[];
};

function formatMoney(value: number | null) {
  if (value === null || value === undefined) return "—";

  return new Intl.NumberFormat("en-ZA", {
    style: "currency",
    currency: "ZAR",
  }).format(value);
}

function formatServiceType(serviceType: string) {
  return serviceType
    .split("_")
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(" ");
}

function getPriceDisplay(priceRule: PriceRule) {
  if (priceRule.pricingMode === "per_kg") {
    return `${formatMoney(priceRule.pricePerKg)} / kg`;
  }

  if (priceRule.pricingMode === "fixed") {
    return `${formatMoney(priceRule.fixedPrice)} fix`;
  }

  if (priceRule.pricingMode === "per_item") {
    return `${formatMoney(priceRule.pricePerItem)} / item`;
  }

  return "—";
}

export function PriceRuleTable({ priceRules }: PriceRuleTableProps) {
  const queryClient = useQueryClient();

  const deactivateMutation = useMutation({
    mutationFn: deactivatePriceRule,
    onSuccess: async (response) => {
      await queryClient.invalidateQueries({
        queryKey: ["price-rules"],
      });

      toast.success(response.message || "Price rule deactivated");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  if (priceRules.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-neutral-300 bg-white p-10 text-center">
        <h3 className="text-lg font-semibold text-neutral-950">
          No price rules yet
        </h3>

        <p className="mt-2 text-sm text-neutral-500">
          Create your first service price for wash only, wash and fold, ironing,
          or blanket cleani.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead className="border-b border-neutral-200 bg-neutral-50 text-xs uppercase tracking-[0.16em] text-neutral-500">
            <tr>
              <th className="px-5 py-4 font-medium">Service</th>
              <th className="px-5 py-4 font-medium">Type</th>
              <th className="px-5 py-4 font-medium">Mode</th>
              <th className="px-5 py-4 font-medium">Price</th>
              <th className="px-5 py-4 font-medium">Minimum</th>
              <th className="px-5 py-4 font-medium">Status</th>
              <th className="px-5 py-4 font-medium text-right">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-neutral-100">
            {priceRules.map((priceRule) => (
              <tr key={priceRule.id} className="transition hover:bg-neutral-50">
                <td className="px-5 py-4">
                  <p className="font-medium text-neutral-950">
                    {priceRule.name}
                  </p>
                  <p className="mt-1 text-xs text-neutral-500">
                    {priceRule.description || "No description"}
                  </p>
                </td>

                <td className="px-5 py-4 text-neutral-700">
                  {formatServiceType(priceRule.serviceType)}
                </td>

                <td className="px-5 py-4 text-neutral-700">
                  {priceRule.pricingMode.replace("_", " ")}
                </td>

                <td className="px-5 py-4 font-medium text-neutral-950">
                  {getPriceDisplay(priceRule)}
                </td>

                <td className="px-5 py-4 text-neutral-700">
                  {formatMoney(priceRule.minimumCharge)}
                </td>

                <td className="px-5 py-4">
                  <span
                    className={[
                      "rounded-full px-3 py-1 text-xs font-medium",
                      priceRule.isActive
                        ? "bg-green-50 text-green-700 ring-1 ring-green-200"
                        : "bg-neutral-100 text-neutral-500 ring-1 ring-neutral-200",
                    ].join(" ")}
                  >
                    {priceRule.isActive ? "Active" : "Inactive"}
                  </span>
                </td>

                <td className="px-5 py-4 text-right">
                  {priceRule.isActive ? (
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={deactivateMutation.isPending}
                      onClick={() => deactivateMutation.mutate(priceRule.id)}
                    >
                      Deactivate
                    </Button>
                  ) : (
                    <span className="text-xs text-neutral-400">No action</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
