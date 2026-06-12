import { mockApiRequest, type MockApiOptions, type MockApiResponse } from "@/lib/mock-api";

export async function apiRequest<T>(
  endpoint: string,
  options: MockApiOptions = {}
): Promise<MockApiResponse<T>> {
  return mockApiRequest<T>(endpoint, options);
}

/**
 * Axios-like wrapper so the existing API helper files keep working.
 * All requests are routed to the in-browser mock API.
 */
export const api = {
  get: async <T>(endpoint: string, options: { params?: Record<string, unknown> } = {}) => {
    const data = await apiRequest<T>(endpoint, {
      method: "GET",
      params: options.params,
    });

    return { data };
  },

  post: async <T>(endpoint: string, body?: unknown) => {
    const data = await apiRequest<T>(endpoint, {
      method: "POST",
      body,
    });

    return { data };
  },

  patch: async <T>(endpoint: string, body?: unknown) => {
    const data = await apiRequest<T>(endpoint, {
      method: "PATCH",
      body,
    });

    return { data };
  },

  delete: async <T>(endpoint: string) => {
    const data = await apiRequest<T>(endpoint, {
      method: "DELETE",
    });

    return { data };
  },
};
