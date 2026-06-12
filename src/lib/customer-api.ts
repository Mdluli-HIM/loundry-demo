import { api } from "@/lib/api";
import type { ApiResponse, Customer } from "@/lib/types";

export type GetCustomersParams = {
  page?: number;
  limit?: number;
  search?: string;
};

export type CreateCustomerPayload = {
  fullName: string;
  phone: string;
  email?: string;
  address?: string;
  notes?: string;
};

export type UpdateCustomerPayload = {
  fullName?: string;
  phone?: string;
  email?: string | null;
  address?: string | null;
  notes?: string | null;
};

export async function getCustomers(params: GetCustomersParams = {}) {
  const response = await api.get<
    ApiResponse<{
      customers: Customer[];
    }>
  >("/customers", {
    params,
  });

  return response.data;
}

export async function getCustomerById(customerId: string) {
  const response = await api.get<
    ApiResponse<{
      customer: Customer;
    }>
  >(`/customers/${customerId}`);

  return response.data;
}

export async function createCustomer(payload: CreateCustomerPayload) {
  const response = await api.post<
    ApiResponse<{
      customer: Customer;
    }>
  >("/customers", payload);

  return response.data;
}

export async function updateCustomer({
  customerId,
  payload,
}: {
  customerId: string;
  payload: UpdateCustomerPayload;
}) {
  const response = await api.patch<
    ApiResponse<{
      customer: Customer;
    }>
  >(`/customers/${customerId}`, payload);

  return response.data;
}

export async function searchCustomerByPhone(phone: string) {
  const response = await api.get<
    ApiResponse<{
      customer: Customer;
    }>
  >("/customers/search", {
    params: {
      phone,
    },
  });

  return response.data;
}
