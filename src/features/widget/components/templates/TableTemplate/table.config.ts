import { z } from "zod";

/**
 * 테이블 컬럼 표시 설정
 */
export interface TableColumnConfig {
  showNumber: boolean; // 번호 컬럼
  showCategory: boolean; // 분류 컬럼
  showAuthor: boolean; // 작성자 컬럼
  showDate: boolean; // 작성일 컬럼
  showViews: boolean; // 조회수 컬럼
  showStatus: boolean; // 상태 컬럼
  showRating: boolean; // 평점 컬럼
  showCommentCount: boolean; // 댓글수 컬럼
  showInquiryStatus: boolean; // 문의상태 컬럼 (1:1 문의 모드일 때만 활성화)
}

/**
 * 테이블 컬럼별 정렬 설정
 */
export interface TableSortingConfig {
  enableSortByNumber: boolean;
  enableSortByCategory: boolean;
  enableSortByTitle: boolean;
  enableSortByAuthor: boolean;
  enableSortByDate: boolean;
  enableSortByViews: boolean;
}

/**
 * 테이블 고급 기능 설정
 */
export interface TableFeaturesConfig {
  enableRowSelection: boolean; // 체크박스
  enableColumnVisibilityToggle: boolean; // 컬럼 표시/숨김 버튼
  enableColumnReorder: boolean; // 컬럼 드래그앤드롭
  enableFullscreen: boolean; // 풀스크린 버튼
  enableScroll: boolean; // 스크롤 모드
  maxHeight: number; // 최대 높이 (px)
  enableVirtualization: boolean; // 가상화 (대용량 데이터)
  enableRowClick: boolean; // 행 클릭 활성화
  tableType: "default" | "dropdown"; // 테이블 형식 (기본형/드롭다운형)
  dropdownColumn?: string; // 드롭다운 시 표시할 컬럼
}

/**
 * 테이블 템플릿 설정
 */
export interface TableConfig {
  // 제목 설정
  useTitle: boolean;
  title?: string;

  // 탭 설정
  useTabs: boolean;
  tabStyle?: "default" | "button"; // 탭 스타일 (기본값: "default")
  useBoardCategories?: boolean; // 게시판 카테고리를 탭으로 사용
  tabs?: Array<{ label: string; value: string }>;

  // 기간 탭 설정
  usePeriodTabs?: boolean; // 기간 탭 사용 여부
  // periodTabUpcomingLabel?: string; // 진행전 라벨 (주석 처리)
  periodTabOngoingLabel?: string; // 진행중 라벨
  periodTabEndedLabel?: string; // 종료 라벨
  periodTabStyle?: "default" | "button"; // 기간 탭 스타일

  // 필터 설정
  useDateFilter?: boolean; // 기간 필터 사용 여부 (startDate/endDate)
  useFilters: boolean;
  useSortFilter: boolean;
  useCategoryFilter: boolean;
  useSearchButton: boolean;
  filterBarPosition?: "top" | "bottom"; // 필터바 위치 (기본값: "top")

  // 테이블 컬럼 설정
  columns: TableColumnConfig;

  // 테이블 정렬 설정
  sorting: TableSortingConfig;

  // 테이블 고급 기능 설정
  tableFeatures: TableFeaturesConfig;

  // 페이지네이션
  usePagination: boolean;
}

/**
 * TableConfig Zod 검증 스키마
 */
export const tableConfigSchema = z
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
    tabStyle: z.enum(["default", "button"]).optional(),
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

    // 테이블 컬럼 설정
    columns: z.object({
      showNumber: z.boolean(),
      showCategory: z.boolean(),
      showAuthor: z.boolean(),
      showDate: z.boolean(),
      showViews: z.boolean(),
      showStatus: z.boolean(),
      showRating: z.boolean(),
      showCommentCount: z.boolean(),
      showInquiryStatus: z.boolean(),
    }),

    // 테이블 정렬 설정
    sorting: z.object({
      enableSortByNumber: z.boolean(),
      enableSortByCategory: z.boolean(),
      enableSortByTitle: z.boolean(),
      enableSortByAuthor: z.boolean(),
      enableSortByDate: z.boolean(),
      enableSortByViews: z.boolean(),
    }),

    // 테이블 고급 기능 설정
    tableFeatures: z.object({
      enableRowSelection: z.boolean(),
      enableColumnVisibilityToggle: z.boolean(),
      enableColumnReorder: z.boolean(),
      enableFullscreen: z.boolean(),
      enableScroll: z.boolean(),
      maxHeight: z.number().min(200, "최소 200px").max(2000, "최대 2000px"),
      enableVirtualization: z.boolean(),
      enableRowClick: z.boolean(),
      tableType: z.enum(["default", "dropdown"]),
      dropdownColumn: z.string().optional(),
    }),

    // 페이지네이션
    usePagination: z.boolean(),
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

export const defaultTableConfig: TableConfig = {
  useTitle: true,
  title: "Q&A",
  useTabs: true,
  tabStyle: "default",
  useBoardCategories: false,
  tabs: [{ label: "전체", value: "all" }],

  // 기간 탭 기본값
  usePeriodTabs: false,
  // periodTabUpcomingLabel: "진행전", // 주석 처리
  periodTabOngoingLabel: "진행중",
  periodTabEndedLabel: "종료",
  periodTabStyle: "default",

  useFilters: true,
  useDateFilter: false,
  useSortFilter: true,
  useCategoryFilter: false,
  useSearchButton: true,
  filterBarPosition: "top",
  columns: {
    showNumber: true,
    showAuthor: true,
    showDate: true,
    showCategory: true,
    showViews: false,
    showStatus: true,
    showRating: true,
    showCommentCount: true,
    showInquiryStatus: true,
  },
  sorting: {
    enableSortByNumber: true,
    enableSortByCategory: false,
    enableSortByTitle: true,
    enableSortByAuthor: false,
    enableSortByDate: true,
    enableSortByViews: true,
  },
  tableFeatures: {
    enableRowSelection: false,
    enableColumnVisibilityToggle: true,
    enableColumnReorder: true,
    enableFullscreen: false,
    enableVirtualization: false,
    enableScroll: false,
    maxHeight: 600,
    enableRowClick: true,
    tableType: "default",
    dropdownColumn: "content",
  },
  usePagination: true,
};
