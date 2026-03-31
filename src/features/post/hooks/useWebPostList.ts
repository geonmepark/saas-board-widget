import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { ApiResponse } from "@/shared/api/https";
import { postApi } from "../api";

/**
 * 웹 게시글 목록 조회 Hook
 */
export function useWebPostList(
  boardUID: string,
  params?: Record<string, any>,
  options?: Omit<UseQueryOptions<ApiResponse<any>>, "queryKey" | "queryFn">,
) {
  return useQuery({
    queryKey: ["webPost", "list", boardUID, params],
    queryFn: () => postApi.webList(boardUID, params),
    enabled: !!boardUID,
    ...options,
  });
}
