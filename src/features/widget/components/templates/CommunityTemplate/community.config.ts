import { z } from "zod";

/**
 * Community 템플릿 설정
 * - 커뮤니티 게시판 스타일의 리스트 UI
 * - 인기글 강조, 카테고리 뱃지, 댓글/좋아요/조회수 표시
 */
export interface CommunityConfig {
  // 기본 설정
  useTitle: boolean; // 제목 표시 여부
  title?: string; // 커스텀 제목

  // 표시 요소 제어
  showBadge: boolean; // 카테고리 뱃지
  showThumbnail: boolean; // 썸네일 표시
  showAuthor: boolean; // 작성자
  showDate: boolean; // 날짜
  showLikeCount: boolean; // 좋아요 수
  showViewCount: boolean; // 조회수
  showPopularBadge: boolean; // 인기글 트로피 아이콘
  showTotalCount: boolean; // 전체 N개 텍스트
  showCreateButton: boolean; // 글쓰기 버튼
  metaLayout: "left" | "space-between"; // 이름/날짜 영역 정렬

  // 댓글 영역 표시 방식
  // 'none': 댓글 영역 숨김
  // 'count': 우측 박스에 댓글/답글 수 표시
  // 'status': 카테고리 뱃지 우측에 답변완료/미답변 뱃지 표시
  commentDisplayMode: "none" | "count" | "status";

  // 필터 설정
  useCategoryFilter: boolean; // 카테고리 드롭다운 필터

  // 페이지네이션
  usePagination: boolean;
}

/**
 * Community Config Zod 검증 스키마
 */
export const communityConfigSchema = z
  .object({
    useTitle: z.boolean(),
    title: z
      .string()
      .min(1, "제목을 입력하세요")
      .max(50, "제목은 50자 이하여야 합니다")
      .optional()
      .or(z.literal("")),
    showBadge: z.boolean(),
    showThumbnail: z.boolean(),
    showAuthor: z.boolean(),
    showDate: z.boolean(),
    showLikeCount: z.boolean(),
    showViewCount: z.boolean(),
    showPopularBadge: z.boolean(),
    showTotalCount: z.boolean(),
    showCreateButton: z.boolean(),
    metaLayout: z.enum(["left", "space-between"]),
    commentDisplayMode: z.enum(["none", "count", "status"]),
    useCategoryFilter: z.boolean(),
    usePagination: z.boolean(),
  })
  .refine(
    data => {
      if (data.useTitle && (!data.title || data.title.trim() === "")) {
        return false;
      }
      return true;
    },
    {
      message: "제목 표시가 활성화되어 있으면 제목을 입력해야 합니다",
      path: ["title"],
    },
  );

/**
 * Community 템플릿 기본 설정값
 */
export const defaultCommunityConfig: CommunityConfig = {
  useTitle: false,
  title: "",
  showBadge: true,
  showThumbnail: true,
  showAuthor: true,
  showDate: true,
  showLikeCount: true,
  showViewCount: true,
  showPopularBadge: true,
  showTotalCount: true,
  showCreateButton: false,
  metaLayout: "left",
  commentDisplayMode: "count",
  useCategoryFilter: true,
  usePagination: true,
};
