import {
  useMutation,
  UseMutationOptions,
  useQueryClient,
} from "@tanstack/react-query";
import { ApiResponse } from "@/shared/api/https";
import { boardApi } from "../api";
import { boardQK } from "../board.qk";

/**
 * 게시판 삭제 Hook
 */
export function useBoardDelete(
  options?: Omit<
    UseMutationOptions<ApiResponse<void>, Error, string>,
    "mutationFn"
  >,
) {
  const queryClient = useQueryClient();
  const { onSuccess, ...restOptions } = options || {};

  return useMutation({
    ...restOptions,
    mutationFn: (boardUID: string) => boardApi.delete(boardUID),
    onSuccess: (data, variables, context) => {
      // 목록 쿼리 무효화
      queryClient.invalidateQueries({ queryKey: boardQK.board.list });
      // 외부에서 전달받은 onSuccess도 실행
      onSuccess?.(data, variables, context);
    },
  });
}
