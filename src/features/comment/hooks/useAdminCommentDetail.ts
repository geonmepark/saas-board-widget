import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { ApiResponse } from "@/shared/api/https";
import { commentApi } from "../api";
import { commentQK } from "../comment.qk";

/**
 * 관리자 댓글 단건 조회 Hook
 */
export function useAdminCommentDetail(
  boardUID: string,
  postUID: string,
  commentUID: string,
  options?: Omit<UseQueryOptions<ApiResponse<any>>, "queryKey" | "queryFn">
) {
  return useQuery({
    queryKey: commentQK.adminComment.detail(commentUID),
    queryFn: () => commentApi.adminDetail(boardUID, postUID, commentUID),
    enabled: !!boardUID && !!postUID && !!commentUID,
    ...options,
  });
}

