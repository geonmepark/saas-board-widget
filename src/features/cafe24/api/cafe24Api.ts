import { protectedClient, publicClient } from "@/shared/api/client";
import { CAFE24_ENDPOINTS } from "../cafe24.endpoints";
import type {
  CustomerTiersResponse,
  KtsProductsResponse,
  ProductsResponse,
  ProductsSearchParams,
} from "./cafe24.model";

/**
 * Cafe24 API
 */
export const cafe24Api = {
  /**
   * 회원 등급 목록 조회
   */
  getCustomerTiers: async (): Promise<CustomerTiersResponse> => {
    const { data } = await protectedClient.get<CustomerTiersResponse>(
      CAFE24_ENDPOINTS.CUSTOMER_TIERS,
    );
    return data;
  },

  /**
   * 상품 목록 조회
   * 환경에 따라 자동으로 클라이언트 선택:
   * - Web (외부 임베드): publicClient + X-CAFE24-MALL-ID 헤더
   * - CMS (관리자): protectedClient + Authorization 헤더 (토큰)
   */
  getProducts: async (
    params?: ProductsSearchParams,
  ): Promise<ProductsResponse | KtsProductsResponse> => {
    // X-CAFE24-MALL-ID가 sessionStorage에 있으면 Web 환경 (publicClient)
    // 없으면 CMS 환경 (protectedClient)
    const mallId = sessionStorage.getItem("X-CAFE24-MALL-ID");
    const client = mallId ? publicClient : protectedClient;

    const { data } = await client.get<ProductsResponse | KtsProductsResponse>(
      CAFE24_ENDPOINTS.PRODUCTS,
      { params },
    );
    return data;
  },
};
