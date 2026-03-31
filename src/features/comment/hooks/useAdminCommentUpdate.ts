import { useMutation, UseMutationOptions, useQueryClient } from "@tanstack/react-query";
import { ApiResponse } from "@/shared/api/https";
import { commentApi } from "../api";
import { CommentForm } from "../api/comment.model";
import { commentQK } from "../comment.qk";

/**
 * 관리자 댓글 수정 Hook
 */
export function useAdminCommentUpdate(
  boardUID: string,
  postUID: string,
  options?: Omit<
    UseMutationOptions<
      ApiResponse<unknown>,
      Error,
      { commentUID: string; commentData: CommentForm }
    >,
    "mutationFn"
  >
) {
  const queryClient = useQueryClient();

  return useMutation({
    ...options,
    mutationFn: ({
      commentUID,
      commentData,
    }: {
      commentUID: string;
      commentData: CommentForm;
    }) => commentApi.adminUpdate(boardUID, postUID, commentUID, commentData),
    onSuccess: (data, variables, context) => {
      // 댓글 목록 쿼리 무효화 (모든 페이지)
      queryClient.invalidateQueries({
        queryKey: ["adminComment", "list", boardUID, postUID],
        exact: false,
      });
      queryClient.invalidateQueries({
        queryKey: commentQK.adminComment.detail(variables.commentUID),
      });
      options?.onSuccess?.(data, variables, context);
    },
  });
}

