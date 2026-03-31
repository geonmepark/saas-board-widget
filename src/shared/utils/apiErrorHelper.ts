import { ApiError } from "@/shared/api/https";

/**
 * ApiError 타입 가드
 */
export function isApiError(error: unknown): error is ApiError {
  return (
    typeof error === "object" &&
    error !== null &&
    "status" in error &&
    "code" in error &&
    "message" in error
  );
}

/**
 * 특정 에러 코드 확인
 */
export function isErrorCode(error: unknown, code: string): boolean {
  return isApiError(error) && error.code === code;
}

/**
 * 게시물 열람 권한 없음 (A-007) 확인
 */
export function isPostPermissionDenied(error: unknown): boolean {
  return isErrorCode(error, "A-007");
}

/**
 * 401 Unauthorized 확인
 */
export function isUnauthorized(error: unknown): boolean {
  return isApiError(error) && error.status === 401;
}

/**
 * 404 Not Found 확인
 */
export function isNotFound(error: unknown): boolean {
  return isApiError(error) && error.status === 404;
}
