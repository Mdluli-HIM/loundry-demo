"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import type { PricingMode, ServiceType } from "@/lib/types";
import { createPriceRule } from "@/lib/pricing-api";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const serviceOptions: { label: string; value: ServiceType }[] = [
  { label: "Wash Only", value: "wash_only" },
  { label: "Wash and Fold", value: "wash_and_fold" },
  { label: "Ironing", value: "ironing" },
  { label: "Blanket", value: "blanket" },
  { label: "Dry Cleaning", value: "dry_cleaning" },
  { label: "Other", value: "other" },
];

const pricingModeOptions: { label: string; value: PricingMode }[] = [
  { label: "Per kg", value: "per_kg" },
  { label: "Fixed price", value: "fixed" },
  { label: "Per item", value: "per_item" },
];

function toNumber(value: string) {
  if (!value) return undefined;
  return Number(value);
}

export function CreatePriceRuleForm() {
  const queryClient = useQueryClient();

  const [name, setName] = useState("");
  const [serviceType, setServiceType] = useState<ServiceType>("wash_and_fold");
  const [pricingMode, setPricingMode] = useState<PricingMode>("per_kg");

  const [pricePerKg, setPricePerKg] = useState("");
  const [fixedPrice, setFixedPrice] = useState("");
  const [pricePerItem, setPricePerItem] = useState("");
  const [minimumCharge, setMinimumCharge] = useState("0");
  const [description, setDescription] = useState("");

  const createMutation = useMutation({
    mutationFn: createPriceRule,
    onSuccess: async (response) => {
      await queryClient.invalidateQueries({
        queryKey: ["price-rules"],
      });

      toast.success(response.message || "Price rule created successfully");

      setName("");
      setPricePerKg("");
      setFixedPrice("");
      setPricePerItem("");
      setMinimumCharge("0");
      setDescription("");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    createMutation.mutate({
      name,
      serviceType,
      pricingMode,
      pricePerKg: pricingMode === "per_kg" ? toNumber(pricePerKg) : null,
      fixedPrice: pricingMode === "fixed" ? toNumber(fixedPrice) : null,
      pricePerItem: pricingMode === "per_item" ? toNumber(pricePerItem) : null,
      minimumCharge: Number(minimumCharge || 0),
      description: description || null,
      isActive: true,
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid gap-5 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="name" className="text-neutral-800">
            Service name
          </Label>

          <Input
            id="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Wash and Fold"
            required
            className="h-11 border-neutral-300 bg-white text-neutral-950"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="serviceType" className="text-neutral-800">
            Service type
          </Label>

          <select
            id="serviceType"
            value={serviceType}
            onChange={(event) => setServiceType(event.target.value as ServiceType)}
            className="h-11 w-full rounded-md border border-neutral-300 bg-white px-3 text-sm text-neutral-950 shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-neutral-950"
          >
            {serviceOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="pricingMode" className="text-neutral-800">
            Pricing mode
          </Label>

          <select
            id="pricingMode"
            value={pricingMode}
            onChange={(event) => setPricingMode(event.target.value as PricingMode)}
            className="h-11 w-full rounded-md border border-neutral-300 bg-white px-3 text-sm text-neutral-950 shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-neutral-950"
          >
            {pricingModeOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {pricingMode === "per_kg" && (
          <div className="space-y-2">
            <Label htmlFor="pricePerKg" className="text-neutral-800">
              Price per kg
            </Label>

            <Input
              id="pricePerKg"
              type="number"
              min="0"
              step="0.01"
              value={pricePerKg}
              onChange={(event) => setPricePerKg(event.target.value)}
              placeholder="25"
              required
              className="h-11 border-neutral-300 bg-white text-neutral-950"
            />
          </div>
        )}

        {pricingMode === "fixed" && (
          <div className="space-y-2">
            <Label htmlFor="fixedPrice" className="text-neutral-800">
              Fixed price
            </Label>

            <Input
              id="fixedPrice"
              type="number"
              min="0"
              step="0.01"
              value={fixedPrice}
              onChange={(event) => setFixedPrice(event.target.value)}
              placeholder="80"
              required
              className="h-11 border-neutral-300 bg-white text-neutral-950"
            />
          </div>
        )}

        {pricingMode === "per_item" && (
          <div className="space-y-2">
            <Label htmlFor="pricePerItem" className="text-neutral-800">
              Price per item
            </Label>

            <Input
              id="pricePerItem"
              type="number"
              min="0"
              step="0.01"
              value={pricePerItem}
              onChange={(event) => setPricePerItem(event.target.value)}
              placeholder="12"
              required
              className="h-11 border-neutral-300 bg-white text-neutral-950"
            />
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="minimumCharge" className="text-neutral-800">
            Minimum charge
          </Label>

          <Input
            id="minimumCharge"
            type="number"
            min="0"
            step="0.01"
            value={minimumCharge}
            onChange={(event) => setMinimumCharge(event.target.value)}
            placeholder="60"
            className="h-11 border-neutral-300 bg-white text-neutral-950"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description" className="text-neutral-800">
          Description
        </Label>

        <textarea
          id="description"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="Standard wash, dry and fold service."
          className="min-h-24 w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-950 shadow-sm outline-none placeholder:text-neutral-400 focus-visible:ring-2 focus-visible:ring-neutral-950"
        />
      </div>

      <div className="flex justify-end">
        <Button
          type="submit"
          disabled={createMutation.isPending}
          className="bg-neutral-950 text-white hover:bg-neutral-800"
        >
          {createMutation.isPending ? "Creating price..." : "Create price rule"}
        </Button>
      </div>
    </form>
  );
}
