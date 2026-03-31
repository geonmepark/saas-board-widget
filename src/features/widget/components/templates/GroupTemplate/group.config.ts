import { z } from "zod";

/**
 * Group 템플릿 설정
 * - 카테고리별 섹션을 동적으로 생성하여 Swiper로 표시
 * - 최소한의 설정만 포함 (대부분 고정 UI)
 */
export interface GroupConfig {
  // 기본 설정
  useTitle: boolean; // 제목 표시 여부
  title?: string; // 커스텀 제목 (기본값: "GROUP")

  // 기간 탭 설정
  //   usePeriodTabs?: boolean; // 기간 탭 사용 여부
  // periodTabUpcomingLabel?: string; // 진행전 라벨 (주석 처리)
  //   periodTabOngoingLabel?: string; // 진행중 라벨
  //   periodTabEndedLabel?: string; // 종료 라벨
  //   periodTabStyle?: "default" | "button"; // 기간 탭 스타일

  // 필터 설정
  //   useDateFilter?: boolean; // 기간 필터 사용 여부 (startDate/endDate)
  //   useFilters: boolean; // 필터 영역 전체 사용 여부
  //   useSortFilter: boolean; // 정렬 필터 사용 여부
  //   useCategoryFilter: boolean; // 카테고리 필터 사용 여부
  //   useSearchButton: boolean; // 검색 버튼 사용 여부
  //   filterBarPosition?: "top" | "bottom"; // 필터바 위치 (기본값: "top")

  // 레이아웃 설정 (반응형)
  //   columnsPC: number; // PC 컬럼 개수 (>1024px)
  //   columnsTablet: number; // 태블릿 컬럼 개수 (769-1024px)
  //   columnsMobile: number; // 모바일 컬럼 개수 (≤768px)

  // 페이지네이션 설정
  usePagination: boolean; // 페이지네이션 사용 여부

  // 통합 템플릿 설정
  //   tabStyle?: "default" | "button"; // 탭 스타일 (기본값: "default")
  //   gridGap?: "compact" | "normal" | "spacious"; // Grid 간격 (compact: 2.4rem, normal: 3rem, spacious: 4rem)

  // 카드 스타일 세부 설정
  //   textAlign?: "left" | "center" | "right"; // 텍스트 정렬 (기본값: "center")
  //   imageRatio?: "1/1" | "4/3" | "3/2" | "16/9"; // 이미지 비율 (기본값: "4/3")

  // 표시 요소 제어
  //   showImage?: boolean; // 이미지 표시 (기본값: true)
  showBadge: boolean; // 배지 표시 (날짜 범위 등) (기본값: true)
  //   showRating?: boolean; // 별점 표시 (기본값: false)
  showOverline?: boolean; // 상단 라벨 표시 (상품명/설명) (기본값: true)
  showDescription?: boolean; // 부제목 표시 (기본값: false)
  showAuthor: boolean; // 작성자 표시 (기본값: false)
  showDate: boolean; // 작성일 표시 (기본값: true)
  showHashtags: boolean; // 해시태그 표시 (기본값: false)

  // 배지 설정
  //   badgePosition?: "top-left" | "top-right"; // 배지 위치 (기본값: "top-left")
}

/**
 * Group Config Zod 검증 스키마
 */
export const groupConfigSchema = z
  .object({
    // 기본 설정
    useTitle: z.boolean(),
    title: z
      .string()
      .min(1, "제목을 입력하세요")
      .max(50, "제목은 50자 이하여야 합니다")
      .optional()
      .or(z.literal("")),

    // 표시 요소 제어
    showHashtags: z.boolean().optional(),
  })
  .refine(
    data => {
      // useTitle이 true이고 title이 비어있으면 에러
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
 * Group 템플릿 기본 설정값
 */
export const defaultGroupConfig: GroupConfig = {
  useTitle: true,
  title: "GROUP",

  showHashtags: true,
  usePagination: false,
  showBadge: false,
  showOverline: true,
  showDescription: false,
  showAuthor: false,
  showDate: false,
};
