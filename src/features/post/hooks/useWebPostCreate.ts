import {
  useMutation,
  UseMutationOptions,
  useQueryClient,
} from "@tanstack/react-query";
import { ApiResponse } from "@/shared/api/https";
import { postApi } from "../api";

/**
 * 웹 게시글 생성 Hook
 */
export function useWebPostCreate(
  boardUID: string,
  options?: Omit<
    UseMutationOptions<ApiResponse<any>, Error, any>,
    "mutationFn"
  >,
) {
  const queryClient = useQueryClient();

  return useMutation({
    ...options,
    mutationFn: (postData: any) => postApi.webCreate(boardUID, postData),
    onSuccess: (data, variables, context) => {
      // 웹 게시글 목록 쿼리 무효화 (params 포함 모든 쿼리)
      queryClient.invalidateQueries({
        predicate: query =>
          query.queryKey[0] === "webPost" &&
          query.queryKey[1] === "list" &&
          query.queryKey[2] === boardUID,
      });
      // 사용자 정의 onSuccess 호출
      options?.onSuccess?.(data, variables, context);
    },
  });
}
