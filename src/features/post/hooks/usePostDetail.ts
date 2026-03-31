import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { ApiResponse } from "@/shared/api/https";
import { postApi } from "../api";
import { Post } from "../api/post.model";
import { postQK } from "../post.qk";

/**
 * 관리자 게시글 상세 조회 Hook
 */
export function usePostDetail(
  boardUID: string,
  postUID?: string,
  options?: Omit<UseQueryOptions<ApiResponse<Post>>, "queryKey" | "queryFn">,
) {
  return useQuery({
    queryKey: postQK.post.detail(postUID || ""),
    queryFn: () => postApi.detail(boardUID, postUID!),
    enabled: !!postUID && !!boardUID,
    ...options,
  });
}
