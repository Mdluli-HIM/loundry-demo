import { mockApiRequest, type MockApiOptions } from "@/lib/mock-api";

export async function apiRequest<T>(
  endpoint: string,
  options: MockApiOptions = {}
): Promise<T> {
  const response = await mockApiRequest<unknown>(endpoint, options);

  return response as T;
}

/**
 * LaundryFlow portfolio/demo mode.
 *
 * This frontend is deployed without the backend.
 * Every API call is routed to the in-browser mock API.
 */
export const api = {
  get: async <T>(
    endpoint: string,
    options: { params?: Record<string, unknown> } = {}
  ): Promise<{ data: T }> => {
    const data = await apiRequest<T>(endpoint, {
      method: "GET",
      params: options.params,
    });

    return { data };
  },

  post: async <T>(endpoint: string, body?: unknown): Promise<{ data: T }> => {
    const data = await apiRequest<T>(endpoint, {
      method: "POST",
      body,
    });

    return { data };
  },

  patch: async <T>(endpoint: string, body?: unknown): Promise<{ data: T }> => {
    const data = await apiRequest<T>(endpoint, {
      method: "PATCH",
      body,
    });

    return { data };
  },

  delete: async <T>(endpoint: string): Promise<{ data: T }> => {
    const data = await apiRequest<T>(endpoint, {
      method: "DELETE",
    });

    return { data };
  },
};
