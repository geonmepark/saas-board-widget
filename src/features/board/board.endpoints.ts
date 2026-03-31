/**
 * Board API 엔드포인트 정의
 */
export const BOARD_ENDPOINTS = {
  LIST: "/admins/boards",
  CREATE: "/admins/boards",
  DETAIL: (boardUID: string) => `/admins/boards/${boardUID}`,
  UPDATE: (boardUID: string) => `/admins/boards/${boardUID}`,
  DELETE: (boardUID: string) => `/admins/boards/${boardUID}`,
} as const;
