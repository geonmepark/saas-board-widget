/**
 * Post API 엔드포인트 정의
 */

/**
 * 관리자 게시글 API 엔드포인트
 */
export const ADMIN_POST_ENDPOINTS = {
  LIST: (boardUID: string) => `/admins/posts/${boardUID}`,
  DETAIL: (boardUID: string, postUID: string) =>
    `/admins/posts/${boardUID}/${postUID}`,
  CREATE: (boardUID: string) => `/admins/posts/${boardUID}`,
  UPDATE: (boardUID: string, postUID: string) =>
    `/admins/posts/${boardUID}/${postUID}`,
  DELETE: (boardUID: string, postUID: string) =>
    `/admins/posts/${boardUID}/${postUID}`,
} as const;

/**
 * 웹 게시글 API 엔드포인트 (외부 임베드용)
 */
export const WEB_POST_ENDPOINTS = {
  LIST: (boardUID: string) => `/posts/${boardUID}`,
  DETAIL: (boardUID: string, postUID: string) =>
    `/posts/${boardUID}/${postUID}`,
  CREATE: (boardUID: string) => `/posts/${boardUID}`,
  UPDATE: (boardUID: string, postUID: string) =>
    `/posts/${boardUID}/${postUID}`,
  DELETE: (boardUID: string, postUID: string) =>
    `/posts/${boardUID}/${postUID}`,
  TAGS: (boardUID: string) => `/posts/${boardUID}/tags`,
  LIKE: (boardUID: string, postUID: string) =>
    `/posts/${boardUID}/like/${postUID}`,
  EVENT_REVIEW: () => `/event-review-participants`,
} as const;

/**
 * 통합 엔드포인트 export
 */
export const POST_ENDPOINTS = {
  ADMIN: ADMIN_POST_ENDPOINTS,
  WEB: WEB_POST_ENDPOINTS,
} as const;
