import type { ReadConfig } from "@/features/board";

/**
 * 읽기 권한 검증 함수
 * @param readConfig - 읽기 권한 설정
 * @param memberId - 회원 ID (비회원이면 null)
 * @param groupNo - 회원 등급 번호 (비회원이면 null)
 * @param isAdmin - 관리자 여부
 * @param scope - 적용범위 ("LIST" | "DETAIL")
 * @returns 권한 있으면 true, 없으면 false
 */
export const checkReadPermission = (
  readConfig: ReadConfig,
  memberId: string | null,
  groupNo: number | null,
  isAdmin: boolean,
  scope: "LIST" | "DETAIL",
): boolean => {
  const { postReadPermission, postReadMemberGroupNos, readableScope } =
    readConfig;

  // 0. 관리자는 모든 권한 통과
  if (isAdmin) {
    return true;
  }

  // 1. 적용범위에 해당 scope가 없으면 전체 공개
  if (!readableScope?.includes(scope)) {
    return true;
  }

  // 2. 전체 공개 (ALL_MEMBER) → 무조건 통과
  if (postReadPermission === "ALL_MEMBER") {
    return true;
  }

  // 3. 회원만 (MEMBER) → member_id 있으면 통과
  if (postReadPermission === "MEMBER") {
    return memberId !== null;
  }

  // 4. 특정 등급 회원 (GROUP_MEMBER) → group_no 비교
  if (postReadPermission === "GROUP_MEMBER") {
    if (memberId === null || groupNo === null) return false;
    return postReadMemberGroupNos?.includes(groupNo) ?? false;
  }

  // 5. 관리자 (ADMIN) → 관리자만 통과
  if (postReadPermission === "ADMIN") {
    return isAdmin;
  }

  return false;
};
