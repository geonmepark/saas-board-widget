import {
  useMutation,
  UseMutationOptions,
  useQueryClient,
} from "@tanstack/react-query";
import { ApiResponse } from "@/shared/api/https";
import { boardApi } from "../api";
import { Board, BoardForm } from "../api/board.model";
import { boardQK } from "../board.qk";

/**
 * 게시판 생성/수정 Hook (통합)
 */
export function useBoardCreateOrUpdate(
  boardUID?: string,
  options?: Omit<
    UseMutationOptions<ApiResponse<Board>, Error, BoardForm>,
    "mutationFn"
  >,
) {
  const queryClient = useQueryClient();
  const { onSuccess, ...restOptions } = options || {};

  return useMutation({
    ...restOptions,
    mutationFn: (boardData: BoardForm) => {
      if (boardUID) {
        return boardApi.update(boardUID, boardData);
      }
      return boardApi.create(boardData);
    },
    onSuccess: (data, variables, context) => {
      // 목록 쿼리 무효화
      queryClient.invalidateQueries({ queryKey: boardQK.board.list });
      // 상세 쿼리 무효화
      if (boardUID) {
        queryClient.invalidateQueries({
          queryKey: boardQK.board.detail(boardUID),
        });
      }
      // 외부에서 전달받은 onSuccess도 실행
      onSuccess?.(data, variables, context);
    },
  });
}
