import { z } from "zod";

/**
 * Gallery 템플릿 설정
 */
export interface GalleryConfig {
  // 기본 설정
  useTitle: boolean; // 제목(GALLERY) 표시 여부
  title?: string; // 커스텀 제목 (기본값: "GALLERY")

  // 탭/카테고리 설정
  useTabs: boolean; // 탭 형식 사용 (false면 버튼 리스트)
  useBoardCategories?: boolean; // 게시판 카테고리를 탭으로 사용
  tabs?: Array<{ label: string; value: string }>; // 탭 목록

  // 기간 탭 설정
  usePeriodTabs?: boolean; // 기간 탭 사용 여부
  // periodTabUpcomingLabel?: string; // 진행전 라벨 (주석 처리)
  periodTabOngoingLabel?: string; // 진행중 라벨
  periodTabEndedLabel?: string; // 종료 라벨
  periodTabStyle?: "default" | "button"; // 기간 탭 스타일

  // 필터 설정
  useDateFilter?: boolean; // 기간 필터 사용 여부 (startDate/endDate)
  useFilters: boolean; // 필터 영역 전체 사용 여부
  useSortFilter: boolean; // 정렬 필터 사용 여부
  useCategoryFilter: boolean; // 카테고리 필터 사용 여부
  useSearchButton: boolean; // 검색 버튼 사용 여부
  filterBarPosition?: "top" | "bottom"; // 필터바 위치 (기본값: "top")

  // 레이아웃 설정 (반응형)
  columnsPC: number; // PC 컬럼 개수 (>1024px)
  columnsTablet: number; // 태블릿 컬럼 개수 (769-1024px)
  columnsMobile: number; // 모바일 컬럼 개수 (≤768px)

  // 페이지네이션 설정
  usePagination: boolean; // 페이지네이션 사용 여부

  // 통합 템플릿 설정
  tabStyle?: "default" | "button"; // 탭 스타일 (기본값: "default")
  gridGap?: "compact" | "normal" | "spacious"; // Grid 간격 (compact: 2.4rem, normal: 3rem, spacious: 4rem)

  // 카드 스타일 세부 설정
  textAlign?: "left" | "center" | "right"; // 텍스트 정렬 (기본값: "center")
  imageRatio?: "1/1" | "4/3" | "3/2" | "16/9"; // 이미지 비율 (기본값: "4/3")

  // 표시 요소 제어
  showImage?: boolean; // 이미지 표시 (기본값: true)
  showBadge?: boolean; // 배지 표시 (날짜 범위 등) (기본값: true)
  showRating?: boolean; // 별점 표시 (기본값: false)
  showOverline?: boolean; // 상단 라벨 표시 (상품명/설명) (기본값: true)
  showDescription?: boolean; // 부제목 표시 (기본값: false)
  showAuthor?: boolean; // 작성자 표시 (기본값: false)
  showDate?: boolean; // 작성일 표시 (기본값: true)
  showHashtags?: boolean; // 해시태그 표시 (기본값: false)

  // 배지 설정
  badgePosition?: "top-left" | "top-right"; // 배지 위치 (기본값: "top-left")
}

/**
 * Gallery Config Zod 검증 스키마
 */
export const galleryConfigSchema = z
  .object({
    // 기본 설정
    useTitle: z.boolean(),
    title: z
      .string()
      .min(1, "제목을 입력하세요")
      .max(50, "제목은 50자 이하여야 합니다")
      .optional()
      .or(z.literal("")),

    // 탭 설정
    useTabs: z.boolean(),
    useBoardCategories: z.boolean().optional(),
    tabs: z
      .array(
        z.object({
          label: z.string(),
          value: z.string(),
        }),
      )
      .optional(),

    // 기간 탭 설정
    usePeriodTabs: z.boolean().optional(),
    // periodTabUpcomingLabel: z.string().optional(), // 주석 처리
    periodTabOngoingLabel: z.string().optional(),
    periodTabEndedLabel: z.string().optional(),
    periodTabStyle: z.enum(["default", "button"]).optional(),

    // 필터 설정
    useDateFilter: z.boolean().optional(),
    useFilters: z.boolean(),
    useSortFilter: z.boolean(),
    useCategoryFilter: z.boolean(),
    useSearchButton: z.boolean(),
    filterBarPosition: z.enum(["top", "bottom"]).optional(),

    // 레이아웃 설정 (반응형)
    columnsPC: z.number().min(1, "최소 1열").max(4, "최대 4열"),
    columnsTablet: z.number().min(1, "최소 1열").max(4, "최대 4열"),
    columnsMobile: z.number().min(1, "최소 1열").max(4, "최대 4열"),

    // 페이지네이션 설정
    usePagination: z.boolean(),

    // 통합 템플릿 설정
    tabStyle: z.enum(["default", "button"]).optional(),
    gridGap: z.enum(["compact", "normal", "spacious"]).optional(),

    // 카드 스타일 세부 설정
    textAlign: z.enum(["left", "center", "right"]).optional(),
    imageRatio: z.enum(["1/1", "4/3", "3/2", "16/9"]).optional(),

    // 표시 요소 제어
    showImage: z.boolean().optional(),
    showBadge: z.boolean().optional(),
    showRating: z.boolean().optional(),
    showOverline: z.boolean().optional(),
    showDescription: z.boolean().optional(),
    showAuthor: z.boolean().optional(),
    showDate: z.boolean().optional(),
    showHashtags: z.boolean().optional(),

    // 배지 설정
    badgePosition: z.enum(["top-left", "top-right"]).optional(),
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
 * Gallery 템플릿 기본 설정값
 */
export const defaultGalleryConfig: GalleryConfig = {
  useTitle: true,
  title: "GALLERY",

  useTabs: true,
  useBoardCategories: false,
  tabs: [{ label: "전체 갤러리", value: "all" }],

  // 기간 탭 기본값
  usePeriodTabs: false,
  // periodTabUpcomingLabel: "진행전", // 주석 처리
  periodTabOngoingLabel: "진행중",
  periodTabEndedLabel: "종료",
  periodTabStyle: "default",

  useFilters: true,
  useDateFilter: false,
  useSortFilter: true,
  useCategoryFilter: true,
  useSearchButton: true,
  filterBarPosition: "top",

  columnsPC: 4,
  columnsTablet: 2,
  columnsMobile: 1,

  usePagination: true,

  // 통합 템플릿 기본값
  tabStyle: "default",
  gridGap: "normal",

  // 카드 스타일 기본값 (갤러리형 스타일)
  textAlign: "left",
  imageRatio: "4/3",

  // 표시 요소 기본값 (갤러리형)
  showImage: true,
  showBadge: true,
  showRating: true,
  showOverline: true,
  showDescription: true,
  showAuthor: true,
  showDate: true,
  showHashtags: false,

  // 배지 설정 기본값
  badgePosition: "top-left",
};
