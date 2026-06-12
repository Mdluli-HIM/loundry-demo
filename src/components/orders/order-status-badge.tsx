import type { OrderStatus } from "@/lib/types";

type OrderStatusBadgeProps = {
  status: OrderStatus;
};

const statusStyles: Record<OrderStatus, string> = {
  checked_in: "bg-slate-100 text-slate-700 ring-slate-200",
  washing: "bg-zinc-100 text-zinc-700 ring-zinc-200",
  drying: "bg-stone-100 text-stone-700 ring-stone-200",
  folding: "bg-neutral-100 text-neutral-700 ring-neutral-200",
  ready_for_collection: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  collected: "bg-neutral-100 text-neutral-500 ring-neutral-200",
  cancelled: "bg-red-50 text-red-600 ring-red-100",
};

function formatStatus(status: string) {
  return status
    .split("_")
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(" ");
}

export function OrderStatusBadge({ status }: OrderStatusBadgeProps) {
  return (
    <span
      className={[
        "inline-flex rounded-full px-3 py-1 text-xs font-medium ring-1",
        statusStyles[status],
      ].join(" ")}
    >
      {formatStatus(status)}
    </span>
  );
}
