import {
  useMutation,
  UseMutationOptions,
  useQueryClient,
} from "@tanstack/react-query";
import { ApiResponse } from "@/shared/api/https";
import { postApi } from "../api";

/**
 * 웹 게시글 수정 Hook
 */
export function useWebPostUpdate(
  boardUID: string,
  options?: Omit<
    UseMutationOptions<
      ApiResponse<any>,
      Error,
      { postUID: string; postData: any }
    >,
    "mutationFn"
  >,
) {
  const queryClient = useQueryClient();

  return useMutation({
    ...options,
    mutationFn: ({ postUID, postData }: { postUID: string; postData: any }) =>
      postApi.webUpdate(boardUID, postUID, postData),
    onSuccess: (data, variables, context) => {
      // 웹 게시글 목록 쿼리 무효화
      queryClient.invalidateQueries({
        queryKey: ["webPost", "list", boardUID],
      });
      // 상세 쿼리 무효화
      queryClient.invalidateQueries({
        queryKey: ["webPost", "detail", variables.postUID],
      });
      // 사용자 정의 onSuccess 호출
      options?.onSuccess?.(data, variables, context);
    },
  });
}
