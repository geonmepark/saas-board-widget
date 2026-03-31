import { useMutation, UseMutationOptions, useQueryClient } from "@tanstack/react-query";
import { ApiResponse } from "@/shared/api/https";
import { commentApi } from "../api";

/**
 * 관리자 댓글 삭제 Hook
 */
export function useAdminCommentDelete(
  boardUID: string,
  postUID: string,
  options?: Omit<
    UseMutationOptions<
      ApiResponse<unknown>,
      Error,
      { commentUID: string; password?: string }
    >,
    "mutationFn"
  >
) {
  const queryClient = useQueryClient();

  return useMutation({
    ...options,
    mutationFn: ({ commentUID }: { commentUID: string }) =>
      commentApi.adminDelete(boardUID, postUID, commentUID),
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

