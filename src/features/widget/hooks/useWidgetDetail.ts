import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { ApiResponse } from "@/shared/api/https";
import { widgetApi } from "../api";
import { Widget } from "../api/widget.model";
import { widgetQK } from "../widget.qk";

/**
 * 관리자 위젯 상세 조회 Hook (boardUID + widgetUID)
 */
export function useWidgetDetail(
  boardUID: string,
  widgetUID?: string,
  options?: Omit<UseQueryOptions<ApiResponse<Widget>>, "queryKey" | "queryFn">
) {
  return useQuery({
    queryKey: widgetQK.widget.detail(widgetUID || ""),
    queryFn: () => widgetApi.detail(boardUID, widgetUID!),
    enabled: !!widgetUID && !!boardUID,
    ...options,
  });
}

