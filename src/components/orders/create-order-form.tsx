"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { Search } from "lucide-react";

import type {
  Customer,
  PaymentMethod,
  PaymentTiming,
  PriceRule,
  ServiceType,
} from "@/lib/types";

import { getCustomerById, searchCustomerByPhone } from "@/lib/customer-api";

import {
  calculatePrice,
  getPriceRules,
  type PriceCalculation,
} from "@/lib/pricing-api";

import { createLaundryOrder } from "@/lib/order-api";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function formatMoney(value: number | undefined | null) {
  if (value === null || value === undefined) return "R0.00";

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

function getActiveServiceOptions(priceRules: PriceRule[]) {
  return priceRules.filter((rule) => rule.isActive);
}

export function CreateOrderForm() {
  const searchParams = useSearchParams();
  const customerIdFromUrl = searchParams.get("customerId");

  const [phoneSearch, setPhoneSearch] = useState("");
  const [searchedCustomer, setSearchedCustomer] = useState<Customer | null>(
    null,
  );

  const [serviceType, setServiceType] = useState<ServiceType>("wash_and_fold");

  const [weightKg, setWeightKg] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [discount, setDiscount] = useState("0");

  const [itemsDescription, setItemsDescription] = useState("");
  const [specialInstructions, setSpecialInstructions] = useState("");

  const [paymentTiming, setPaymentTiming] =
    useState<PaymentTiming>("pay_later");

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(null);
  const [amountPaid, setAmountPaid] = useState("0");

  const [calculation, setCalculation] = useState<PriceCalculation | null>(null);
  const [createdOrderNumber, setCreatedOrderNumber] = useState<string | null>(
    null,
  );

  const customerQuery = useQuery({
    queryKey: ["customer", customerIdFromUrl],
    queryFn: () => getCustomerById(String(customerIdFromUrl)),
    enabled: Boolean(customerIdFromUrl),
  });

  const customerFromUrl = customerQuery.data?.data?.customer || null;
  const selectedCustomer = searchedCustomer || customerFromUrl;

  const priceRulesQuery = useQuery({
    queryKey: ["price-rules", "active"],
    queryFn: () => getPriceRules({ active: "true" }),
  });

  const activePriceRules = useMemo(() => {
    return getActiveServiceOptions(
      priceRulesQuery.data?.data?.priceRules || [],
    );
  }, [priceRulesQuery.data]);

  const defaultServiceType =
    activePriceRules[0]?.serviceType || "wash_and_fold";

  const effectiveServiceType = activePriceRules.some(
    (rule) => rule.serviceType === serviceType,
  )
    ? serviceType
    : defaultServiceType;

  const selectedPriceRule = activePriceRules.find(
    (rule) => rule.serviceType === effectiveServiceType,
  );

  const searchCustomerMutation = useMutation({
    mutationFn: searchCustomerByPhone,
    onSuccess: (response) => {
      const customer = response.data?.customer;

      if (!customer) {
        toast.error("Customer not found");
        return;
      }

      setSearchedCustomer(customer);
      toast.success("Customer found");
    },
    onError: (error) => {
      setSearchedCustomer(null);
      toast.error(error.message);
    },
  });

  const calculateMutation = useMutation({
    mutationFn: calculatePrice,
    onSuccess: (response) => {
      const nextCalculation = response.data?.calculation;

      if (!nextCalculation) {
        toast.error("Price calculation failed");
        return;
      }

      setCalculation(nextCalculation);
      toast.success("Price calculated");
    },
    onError: (error) => {
      setCalculation(null);
      toast.error(error.message);
    },
  });

  const createOrderMutation = useMutation({
    mutationFn: createLaundryOrder,
    onSuccess: (response) => {
      const order = response.data?.order;

      if (!order) {
        toast.error("Order was created but response was missing order details");
        return;
      }

      setCreatedOrderNumber(order.orderNumber);
      toast.success(response.message || "Laundry order created successfully");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  function handleCustomerSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!phoneSearch.trim()) {
      toast.error("Enter a customer phone number");
      return;
    }

    searchCustomerMutation.mutate(phoneSearch.trim());
  }

  function handleCalculatePrice() {
    if (!selectedPriceRule) {
      toast.error("Select a valid active service price");
      return;
    }

    calculateMutation.mutate({
      serviceType: effectiveServiceType,
      weightKg: weightKg ? Number(weightKg) : undefined,
      quantity: quantity ? Number(quantity) : undefined,
      discount: discount ? Number(discount) : 0,
    });
  }

  function handleCreateOrder(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!selectedCustomer) {
      toast.error("Select a customer first");
      return;
    }

    if (!calculation) {
      toast.error("Calculate the price before creating the order");
      return;
    }

    createOrderMutation.mutate({
      customerId: selectedCustomer.id,
      serviceType: effectiveServiceType,
      weightKg: weightKg ? Number(weightKg) : undefined,
      quantity: quantity ? Number(quantity) : 1,
      discount: discount ? Number(discount) : 0,
      itemsDescription: itemsDescription || null,
      specialInstructions: specialInstructions || null,
      paymentTiming,
      paymentMethod: paymentTiming === "pay_now" ? paymentMethod : null,
      amountPaid: paymentTiming === "pay_now" ? Number(amountPaid || 0) : 0,
    });
  }

  function resetOrderForm() {
    setCreatedOrderNumber(null);
    setCalculation(null);
    setItemsDescription("");
    setSpecialInstructions("");
    setWeightKg("");
    setQuantity("1");
    setDiscount("0");
    setPaymentTiming("pay_later");
    setPaymentMethod(null);
    setAmountPaid("0");
  }

  const needsWeight = selectedPriceRule?.pricingMode === "per_kg";
  const needsQuantity = selectedPriceRule?.pricingMode === "per_item";

  return (
    <div className="space-y-6">
      {createdOrderNumber && (
        <div className="rounded-3xl border border-green-200 bg-green-50 p-6 text-green-800 shadow-sm">
          <p className="text-sm font-medium">Order created successfully</p>

          <h2 className="mt-2 text-3xl font-semibold">{createdOrderNumber}</h2>

          <p className="mt-2 text-sm">
            The laundry order has been checked in and can now be managed from
            the orders page.
          </p>

          <div className="mt-5 flex flex-wrap gap-3">
            <Button asChild variant="outline">
              <Link href="/orders">View orders</Link>
            </Button>

            <Button
              type="button"
              className="bg-neutral-950 text-white hover:bg-neutral-800"
              onClick={resetOrderForm}
            >
              Create another order
            </Button>
          </div>
        </div>
      )}

      <section className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-neutral-950">
          1. Select customer
        </h2>

        <p className="mt-2 text-sm text-neutral-600">
          Search by phone number or open this page from a customer profile.
        </p>

        <form onSubmit={handleCustomerSearch} className="mt-5 flex gap-3">
          <Input
            value={phoneSearch}
            onChange={(event) => setPhoneSearch(event.target.value)}
            placeholder={
              customerFromUrl?.phone ? customerFromUrl.phone : "0712345678"
            }
            className="h-11 border-neutral-300 bg-white text-neutral-950"
          />

          <Button
            type="submit"
            disabled={searchCustomerMutation.isPending}
            className="bg-neutral-950 text-white hover:bg-neutral-800"
          >
            <Search className="mr-2 h-4 w-4" />
            {searchCustomerMutation.isPending ? "Searching..." : "Search"}
          </Button>
        </form>

        {customerQuery.isLoading ? (
          <div className="mt-5 rounded-2xl border border-neutral-200 bg-neutral-50 p-4 text-sm text-neutral-600">
            Loading customer from profile...
          </div>
        ) : selectedCustomer ? (
          <div className="mt-5 rounded-2xl border border-neutral-200 bg-neutral-50 p-4">
            <p className="font-medium text-neutral-950">
              {selectedCustomer.fullName}
            </p>

            <p className="mt-1 text-sm text-neutral-600">
              {selectedCustomer.phone} · {selectedCustomer.email || "No email"}
            </p>
          </div>
        ) : (
          <div className="mt-5 rounded-2xl border border-dashed border-neutral-300 bg-neutral-50 p-4 text-sm text-neutral-600">
            No customer selected.
            <Link
              href="/customers/new"
              className="ml-1 font-medium text-neutral-950 underline"
            >
              Create a new customer
            </Link>
          </div>
        )}
      </section>

      <form onSubmit={handleCreateOrder} className="space-y-6">
        <section className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-neutral-950">
            2. Laundry details
          </h2>

          {priceRulesQuery.isLoading ? (
            <div className="mt-5 rounded-2xl border border-neutral-200 bg-neutral-50 p-4 text-sm text-neutral-600">
              Loading active price rules...
            </div>
          ) : activePriceRules.length === 0 ? (
            <div className="mt-5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              No active price rules found. Create pricing first on the pricing
              page.
              <Link href="/pricing" className="ml-1 font-medium underline">
                Go to pricing
              </Link>
            </div>
          ) : (
            <>
              <div className="mt-6 grid gap-5 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="serviceType" className="text-neutral-800">
                    Service type
                  </Label>

                  <select
                    id="serviceType"
                    value={effectiveServiceType}
                    onChange={(event) => {
                      setServiceType(event.target.value as ServiceType);
                      setCalculation(null);
                    }}
                    className="h-11 w-full rounded-md border border-neutral-300 bg-white px-3 text-sm text-neutral-950 shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-neutral-950"
                  >
                    {activePriceRules.map((rule) => (
                      <option key={rule.id} value={rule.serviceType}>
                        {formatServiceType(rule.serviceType)} — {rule.name}
                      </option>
                    ))}
                  </select>
                </div>

                {needsWeight && (
                  <div className="space-y-2">
                    <Label htmlFor="weightKg" className="text-neutral-800">
                      Weight in kg
                    </Label>

                    <Input
                      id="weightKg"
                      type="number"
                      min="0"
                      step="0.01"
                      value={weightKg}
                      onChange={(event) => {
                        setWeightKg(event.target.value);
                        setCalculation(null);
                      }}
                      placeholder="7.5"
                      required
                      className="h-11 border-neutral-300 bg-white text-neutral-950"
                    />
                  </div>
                )}

                {needsQuantity && (
                  <div className="space-y-2">
                    <Label htmlFor="quantity" className="text-neutral-800">
                      Quantity
                    </Label>

                    <Input
                      id="quantity"
                      type="number"
                      min="1"
                      step="1"
                      value={quantity}
                      onChange={(event) => {
                        setQuantity(event.target.value);
                        setCalculation(null);
                      }}
                      required
                      className="h-11 border-neutral-300 bg-white text-neutral-950"
                    />
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="discount" className="text-neutral-800">
                    Discount
                  </Label>

                  <Input
                    id="discount"
                    type="number"
                    min="0"
                    step="0.01"
                    value={discount}
                    onChange={(event) => {
                      setDiscount(event.target.value);
                      setCalculation(null);
                    }}
                    className="h-11 border-neutral-300 bg-white text-neutral-950"
                  />
                </div>
              </div>

              <div className="mt-5 grid gap-5 md:grid-cols-2">
                <div className="space-y-2">
                  <Label
                    htmlFor="itemsDescription"
                    className="text-neutral-800"
                  >
                    Items description
                  </Label>

                  <textarea
                    id="itemsDescription"
                    value={itemsDescription}
                    onChange={(event) =>
                      setItemsDescription(event.target.value)
                    }
                    placeholder="Mixed clothing, 2 towels, 1 blanket..."
                    className="min-h-28 w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-950 shadow-sm outline-none placeholder:text-neutral-400 focus-visible:ring-2 focus-visible:ring-neutral-950"
                  />
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="specialInstructions"
                    className="text-neutral-800"
                  >
                    Special instructions
                  </Label>

                  <textarea
                    id="specialInstructions"
                    value={specialInstructions}
                    onChange={(event) =>
                      setSpecialInstructions(event.target.value)
                    }
                    placeholder="Use sensitive detergent. Separate whites..."
                    className="min-h-28 w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-950 shadow-sm outline-none placeholder:text-neutral-400 focus-visible:ring-2 focus-visible:ring-neutral-950"
                  />
                </div>
              </div>

              <div className="mt-6">
                <Button
                  type="button"
                  variant="outline"
                  disabled={
                    calculateMutation.isPending || activePriceRules.length === 0
                  }
                  onClick={handleCalculatePrice}
                >
                  {calculateMutation.isPending
                    ? "Calculating..."
                    : "Calculate price"}
                </Button>
              </div>

              {calculation && (
                <div className="mt-6 rounded-3xl border border-neutral-200 bg-neutral-50 p-5">
                  <p className="text-sm text-neutral-500">
                    Confirmed backend price
                  </p>

                  <div className="mt-3 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                    <div>
                      <p className="text-4xl font-semibold text-neutral-950">
                        {formatMoney(calculation.totalPrice)}
                      </p>

                      <p className="mt-2 text-sm text-neutral-600">
                        {calculation.calculationBasis}
                      </p>
                    </div>

                    <div className="text-sm text-neutral-600">
                      <p>Subtotal: {formatMoney(calculation.subtotal)}</p>
                      <p>Discount: {formatMoney(calculation.discount)}</p>
                      <p>
                        Minimum charge:{" "}
                        {calculation.minimumChargeApplied
                          ? "Applied"
                          : "Not applied"}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </section>

        <section className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-neutral-950">
            3. Payment status
          </h2>

          <p className="mt-2 text-sm text-neutral-600">
            This only records what happened in store. No payment gateway is
            used.
          </p>

          <div className="mt-6 grid gap-5 md:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="paymentTiming" className="text-neutral-800">
                Payment timing
              </Label>

              <select
                id="paymentTiming"
                value={paymentTiming}
                onChange={(event) => {
                  const value = event.target.value as PaymentTiming;

                  setPaymentTiming(value);

                  if (value === "pay_later") {
                    setPaymentMethod(null);
                    setAmountPaid("0");
                  }
                }}
                className="h-11 w-full rounded-md border border-neutral-300 bg-white px-3 text-sm text-neutral-950 shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-neutral-950"
              >
                <option value="pay_later">Pay later</option>
                <option value="pay_now">Pay now</option>
              </select>
            </div>

            {paymentTiming === "pay_now" && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="paymentMethod" className="text-neutral-800">
                    Payment method
                  </Label>

                  <select
                    id="paymentMethod"
                    value={paymentMethod || ""}
                    onChange={(event) =>
                      setPaymentMethod(event.target.value as PaymentMethod)
                    }
                    required
                    className="h-11 w-full rounded-md border border-neutral-300 bg-white px-3 text-sm text-neutral-950 shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-neutral-950"
                  >
                    <option value="">Select method</option>
                    <option value="cash">Cash</option>
                    <option value="card">Card</option>
                    <option value="eft">EFT</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="amountPaid" className="text-neutral-800">
                    Amount paid
                  </Label>

                  <Input
                    id="amountPaid"
                    type="number"
                    min="0"
                    step="0.01"
                    value={amountPaid}
                    onChange={(event) => setAmountPaid(event.target.value)}
                    required
                    className="h-11 border-neutral-300 bg-white text-neutral-950"
                  />
                </div>
              </>
            )}
          </div>

          <div className="mt-8 flex justify-end">
            <Button
              type="submit"
              disabled={
                createOrderMutation.isPending ||
                priceRulesQuery.isLoading ||
                activePriceRules.length === 0
              }
              className="bg-neutral-950 text-white hover:bg-neutral-800"
            >
              {createOrderMutation.isPending
                ? "Creating order..."
                : "Create laundry order"}
            </Button>
          </div>
        </section>
      </form>
    </div>
  );
}
