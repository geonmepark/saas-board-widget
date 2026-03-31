import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { ApiResponse } from "@/shared/api/https";
import { widgetApi } from "../api";
import { WidgetListResponse } from "../api/widget.model";
import { widgetQK } from "../widget.qk";

/**
 * 관리자 위젯 목록 조회 Hook
 */
export function useWidgetList(
  boardUID: string,
  params?: Record<string, unknown>,
  options?: Omit<
    UseQueryOptions<ApiResponse<WidgetListResponse>>,
    "queryKey" | "queryFn"
  >
) {
  return useQuery({
    queryKey: [...widgetQK.widget.list(boardUID), params],
    queryFn: () => widgetApi.list(boardUID, params),
    enabled: !!boardUID,
    ...options,
  });
}

