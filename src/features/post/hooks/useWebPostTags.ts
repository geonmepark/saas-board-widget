import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { ApiResponse } from "@/shared/api/https";
import { postApi } from "../api";

/**
 * 웹 게시판 해시태그 목록 조회 Hook
 */
export function useWebPostTags(
  boardUID: string,
  params?: { category?: string },
  options?: Omit<
    UseQueryOptions<ApiResponse<string[]>>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery({
    queryKey: ["webPost", "tags", boardUID, params?.category],
    queryFn: () => postApi.webTags(boardUID, params),
    enabled: !!boardUID,
    staleTime: 5 * 60 * 1000, // 5분 캐싱 (태그는 자주 변경되지 않음)
    ...options,
  });
}
