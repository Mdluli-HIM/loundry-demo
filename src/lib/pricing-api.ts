import { api } from "@/lib/api";
import type { ApiResponse, PriceRule, PricingMode, ServiceType } from "@/lib/types";

export type CreatePriceRulePayload = {
  name: string;
  serviceType: ServiceType;
  pricingMode: PricingMode;
  pricePerKg?: number | null;
  fixedPrice?: number | null;
  pricePerItem?: number | null;
  minimumCharge: number;
  description?: string | null;
  isActive?: boolean;
};

export type CalculatePricePayload = {
  serviceType: ServiceType;
  weightKg?: number;
  quantity?: number;
  discount?: number;
};

export type PriceCalculation = {
  serviceType: ServiceType;
  serviceName: string;
  pricingMode: PricingMode;
  weightKg: number | null;
  quantity: number | null;
  calculationBasis: string;
  minimumCharge: number;
  minimumChargeApplied: boolean;
  subtotal: number;
  discount: number;
  totalPrice: number;
};

export async function getPriceRules(params?: {
  active?: "true" | "false";
  serviceType?: ServiceType;
}) {
  const response = await api.get<
    ApiResponse<{
      priceRules: PriceRule[];
    }>
  >("/pricing", {
    params,
  });

  return response.data;
}

export async function createPriceRule(payload: CreatePriceRulePayload) {
  const response = await api.post<
    ApiResponse<{
      priceRule: PriceRule;
    }>
  >("/pricing", payload);

  return response.data;
}

export async function deactivatePriceRule(priceRuleId: string) {
  const response = await api.patch<
    ApiResponse<{
      priceRule: PriceRule;
    }>
  >(`/pricing/${priceRuleId}/deactivate`);

  return response.data;
}

export async function calculatePrice(payload: CalculatePricePayload) {
  const response = await api.post<
    ApiResponse<{
      calculation: PriceCalculation;
    }>
  >("/pricing/calculate", payload);

  return response.data;
}
