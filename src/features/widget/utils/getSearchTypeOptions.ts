import type { PermissionType } from "@/features/board";

interface SearchTypeOption {
  label: string;
  value: string;
}

/**
 * 게시판 쓰기 권한에 따라 적절한 검색 타입 옵션을 반환한다.
 *
 * - ADMIN: 제목만 (관리자 전용 게시판, FAQ 등)
 * - MEMBER / GROUP_MEMBER: 제목 + 회원 아이디 (비회원 작성 불가)
 * - ALL_MEMBER: 제목 + 회원 아이디 + 비회원명 (비회원도 작성 가능)
 * - undefined/null: 전체 옵션 (CMS 프리뷰 모드 등 boardConfig 없는 경우)
 */
export function getSearchTypeOptions(
  writePermission?: PermissionType | null,
): SearchTypeOption[] {
  const options: SearchTypeOption[] = [{ label: "제목", value: "title" }];

  // boardConfig가 없는 경우 (CMS 프리뷰 등) 전체 옵션 표시
  if (!writePermission) {
    options.push(
      { label: "회원 아이디", value: "memberId" },
      { label: "비회원명", value: "writerName" },
    );
    return options;
  }

  // ADMIN 전용 게시판: 제목만
  if (writePermission === "ADMIN") {
    return options;
  }

  // MEMBER / GROUP_MEMBER: 제목 + 회원 아이디
  options.push({ label: "회원 아이디", value: "memberId" });

  // ALL_MEMBER: 비회원명 추가
  if (writePermission === "ALL_MEMBER") {
    options.push({ label: "비회원명", value: "writerName" });
  }

  return options;
}
