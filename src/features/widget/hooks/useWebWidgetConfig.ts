import React from "react";
import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { ApiResponse } from "@/shared/api/https";
import { useWidgetConfigStore } from "@/shared/stores/widgetConfigStore";
import { widgetApi } from "../api";
import { WebWidgetConfigResponse } from "../api/widget.model";
import { widgetQK } from "../widget.qk";

/**
 * Web Widget Config 조회 Hook (boardConfig + widgetConfig 통합 - 외부 임베드용)
 *
 * 위젯과 게시판 설정을 통합하여 조회하고, 성공 시 자동으로 widgetConfigStore에 동기화합니다.
 *
 * @param widgetUID - 위젯 고유 ID
 * @param options - React Query 옵션 (queryKey, queryFn 제외)
 *
 * @returns React Query result (data, isLoading, error 등)
 *
 * @example
 * ```typescript
 * // 1. React Query로 데이터 페칭 (store에 자동 저장됨)
 * const { data, isLoading } = useWebWidgetConfig(widgetUID);
 *
 * // 2. 이후 컴포넌트에서는 store에서 직접 조회 가능 (props drilling 불필요)
 * const boardConfig = useWidgetConfigStore(state => state.getBoardConfig(widgetUID));
 * ```
 *
 * 특징:
 * - React Query 캐싱: 동일 widgetUID는 중복 요청하지 않음
 * - Zustand store 자동 동기화: 데이터 로드 성공 시 store에 저장
 * - 정규화된 데이터: normalizeWebWidgetConfigResponse 적용됨
 * - Zod 검증: WebWidgetConfigResponseSchema로 타입 안정성 보장
 */
export function useWebWidgetConfig(
  widgetUID?: string,
  options?: Omit<
    UseQueryOptions<ApiResponse<WebWidgetConfigResponse>>,
    "queryKey" | "queryFn"
  >,
) {
  const result = useQuery({
    queryKey: widgetQK.widget.webConfig(widgetUID || ""),
    queryFn: () => widgetApi.webConfig(widgetUID!),
    enabled: !!widgetUID,
    ...options,
  });

  // React Query 데이터가 성공적으로 로드되면 Zustand store에 동기화
  // 이를 통해 다른 컴포넌트에서 props drilling 없이 store에서 직접 조회 가능
  React.useEffect(() => {
    if (result.isSuccess && result.data?.data && widgetUID) {
      useWidgetConfigStore.getState().setConfig(widgetUID, result.data.data);
    }
  }, [result.isSuccess, result.data, widgetUID]);

  return result;
}
