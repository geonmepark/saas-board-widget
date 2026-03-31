import { protectedClient, publicClient } from "@/shared/api/client";
import { ApiResponse } from "@/shared/api/https";
import { POST_ENDPOINTS } from "../post.endpoints";
import {
  Post,
  PostForm,
  PostListResponse,
  PostSchema,
  PostListResponseSchema,
} from "./post.model";

/**
 * 이벤트 리뷰 참여 제출 요청 타입
 */
export interface EventReviewSubmitRequest {
  postUID: number;
  name: string;
  phoneNumber?: string;
  couponOrWarrantyCode?: string;
  url?: string;
}

/**
 * Post API
 */
export const postApi = {
  // ============================================
  // Admin 게시글 API (관리자용)
  // ============================================

  /**
   * 관리자 게시글 목록 조회
   */
  list: async (
    boardUID: string,
    params?: Record<string, any>,
  ): Promise<ApiResponse<PostListResponse>> => {
    const { data } = await protectedClient.get<ApiResponse<PostListResponse>>(
      POST_ENDPOINTS.ADMIN.LIST(boardUID),
      { params },
    );

    const parseResult = PostListResponseSchema.safeParse(data.data);
    if (!parseResult.success) {
      console.warn(
        "⚠️  Post List 스키마 파싱 실패 - 원본 데이터 사용:",
        parseResult.error,
      );
      return { ...data, data: data.data as PostListResponse };
    }
    return { ...data, data: parseResult.data };
  },

  /**
   * 관리자 게시글 상세 조회
   */
  detail: async (
    boardUID: string,
    postUID: string,
  ): Promise<ApiResponse<Post>> => {
    const { data } = await protectedClient.get<ApiResponse<Post>>(
      POST_ENDPOINTS.ADMIN.DETAIL(boardUID, postUID),
    );

    const parseResult = PostSchema.safeParse(data.data);
    if (!parseResult.success) {
      console.warn(
        "⚠️  Post Detail 스키마 파싱 실패 - 원본 데이터 사용:",
        parseResult.error,
      );
      return { ...data, data: data.data as Post };
    }
    return { ...data, data: parseResult.data };
  },

  /**
   * 관리자 게시글 생성
   */
  create: async (
    boardUID: string,
    postData: PostForm,
  ): Promise<ApiResponse<Post>> => {
    const { data } = await protectedClient.post<ApiResponse<Post>>(
      POST_ENDPOINTS.ADMIN.CREATE(boardUID),
      postData,
    );

    const parseResult = PostSchema.safeParse(data.data);
    if (!parseResult.success) {
      console.warn(
        "⚠️  Post Create 스키마 파싱 실패 - 원본 데이터 사용:",
        parseResult.error,
      );
      return { ...data, data: data.data as Post };
    }
    return { ...data, data: parseResult.data };
  },

  /**
   * 관리자 게시글 수정
   */
  update: async (
    boardUID: string,
    postUID: string,
    postData: PostForm,
  ): Promise<ApiResponse<Post>> => {
    const { data } = await protectedClient.put<ApiResponse<Post>>(
      POST_ENDPOINTS.ADMIN.UPDATE(boardUID, postUID),
      postData,
    );

    const parseResult = PostSchema.safeParse(data.data);
    if (!parseResult.success) {
      console.warn(
        "⚠️  Post Update 스키마 파싱 실패 - 원본 데이터 사용:",
        parseResult.error,
      );
      return { ...data, data: data.data as Post };
    }
    return { ...data, data: parseResult.data };
  },

  /**
   * 관리자 게시글 삭제
   */
  delete: async (
    boardUID: string,
    postUID: string,
  ): Promise<ApiResponse<void>> => {
    const { data } = await protectedClient.delete<ApiResponse<void>>(
      POST_ENDPOINTS.ADMIN.DELETE(boardUID, postUID),
    );
    return data;
  },

  // ============================================
  // Web 게시글 API (외부 임베드용)
  // ============================================

  /**
   * 웹 게시글 목록 조회
   */
  webList: async (
    boardUID: string,
    params?: Record<string, any>,
  ): Promise<ApiResponse<any>> => {
    const { data } = await publicClient.get<ApiResponse<any>>(
      POST_ENDPOINTS.WEB.LIST(boardUID),
      { params },
    );
    return data;
  },

  /**
   * 웹 게시글 상세 조회
   */
  webDetail: async (
    boardUID: string,
    postUID: string,
  ): Promise<ApiResponse<any>> => {
    const { data } = await publicClient.get<ApiResponse<any>>(
      POST_ENDPOINTS.WEB.DETAIL(boardUID, postUID),
    );
    return data;
  },

  /**
   * 웹 게시글 생성
   */
  webCreate: async (
    boardUID: string,
    postData: any,
  ): Promise<ApiResponse<any>> => {
    const { data } = await publicClient.post<ApiResponse<any>>(
      POST_ENDPOINTS.WEB.CREATE(boardUID),
      postData,
    );
    return data;
  },

  /**
   * 웹 게시글 수정
   */
  webUpdate: async (
    boardUID: string,
    postUID: string,
    postData: any,
  ): Promise<ApiResponse<any>> => {
    const { data } = await publicClient.put<ApiResponse<any>>(
      POST_ENDPOINTS.WEB.UPDATE(boardUID, postUID),
      postData,
    );
    return data;
  },

  /**
   * 웹 게시글 삭제
   */
  webDelete: async (
    boardUID: string,
    postUID: string,
    password?: string,
  ): Promise<ApiResponse<void>> => {
    const { data } = await publicClient.delete<ApiResponse<void>>(
      POST_ENDPOINTS.WEB.DELETE(boardUID, postUID),
      {
        data: password ? { password } : undefined,
      },
    );
    return data;
  },

  /**
   * 웹 게시판 해시태그 목록 조회
   */
  webTags: async (
    boardUID: string,
    params?: { category?: string },
  ): Promise<ApiResponse<string[]>> => {
    const { data } = await publicClient.get<ApiResponse<string[]>>(
      POST_ENDPOINTS.WEB.TAGS(boardUID),
      { params }, // category가 있으면 쿼리스트링으로 전달
    );
    return data;
  },

  /**
   * 웹 이벤트 리뷰 참여 제출
   */
  webSubmitEventReview: async (
    data: EventReviewSubmitRequest,
  ): Promise<ApiResponse<any>> => {
    const { data: responseData } = await publicClient.post<ApiResponse<any>>(
      POST_ENDPOINTS.WEB.EVENT_REVIEW(),
      data,
    );
    return responseData;
  },

  /**
   * 웹 게시글 좋아요 (X-CAFE24-MEMBER-TOKEN 인터셉터 자동 처리)
   */
  webLike: async (
    boardUID: string,
    postUID: string,
  ): Promise<ApiResponse<any>> => {
    const { data } = await publicClient.get<ApiResponse<any>>(
      POST_ENDPOINTS.WEB.LIKE(boardUID, postUID),
    );
    return data;
  },
};
