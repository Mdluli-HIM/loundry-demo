import { api } from "@/lib/api";
import type {
  ApiResponse,
  LaundryOrder,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  PaymentTiming,
  ServiceType,
} from "@/lib/types";

export type CreateOrderPayload = {
  customerId: string;
  serviceType: ServiceType;
  weightKg?: number;
  quantity?: number;
  discount?: number;
  itemsDescription?: string | null;
  specialInstructions?: string | null;
  paymentTiming: PaymentTiming;
  paymentMethod?: PaymentMethod;
  amountPaid?: number;
};

export type GetOrdersParams = {
  page?: number;
  limit?: number;
  status?: OrderStatus;
  paymentStatus?: PaymentStatus;
  serviceType?: ServiceType;
  customerId?: string;
  search?: string;
};

export type UpdateOrderStatusPayload = {
  orderId: string;
  status: OrderStatus;
  note?: string;
  paymentMethod?: PaymentMethod;
};

export async function createLaundryOrder(payload: CreateOrderPayload) {
  const response = await api.post<
    ApiResponse<{
      order: LaundryOrder;
    }>
  >("/orders", payload);

  return response.data;
}

export async function getOrders(params: GetOrdersParams = {}) {
  const response = await api.get<
    ApiResponse<{
      orders: LaundryOrder[];
    }>
  >("/orders", {
    params,
  });

  return response.data;
}

export async function getOrderById(orderId: string) {
  const response = await api.get<
    ApiResponse<{
      order: LaundryOrder;
    }>
  >(`/orders/${orderId}`);

  return response.data;
}

export async function updateOrderStatus({
  orderId,
  status,
  note,
  paymentMethod,
}: UpdateOrderStatusPayload) {
  const response = await api.patch<
    ApiResponse<{
      order: LaundryOrder;
    }>
  >(`/orders/${orderId}/status`, {
    status,
    note,
    paymentMethod,
  });

  return response.data;
} 
