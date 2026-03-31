import { protectedClient, publicClient } from "@/shared/api/client";
import { ApiResponse } from "@/shared/api/https";
import { WIDGET_ENDPOINTS } from "../widget.endpoints";
import {
  Widget,
  WidgetForm,
  WidgetListResponse,
  WebWidgetConfigResponse,
  WidgetSchema,
  WidgetListResponseSchema,
  WebWidgetConfigResponseSchema,
} from "./widget.model";
import { normalizeWebWidgetConfigResponse } from "../utils/normalizeWebWidgetConfig";

/**
 * Widget API
 */
export const widgetApi = {
  // ============================================
  // Admin 위젯 API (관리자용)
  // ============================================

  /**
   * 관리자 위젯 목록 조회
   */
  list: async (
    boardUID: string,
    params?: Record<string, unknown>,
  ): Promise<ApiResponse<WidgetListResponse>> => {
    const { data } = await protectedClient.get<ApiResponse<WidgetListResponse>>(
      WIDGET_ENDPOINTS.ADMIN.LIST(boardUID),
      { params },
    );

    const parseResult = WidgetListResponseSchema.safeParse(data.data);
    if (!parseResult.success) {
      console.warn(
        "⚠️  Widget List 스키마 파싱 실패 - 원본 데이터 사용:",
        parseResult.error,
      );
      return { ...data, data: data.data as WidgetListResponse };
    }
    return { ...data, data: parseResult.data };
  },

  /**
   * 관리자 위젯 상세 조회 (boardUID + widgetUID)
   */
  detail: async (
    boardUID: string,
    widgetUID: string,
  ): Promise<ApiResponse<Widget>> => {
    const { data } = await protectedClient.get<ApiResponse<Widget>>(
      WIDGET_ENDPOINTS.ADMIN.DETAIL(boardUID, widgetUID),
    );

    const parseResult = WidgetSchema.safeParse(data.data);
    if (!parseResult.success) {
      console.warn(
        "⚠️  Widget Detail 스키마 파싱 실패 - 원본 데이터 사용:",
        parseResult.error,
      );
      return { ...data, data: data.data as Widget };
    }
    return { ...data, data: parseResult.data };
  },

  /**
   * 관리자 위젯 생성
   */
  create: async (
    boardUID: string,
    widgetData: WidgetForm,
  ): Promise<ApiResponse<Widget>> => {
    const { data } = await protectedClient.post<ApiResponse<Widget>>(
      WIDGET_ENDPOINTS.ADMIN.CREATE(boardUID),
      widgetData,
    );

    const parseResult = WidgetSchema.safeParse(data.data);
    if (!parseResult.success) {
      console.warn(
        "⚠️  Widget Create 스키마 파싱 실패 - 원본 데이터 사용:",
        parseResult.error,
      );
      return { ...data, data: data.data as Widget };
    }
    return { ...data, data: parseResult.data };
  },

  /**
   * 관리자 위젯 수정
   */
  update: async (
    boardUID: string,
    widgetUID: string,
    widgetData: WidgetForm,
  ): Promise<ApiResponse<Widget>> => {
    const { data } = await protectedClient.put<ApiResponse<Widget>>(
      WIDGET_ENDPOINTS.ADMIN.UPDATE(boardUID, widgetUID),
      widgetData,
    );

    const parseResult = WidgetSchema.safeParse(data.data);
    if (!parseResult.success) {
      console.warn(
        "⚠️  Widget Update 스키마 파싱 실패 - 원본 데이터 사용:",
        parseResult.error,
      );
      return { ...data, data: data.data as Widget };
    }
    return { ...data, data: parseResult.data };
  },

  /**
   * 관리자 위젯 삭제
   */
  delete: async (
    boardUID: string,
    widgetUID: string,
  ): Promise<ApiResponse<void>> => {
    const { data } = await protectedClient.delete<ApiResponse<void>>(
      WIDGET_ENDPOINTS.ADMIN.DELETE(boardUID, widgetUID),
    );
    return data;
  },

  /**
   * 위젯코드 생성
   */
  generateCode: async (
    boardUID: string,
    widgetUID: string,
  ): Promise<ApiResponse<Widget>> => {
    const { data } = await protectedClient.get<ApiResponse<Widget>>(
      WIDGET_ENDPOINTS.ADMIN.GENERATE_CODE(boardUID, widgetUID),
    );

    const parseResult = WidgetSchema.safeParse(data.data);
    if (!parseResult.success) {
      console.warn(
        "⚠️  Widget Generate Code 스키마 파싱 실패 - 원본 데이터 사용:",
        parseResult.error,
      );
      return { ...data, data: data.data as Widget };
    }
    return { ...data, data: parseResult.data };
  },

  // ============================================
  // Web 위젯 API (외부 임베드용)
  // ============================================

  /**
   * 웹 위젯 설정 조회 (boardConfig + widgetConfig 통합)
   */
  webConfig: async (
    widgetUID: string,
  ): Promise<ApiResponse<WebWidgetConfigResponse>> => {
    const { data } = await publicClient.get<
      ApiResponse<WebWidgetConfigResponse>
    >(WIDGET_ENDPOINTS.WEB.CONFIG(widgetUID));

    const normalizedData = normalizeWebWidgetConfigResponse(data.data);

    const parseResult = WebWidgetConfigResponseSchema.safeParse(normalizedData);
    if (!parseResult.success) {
      console.warn(
        "⚠️  Web Widget Config 스키마 파싱 실패 - 원본 데이터 사용:",
        parseResult.error,
      );

      return { ...data, data: normalizedData as WebWidgetConfigResponse };
    }
    return { ...data, data: parseResult.data };
  },
};
