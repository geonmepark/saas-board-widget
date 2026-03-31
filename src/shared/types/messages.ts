/**
 * iframe 간 통신에 사용되는 메시지 타입 정의
 */

export type IframeMessageType =
  | "POST_CREATED"
  | "POST_UPDATED"
  | "POST_DELETED"
  | "COMMENT_UPDATED"
  | "COMMENT_DELETED";

/**
 * 쿼리 무효화를 위한 iframe 메시지 인터페이스
 */
export interface QueryInvalidationMessage {
  type: IframeMessageType;
  boardUID: string;
  postUID?: string;
  commentUID?: string;
}

/**
 * 타입 가드: QueryInvalidationMessage 여부 확인
 */
export function isQueryInvalidationMessage(
  data: unknown,
): data is QueryInvalidationMessage {
  if (typeof data !== "object" || data === null) return false;

  const msg = data as Partial<QueryInvalidationMessage>;

  return (
    typeof msg.type === "string" &&
    [
      "POST_CREATED",
      "POST_UPDATED",
      "POST_DELETED",
      "COMMENT_UPDATED",
      "COMMENT_DELETED",
    ].includes(msg.type) &&
    typeof msg.boardUID === "string"
  );
}
