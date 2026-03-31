import type { ProductsSearchParams } from "./api/cafe24.model";

/**
 * Cafe24 Query Key Factory
 */
export const cafe24QK = {
  all: () => ["cafe24"] as const,
  customerTiers: () => ["cafe24", "customerTiers"] as const,
  products: (params?: ProductsSearchParams) =>
    ["cafe24", "products", params] as const,
};
