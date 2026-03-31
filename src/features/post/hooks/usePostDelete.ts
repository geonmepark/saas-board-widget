import {
  useMutation,
  UseMutationOptions,
  useQueryClient,
} from "@tanstack/react-query";
import { ApiResponse } from "@/shared/api/https";
import { postApi } from "../api";
import { postQK } from "../post.qk";

/**
 * 관리자 게시글 삭제 Hook
 */
export function usePostDelete(
  boardUID: string,
  options?: Omit<
    UseMutationOptions<ApiResponse<void>, Error, string>,
    "mutationFn"
  >,
) {
  const queryClient = useQueryClient();

  return useMutation({
    ...options,
    mutationFn: (postUID: string) => postApi.delete(boardUID, postUID),
    onSuccess: (data, variables, context) => {
      // 해당 게시판의 게시글 목록 쿼리 무효화
      queryClient.invalidateQueries({
        queryKey: postQK.post.list(boardUID),
      });
      // 사용자 정의 onSuccess 호출
      options?.onSuccess?.(data, variables, context);
    },
  });
}
