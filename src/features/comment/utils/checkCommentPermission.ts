import type { CommentConfig } from "@/features/board";

/**
 * 댓글 작성 권한을 체크하는 함수
 * @param commentConfig - 게시판의 댓글 설정
 * @param memberId - 현재 사용자의 회원 ID
 * @param groupNo - 현재 사용자의 회원 등급 번호
 * @param isAdmin - 현재 사용자가 관리자인지 여부
 * @returns 댓글 작성 권한 여부
 */
export const checkCommentPermission = (
  commentConfig: CommentConfig | undefined,
  memberId: string | null,
  groupNo: number | null,
  isAdmin: boolean,
): boolean => {
  // 0. 관리자는 모든 권한 통과 (최우선)
  if (isAdmin) {
    return true;
  }

  // 1. 댓글 설정이 없으면 기본적으로 허용
  if (!commentConfig) {
    return true;
  }

  // 2. 댓글 기능이 비활성화된 경우
  if (commentConfig.useComment === "N") {
    return false;
  }

  // 3. 댓글 권한 타입에 따라 체크
  const { commentWritePermission, commentWriteMemberGroupNos } = commentConfig;

  // 권한 설정이 없으면 기본적으로 허용
  if (!commentWritePermission) {
    return true;
  }

  // ALL_MEMBER: 전체 공개 (비회원 포함)
  if (commentWritePermission === "ALL_MEMBER") {
    return true;
  }

  // MEMBER: 회원만
  if (commentWritePermission === "MEMBER") {
    return memberId !== null;
  }

  // GROUP_MEMBER: 특정 등급 회원
  if (commentWritePermission === "GROUP_MEMBER") {
    if (memberId === null || groupNo === null) {
      return false;
    }
    return commentWriteMemberGroupNos?.includes(groupNo) ?? false;
  }

  // ADMIN: 관리자만
  if (commentWritePermission === "ADMIN") {
    return isAdmin;
  }

  return false;
};

/**
 * 권한이 없을 때 표시할 메시지를 반환하는 함수
 * @param commentConfig - 게시판의 댓글 설정
 * @param memberId - 현재 사용자의 회원 ID
 * @returns 권한 없음 안내 메시지
 */
export const getCommentPermissionMessage = (
  commentConfig: CommentConfig | undefined,
  memberId: string | null,
): string => {
  if (!commentConfig) {
    return "";
  }

  // 댓글 기능이 비활성화된 경우
  if (commentConfig.useComment === "N") {
    return "댓글 기능이 비활성화되어 있습니다.";
  }

  const { commentWritePermission } = commentConfig;

  // MEMBER: 회원만
  if (commentWritePermission === "MEMBER" && memberId === null) {
    return "회원만 댓글을 작성할 수 있습니다. 로그인해주세요.";
  }

  // GROUP_MEMBER: 특정 등급 회원
  if (commentWritePermission === "GROUP_MEMBER") {
    if (memberId === null) {
      return "특정 등급 회원만 댓글을 작성할 수 있습니다. 로그인해주세요.";
    }
    return "특정 등급 회원만 댓글을 작성할 수 있습니다.";
  }

  // ADMIN: 관리자만
  if (commentWritePermission === "ADMIN") {
    // return "관리자만 댓글을 작성할 수 있습니다.";
    return "문의에 대한 답변이 대기 상태입니다. 관리자가 확인 후 순차적으로 답변드리고 있습니다.";
  }

  return "댓글 작성 권한이 없습니다.";
};
