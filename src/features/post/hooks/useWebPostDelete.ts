import {
  useMutation,
  UseMutationOptions,
  useQueryClient,
} from "@tanstack/react-query";
import { ApiResponse } from "@/shared/api/https";
import { postApi } from "../api";

/**
 * 웹 게시글 삭제 Hook
 */
export function useWebPostDelete(
  boardUID: string,
  options?: Omit<
    UseMutationOptions<
      ApiResponse<void>,
      Error,
      { postUID: string; password?: string }
    >,
    "mutationFn"
  >,
) {
  const queryClient = useQueryClient();

  return useMutation({
    ...options,
    mutationFn: ({
      postUID,
      password,
    }: {
      postUID: string;
      password?: string;
    }) => postApi.webDelete(boardUID, postUID, password),
    onSuccess: (data, variables, context) => {
      // 웹 게시글 목록 쿼리 무효화
      queryClient.invalidateQueries({
        queryKey: ["webPost", "list", boardUID],
      });
      // 사용자 정의 onSuccess 호출
      options?.onSuccess?.(data, variables, context);
    },
  });
}
