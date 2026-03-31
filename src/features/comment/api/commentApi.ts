import { protectedClient, publicClient } from "@/shared/api/client";
import type { ApiResponse } from "@/shared/api/https";
import { COMMENT_ENDPOINTS } from "../comment.endpoints";
import type { CommentForm } from "./comment.model";

/**
 * Comment API
 */
export const commentApi = {
  // ============================================
  // Web 댓글 API (외부 임베드용)
  // ============================================

  /**
   * 웹 댓글 목록 조회
   */
  webList: async (
    boardUID: string,
    postUID: string,
    params?: Record<string, any>
  ): Promise<ApiResponse<unknown>> => {
    const { data } = await publicClient.get<ApiResponse<unknown>>(
      COMMENT_ENDPOINTS.WEB.LIST(boardUID, postUID),
      { params }
    );
    return data;
  },

  /**
   * 웹 댓글 단건 조회
   */
  webDetail: async (
    boardUID: string,
    postUID: string,
    commentUID: string
  ): Promise<ApiResponse<unknown>> => {
    const { data } = await publicClient.get<ApiResponse<unknown>>(
      COMMENT_ENDPOINTS.WEB.DETAIL(boardUID, postUID, commentUID)
    );
    return data;
  },

  /**
   * 웹 댓글 작성
   */
  webCreate: async (
    boardUID: string,
    postUID: string,
    commentData: CommentForm
  ): Promise<ApiResponse<unknown>> => {
    const { data } = await publicClient.post<ApiResponse<unknown>>(
      COMMENT_ENDPOINTS.WEB.CREATE(boardUID, postUID),
      commentData
    );
    return data;
  },

  /**
   * 웹 댓글 수정
   */
  webUpdate: async (
    boardUID: string,
    postUID: string,
    commentUID: string,
    commentData: CommentForm
  ): Promise<ApiResponse<unknown>> => {
    const { data } = await publicClient.put<ApiResponse<unknown>>(
      COMMENT_ENDPOINTS.WEB.UPDATE(boardUID, postUID, commentUID),
      commentData
    );
    return data;
  },

  /**
   * 웹 댓글 삭제
   */
  webDelete: async (
    boardUID: string,
    postUID: string,
    commentUID: string,
    password?: string
  ): Promise<ApiResponse<unknown>> => {
    const { data } = await publicClient.delete<ApiResponse<unknown>>(
      COMMENT_ENDPOINTS.WEB.DELETE(boardUID, postUID, commentUID),
      {
        data: password ? { password } : undefined,
      }
    );
    return data;
  },

  // ============================================
  // Admin 댓글 API (관리자용)
  // ============================================

  /**
   * 관리자 댓글 목록 조회
   */
  adminList: async (
    boardUID: string,
    postUID: string,
    params?: Record<string, any>
  ): Promise<ApiResponse<unknown>> => {
    const { data } = await protectedClient.get<ApiResponse<unknown>>(
      COMMENT_ENDPOINTS.ADMIN.LIST(boardUID, postUID),
      { params }
    );
    return data;
  },

  /**
   * 관리자 댓글 단건 조회
   */
  adminDetail: async (
    boardUID: string,
    postUID: string,
    commentUID: string
  ): Promise<ApiResponse<unknown>> => {
    const { data } = await protectedClient.get<ApiResponse<unknown>>(
      COMMENT_ENDPOINTS.ADMIN.DETAIL(boardUID, postUID, commentUID)
    );
    return data;
  },

  /**
   * 관리자 댓글 작성
   */
  adminCreate: async (
    boardUID: string,
    postUID: string,
    commentData: CommentForm
  ): Promise<ApiResponse<unknown>> => {
    const { data } = await protectedClient.post<ApiResponse<unknown>>(
      COMMENT_ENDPOINTS.ADMIN.CREATE(boardUID, postUID),
      commentData
    );
    return data;
  },

  /**
   * 관리자 댓글 수정
   */
  adminUpdate: async (
    boardUID: string,
    postUID: string,
    commentUID: string,
    commentData: CommentForm
  ): Promise<ApiResponse<unknown>> => {
    const { data } = await protectedClient.put<ApiResponse<unknown>>(
      COMMENT_ENDPOINTS.ADMIN.UPDATE(boardUID, postUID, commentUID),
      commentData
    );
    return data;
  },

  /**
   * 관리자 댓글 삭제
   */
  adminDelete: async (
    boardUID: string,
    postUID: string,
    commentUID: string
  ): Promise<ApiResponse<unknown>> => {
    const { data } = await protectedClient.delete<ApiResponse<unknown>>(
      COMMENT_ENDPOINTS.ADMIN.DELETE(boardUID, postUID, commentUID)
    );
    return data;
  },
};

