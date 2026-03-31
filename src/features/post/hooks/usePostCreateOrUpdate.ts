import {
  useMutation,
  UseMutationOptions,
  useQueryClient,
} from "@tanstack/react-query";
import { ApiResponse } from "@/shared/api/https";
import { postApi } from "../api";
import { Post, PostForm } from "../api/post.model";
import { postQK } from "../post.qk";

/**
 * 관리자 게시글 생성/수정 Hook (통합)
 */
export function usePostCreateOrUpdate(
  boardUID: string,
  postUID?: string,
  options?: Omit<
    UseMutationOptions<ApiResponse<Post>, Error, PostForm>,
    "mutationFn"
  >,
) {
  const queryClient = useQueryClient();

  return useMutation({
    ...options,
    mutationFn: (postData: PostForm) => {
      if (postUID) {
        return postApi.update(boardUID, postUID, postData);
      }
      return postApi.create(boardUID, postData);
    },
    onSuccess: (data, variables, context) => {
      // 해당 게시판의 게시글 목록 쿼리 무효화
      queryClient.invalidateQueries({
        queryKey: postQK.post.list(boardUID),
      });
      // 상세 쿼리 무효화
      if (postUID) {
        queryClient.invalidateQueries({
          queryKey: postQK.post.detail(postUID),
        });
      }
      // 사용자 정의 onSuccess 호출
      options?.onSuccess?.(data, variables, context);
    },
  });
}
