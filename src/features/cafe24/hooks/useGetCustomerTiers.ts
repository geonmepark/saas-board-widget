import { useQuery } from "@tanstack/react-query";
import { cafe24Api } from "../api";
import { cafe24QK } from "../cafe24.qk";

/**
 * 카페24 회원 등급 목록 조회 Hook
 */
export function useGetCustomerTiers() {
  return useQuery({
    queryKey: cafe24QK.customerTiers(),
    queryFn: () => cafe24Api.getCustomerTiers(),
  });
}

