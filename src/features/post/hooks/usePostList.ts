import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { ApiResponse } from "@/shared/api/https";
import { postApi } from "../api";
import { PostListResponse } from "../api/post.model";
import { postQK } from "../post.qk";

/**
 * 관리자 게시글 목록 조회 Hook
 */
export function usePostList(
  boardUID: string,
  params?: Record<string, any>,
  options?: Omit<
    UseQueryOptions<ApiResponse<PostListResponse>>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery({
    queryKey: [...postQK.post.list(boardUID), params],
    queryFn: () => postApi.list(boardUID, params),
    enabled: !!boardUID,
    ...options,
  });
}
