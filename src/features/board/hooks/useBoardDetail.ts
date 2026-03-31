import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { ApiResponse } from "@/shared/api/https";
import { boardApi } from "../api";
import { Board } from "../api/board.model";
import { boardQK } from "../board.qk";

/**
 * 게시판 상세 조회 Hook
 */
export function useBoardDetail(
  boardUID?: string,
  options?: Omit<UseQueryOptions<ApiResponse<Board>>, "queryKey" | "queryFn">,
) {
  return useQuery({
    queryKey: boardQK.board.detail(boardUID || ""),
    queryFn: () => boardApi.detail(boardUID!),
    enabled: !!boardUID,
    ...options,
  });
}
