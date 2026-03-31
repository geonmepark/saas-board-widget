import { useMutation, UseMutationOptions, useQueryClient } from "@tanstack/react-query";
import { ApiResponse } from "@/shared/api/https";
import { widgetApi } from "../api";
import { Widget, WidgetForm } from "../api/widget.model";
import { widgetQK } from "../widget.qk";

/**
 * 관리자 위젯 생성/수정 Hook (통합)
 */
export function useWidgetCreateOrUpdate(
  boardUID: string,
  widgetUID?: string,
  options?: Omit<
    UseMutationOptions<ApiResponse<Widget>, Error, WidgetForm>,
    "mutationFn"
  >
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (widgetData: WidgetForm) => {
      if (widgetUID) {
        return widgetApi.update(boardUID, widgetUID, widgetData);
      }
      return widgetApi.create(boardUID, widgetData);
    },
    ...options,
    onSuccess: (data, variables, context) => {
      // 해당 게시판의 위젯 목록 쿼리 무효화
      queryClient.invalidateQueries({
        queryKey: widgetQK.widget.list(boardUID),
      });
      // 상세 쿼리 무효화
      if (widgetUID) {
        queryClient.invalidateQueries({
          queryKey: widgetQK.widget.detail(widgetUID),
        });
      }
      // 외부에서 전달한 onSuccess도 실행
      options?.onSuccess?.(data, variables, context);
    },
    onError: (error, variables, context) => {
      // 외부에서 전달한 onError 실행
      options?.onError?.(error, variables, context);
    },
  });
}

