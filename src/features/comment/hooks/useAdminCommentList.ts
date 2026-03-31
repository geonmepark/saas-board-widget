import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { ApiResponse } from "@/shared/api/https";
import { commentApi } from "../api";
import { commentQK } from "../comment.qk";

/**
 * 관리자 댓글 목록 조회 Hook
 */
export function useAdminCommentList(
  boardUID: string,
  postUID: string,
  options?: Omit<UseQueryOptions<ApiResponse<any>>, "queryKey" | "queryFn"> & {
    page?: number;
  }
) {
  const { page, ...restOptions } = options || {};
  const params = page ? { page } : undefined;

  return useQuery({
    queryKey: commentQK.adminComment.list(boardUID, postUID, page),
    queryFn: () => commentApi.adminList(boardUID, postUID, params),
    enabled: !!boardUID && !!postUID,
    ...restOptions,
  });
}

