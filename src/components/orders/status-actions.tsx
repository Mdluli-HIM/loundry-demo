"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import type { LaundryOrder, OrderStatus, PaymentMethod } from "@/lib/types";
import { updateOrderStatus } from "@/lib/order-api";

import { Button } from "@/components/ui/button";

type StatusActionsProps = {
  order: LaundryOrder;
};

const allowedTransitions: Record<OrderStatus, OrderStatus[]> = {
  checked_in: ["washing", "cancelled"],
  washing: ["drying", "folding", "ready_for_collection", "cancelled"],
  drying: ["folding", "ready_for_collection", "cancelled"],
  folding: ["ready_for_collection", "cancelled"],
  ready_for_collection: ["collected", "cancelled"],
  collected: [],
  cancelled: [],
};

const actionLabels: Record<OrderStatus, string> = {
  checked_in: "Checked in",
  washing: "Start washing",
  drying: "Mark drying",
  folding: "Mark folding",
  ready_for_collection: "Mark ready",
  collected: "Collect & mark paid",
  cancelled: "Cancel",
};

const actionNotes: Record<OrderStatus, string> = {
  checked_in: "Laundry checked in.",
  washing: "Laundry has been placed into the washing stage.",
  drying: "Laundry has been moved to drying.",
  folding: "Laundry is being folded and packed.",
  ready_for_collection: "Laundry is ready for customer collection.",
  collected: "Customer collected the laundry and payment was confirmed.",
  cancelled: "Order was cancelled.",
};

const paymentMethodOptions: { label: string; value: PaymentMethod }[] = [
  {
    label: "Cash",
    value: "cash",
  },
  {
    label: "Card",
    value: "card",
  },
  {
    label: "EFT",
    value: "eft",
  },
  {
    label: "Other",
    value: "other",
  },
];

export function StatusActions({ order }: StatusActionsProps) {
  const queryClient = useQueryClient();

  const [isCollectionModalOpen, setIsCollectionModalOpen] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] =
    useState<PaymentMethod>("cash");

  const nextStatuses = allowedTransitions[order.status];

  const statusMutation = useMutation({
    mutationFn: updateOrderStatus,
    onSuccess: async (response) => {
      await queryClient.invalidateQueries({
        queryKey: ["orders"],
      });

      await queryClient.invalidateQueries({
        queryKey: ["order", order.id],
      });

      setIsCollectionModalOpen(false);
      toast.success(response.message || "Order status updated");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  function handleRegularStatusUpdate(nextStatus: OrderStatus) {
    statusMutation.mutate({
      orderId: order.id,
      status: nextStatus,
      note: actionNotes[nextStatus],
    });
  }

  function handleCollectionClick() {
    setSelectedPaymentMethod(order.paymentMethod || "cash");
    setIsCollectionModalOpen(true);
  }

  function handleConfirmCollection() {
    if (!selectedPaymentMethod) {
      toast.error("Please select a payment method.");
      return;
    }

    statusMutation.mutate({
      orderId: order.id,
      status: "collected",
      note: actionNotes.collected,
      paymentMethod: selectedPaymentMethod,
    });
  }

  if (nextStatuses.length === 0) {
    return <span className="text-xs text-neutral-400">No actions</span>;
  }

  return (
    <>
      <div className="flex flex-wrap justify-end gap-2">
        {nextStatuses.map((nextStatus) => {
          const isCancel = nextStatus === "cancelled";
          const isCollect = nextStatus === "collected";

          return (
            <Button
              key={nextStatus}
              type="button"
              size="sm"
              variant="outline"
              disabled={statusMutation.isPending}
              className={[
                "h-8 rounded-full px-3 text-xs shadow-none",
                isCancel
                  ? "border-neutral-200 bg-white text-neutral-500 hover:bg-neutral-50 hover:text-neutral-700"
                  : "border-neutral-900 bg-neutral-900 text-white hover:bg-neutral-800 hover:text-white",
              ].join(" ")}
              onClick={() => {
                if (isCollect) {
                  handleCollectionClick();
                  return;
                }

                handleRegularStatusUpdate(nextStatus);
              }}
            >
              {statusMutation.isPending
                ? "Updating..."
                : actionLabels[nextStatus]}
            </Button>
          );
        })}
      </div>

      {isCollectionModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border border-neutral-200 bg-white p-6 shadow-2xl">
            <div>
              <p className="text-sm font-medium uppercase tracking-[0.2em] text-neutral-500">
                Confirm collection
              </p>

              <h2 className="mt-3 text-2xl font-semibold tracking-tight text-neutral-950">
                Mark order as collected?
              </h2>

              <p className="mt-3 text-sm leading-6 text-neutral-600">
                This will mark the laundry as collected and automatically mark
                the order as paid. Select how the customer paid in store.
              </p>
            </div>

            <div className="mt-6 rounded-2xl bg-neutral-50 p-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm text-neutral-500">Order</p>
                  <p className="mt-1 font-medium text-neutral-950">
                    {order.orderNumber}
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-sm text-neutral-500">Balance due</p>
                  <p className="mt-1 font-medium text-neutral-950">
                    R {Number(order.balanceDue || 0).toFixed(2)}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 space-y-2">
              <label
                htmlFor="collectionPaymentMethod"
                className="text-sm font-medium text-neutral-800"
              >
                Payment method
              </label>

              <select
                id="collectionPaymentMethod"
                value={selectedPaymentMethod || "cash"}
                onChange={(event) =>
                  setSelectedPaymentMethod(event.target.value as PaymentMethod)
                }
                className="h-11 w-full rounded-2xl border border-neutral-200 bg-neutral-50 px-3 text-sm text-neutral-950 outline-none focus-visible:ring-2 focus-visible:ring-neutral-950"
              >
                {paymentMethodOptions.map((method) => (
                  <option
                    key={method.value || "none"}
                    value={method.value || ""}
                  >
                    {method.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-8 flex justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                className="rounded-full"
                disabled={statusMutation.isPending}
                onClick={() => setIsCollectionModalOpen(false)}
              >
                Keep order open
              </Button>

              <Button
                type="button"
                className="rounded-full bg-neutral-950 px-5 text-white hover:bg-neutral-800"
                disabled={statusMutation.isPending}
                onClick={handleConfirmCollection}
              >
                {statusMutation.isPending
                  ? "Confirming..."
                  : "Confirm collection"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
