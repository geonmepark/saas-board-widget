import { useMutation, UseMutationOptions, useQueryClient } from "@tanstack/react-query";
import { ApiResponse } from "@/shared/api/https";
import { commentApi } from "../api";
import { CommentForm } from "../api/comment.model";

/**
 * 웹 댓글 작성 Hook
 */
export function useWebCommentCreate(
  boardUID: string,
  postUID: string,
  options?: Omit<
    UseMutationOptions<ApiResponse<any>, Error, CommentForm>,
    "mutationFn"
  >
) {
  const queryClient = useQueryClient();

  return useMutation({
    ...options,
    mutationFn: (commentData: CommentForm) =>
      commentApi.webCreate(boardUID, postUID, commentData),
    onSuccess: (data, variables, context) => {
      // 댓글 목록 쿼리 무효화 (모든 페이지)
      queryClient.invalidateQueries({
        queryKey: ["webComment", "list", boardUID, postUID],
        exact: false,
      });
      options?.onSuccess?.(data, variables, context);
    },
  });
}

