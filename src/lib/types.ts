export type ApiResponse<T> = {
  status: "success" | "fail" | "error";
  message: string;
  data?: T;
  meta?: {
    page?: number;
    limit?: number;
    totalPages?: number;
    totalResults?: number;
    results?: number;
  };
};

export type UserRole = "admin" | "manager" | "staff";

export type User = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
};

export type Customer = {
  id: string;
  fullName: string;
  phone: string;
  email: string | null;
  address: string | null;
  notes: string | null;
  totalOrders: number;
  totalSpent: number;
  totalWeightKg: number;
  lastVisitAt: string | null;
  isArchived: boolean;
  createdAt: string;
  updatedAt: string;
};

export type ServiceType =
  | "wash_only"
  | "wash_and_fold"
  | "ironing"
  | "blanket"
  | "dry_cleaning"
  | "other";

export type PricingMode = "per_kg" | "fixed" | "per_item";

export type PriceRule = {
  id: string;
  name: string;
  serviceType: ServiceType;
  pricingMode: PricingMode;
  pricePerKg: number | null;
  fixedPrice: number | null;
  pricePerItem: number | null;
  minimumCharge: number;
  description: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type OrderStatus =
  | "checked_in"
  | "washing"
  | "drying"
  | "folding"
  | "ready_for_collection"
  | "collected"
  | "cancelled";

export type PaymentTiming = "pay_now" | "pay_later";
export type PaymentMethod = "cash" | "card" | "eft" | "other" | null;
export type PaymentStatus = "unpaid" | "partial" | "paid" | "refunded";

export type StatusHistoryItem = {
  status: OrderStatus;
  changedBy: string | null;
  changedAt: string;
  note: string | null;
};

export type PriceSnapshot = {
  priceRuleId: string;
  serviceName: string;
  pricingMode: PricingMode;
  calculationBasis: string;
  minimumCharge: number;
  minimumChargeApplied: boolean;
};

export type LaundryOrder = {
  id: string;
  orderNumber: string;
  customer:
    | string
    | {
        id: string;
        fullName: string;
        phone: string;
        email: string | null;
      };
  serviceType: ServiceType;
  weightKg: number | null;
  quantity: number;
  itemsDescription: string | null;
  specialInstructions: string | null;
  status: OrderStatus;
  statusHistory?: StatusHistoryItem[];
  priceSnapshot?: PriceSnapshot;
  subtotal: number;
  discount: number;
  totalPrice: number;
  paymentTiming: PaymentTiming;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  amountPaid: number;
  balanceDue: number;
  checkedInAt: string;
  washingStartedAt: string | null;
  dryingStartedAt: string | null;
  foldingStartedAt: string | null;
  readyAt: string | null;
  collectedAt: string | null;
  cancelledAt: string | null;
  createdAt: string;
  updatedAt: string;
};
