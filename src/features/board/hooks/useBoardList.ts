import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { ApiResponse } from "@/shared/api/https";
import { boardApi } from "../api";
import { BoardPaginationResponse } from "../api/board.model";
import { boardQK } from "../board.qk";

/**
 * 게시판 목록 조회 Hook
 */
export function useBoardList(
  params?: Record<string, any>,
  options?: Omit<
    UseQueryOptions<ApiResponse<BoardPaginationResponse>>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery({
    queryKey: [...boardQK.board.list, params],
    queryFn: () => boardApi.list(params),
    ...options,
  });
}
