import { useMutation, UseMutationOptions, useQueryClient } from "@tanstack/react-query";
import { ApiResponse } from "@/shared/api/https";
import { widgetApi } from "../api";
import { widgetQK } from "../widget.qk";

/**
 * 관리자 위젯 삭제 Hook
 */
export function useWidgetDelete(
  boardUID: string,
  options?: Omit<
    UseMutationOptions<ApiResponse<void>, Error, string>,
    "mutationFn"
  >
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (widgetUID: string) => widgetApi.delete(boardUID, widgetUID),
    onSuccess: () => {
      // 해당 게시판의 위젯 목록 쿼리 무효화
      queryClient.invalidateQueries({
        queryKey: widgetQK.widget.list(boardUID),
      });
    },
    ...options,
  });
}

