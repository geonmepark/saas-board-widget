import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { cafe24Api } from "../api";
import { ProductsSearchParams } from "../api/cafe24.model";
import { cafe24QK } from "../cafe24.qk";

/**
 * 카페24 상품 목록 조회 Hook
 */
export function useGetProducts(params?: ProductsSearchParams) {
  return useQuery({
    queryKey: cafe24QK.products(params),
    queryFn: () => cafe24Api.getProducts(params),
    placeholderData: keepPreviousData,
  });
}
