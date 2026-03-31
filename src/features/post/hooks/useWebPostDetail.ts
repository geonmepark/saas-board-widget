import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { ApiResponse } from "@/shared/api/https";
import { postApi } from "../api";

/**
 * 웹 게시글 상세 조회 Hook
 */
export function useWebPostDetail(
  boardUID: string,
  postUID?: string,
  options?: Omit<UseQueryOptions<ApiResponse<any>>, "queryKey" | "queryFn">,
) {
  return useQuery({
    queryKey: ["webPost", "detail", postUID || ""],
    queryFn: () => postApi.webDetail(boardUID, postUID!),
    enabled: !!postUID && !!boardUID,
    ...options,
  });
}
