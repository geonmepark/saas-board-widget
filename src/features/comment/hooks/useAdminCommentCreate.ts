import { useMutation, UseMutationOptions, useQueryClient } from "@tanstack/react-query";
import { ApiResponse } from "@/shared/api/https";
import { commentApi } from "../api";
import { CommentForm } from "../api/comment.model";

/**
 * 관리자 댓글 작성 Hook
 */
export function useAdminCommentCreate(
  boardUID: string,
  postUID: string,
  options?: Omit<
    UseMutationOptions<ApiResponse<unknown>, Error, CommentForm>,
    "mutationFn"
  >
) {
  const queryClient = useQueryClient();

  return useMutation({
    ...options,
    mutationFn: (commentData: CommentForm) =>
      commentApi.adminCreate(boardUID, postUID, commentData),
    onSuccess: (data, variables, context) => {
      // 댓글 목록 쿼리 무효화 (모든 페이지)
      queryClient.invalidateQueries({
        queryKey: ["adminComment", "list", boardUID, postUID],
        exact: false,
      });
      options?.onSuccess?.(data, variables, context);
    },
  });
}

