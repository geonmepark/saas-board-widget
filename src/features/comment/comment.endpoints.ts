/**
 * Comment API 엔드포인트 정의
 */

/**
 * 웹 댓글 API 엔드포인트 (외부 임베드용)
 */
export const WEB_COMMENT_ENDPOINTS = {
  LIST: (boardUID: string, postUID: string) => `/comments/${boardUID}/${postUID}`,
  DETAIL: (boardUID: string, postUID: string, commentUID: string) =>
    `/comments/${boardUID}/${postUID}/${commentUID}`,
  CREATE: (boardUID: string, postUID: string) => `/comments/${boardUID}/${postUID}`,
  UPDATE: (boardUID: string, postUID: string, commentUID: string) =>
    `/comments/${boardUID}/${postUID}/${commentUID}`,
  DELETE: (boardUID: string, postUID: string, commentUID: string) =>
    `/comments/${boardUID}/${postUID}/${commentUID}`,
} as const;

/**
 * 관리자(CMS) 댓글 API 엔드포인트
 */
export const ADMIN_COMMENT_ENDPOINTS = {
  LIST: (boardUID: string, postUID: string) =>
    `/admins/comments/${boardUID}/${postUID}`,
  DETAIL: (boardUID: string, postUID: string, commentUID: string) =>
    `/admins/comments/${boardUID}/${postUID}/${commentUID}`,
  CREATE: (boardUID: string, postUID: string) =>
    `/admins/comments/${boardUID}/${postUID}`,
  UPDATE: (boardUID: string, postUID: string, commentUID: string) =>
    `/admins/comments/${boardUID}/${postUID}/${commentUID}`,
  DELETE: (boardUID: string, postUID: string, commentUID: string) =>
    `/admins/comments/${boardUID}/${postUID}/${commentUID}`,
} as const;

/**
 * 통합 엔드포인트 export
 */
export const COMMENT_ENDPOINTS = {
  WEB: WEB_COMMENT_ENDPOINTS,
  ADMIN: ADMIN_COMMENT_ENDPOINTS,
} as const;

