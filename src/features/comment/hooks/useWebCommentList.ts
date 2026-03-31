import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { ApiResponse } from "@/shared/api/https";
import { commentApi } from "../api";
import { commentQK } from "../comment.qk";

/**
 * 웹 댓글 목록 조회 Hook
 */
export function useWebCommentList(
  boardUID: string,
  postUID: string,
  options?: Omit<UseQueryOptions<ApiResponse<any>>, "queryKey" | "queryFn"> & {
    page?: number;
  }
) {
  const { page, ...restOptions } = options || {};
  const params = page ? { page } : undefined;

  return useQuery({
    queryKey: commentQK.webComment.list(boardUID, postUID, page),
    queryFn: () => commentApi.webList(boardUID, postUID, params),
    enabled: !!boardUID && !!postUID,
    ...restOptions,
  });
}

