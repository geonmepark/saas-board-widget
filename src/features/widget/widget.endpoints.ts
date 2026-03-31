/**
 * Widget API 엔드포인트 정의
 */

/**
 * 관리자 위젯 API 엔드포인트
 */
export const ADMIN_WIDGET_ENDPOINTS = {
  LIST: (boardUID: string) => `/admins/widgets/${boardUID}`,
  DETAIL: (boardUID: string, widgetUID: string) =>
    `/admins/widgets/${boardUID}/${widgetUID}`,
  CREATE: (boardUID: string) => `/admins/widgets/${boardUID}`,
  UPDATE: (boardUID: string, widgetUID: string) =>
    `/admins/widgets/${boardUID}/${widgetUID}`,
  DELETE: (boardUID: string, widgetUID: string) =>
    `/admins/widgets/${boardUID}/${widgetUID}`,
  GENERATE_CODE: (boardUID: string, widgetUID: string) =>
    `/admins/widgets/${boardUID}/${widgetUID}/generate-widget-code`,
} as const;

/**
 * 웹 위젯 API 엔드포인트 (외부 임베드용)
 */
export const WEB_WIDGET_ENDPOINTS = {
  CONFIG: (widgetUID: string) => `/widgets?widgetUID=${widgetUID}`,
} as const;

/**
 * 통합 엔드포인트 export
 */
export const WIDGET_ENDPOINTS = {
  ADMIN: ADMIN_WIDGET_ENDPOINTS,
  WEB: WEB_WIDGET_ENDPOINTS,
} as const;

