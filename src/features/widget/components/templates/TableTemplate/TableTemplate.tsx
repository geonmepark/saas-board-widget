import { useMemo, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import styled from "styled-components";
import { Paperclip } from "lucide-react";
import dayjs from "dayjs";
import type { ColumnDef } from "@tanstack/react-table";
import type { Post } from "@/features/post";
import type { Board } from "@/features/board";
import { DataTable } from "@/shared/components/table/DataTable";
import { createColumnHelper } from "@/shared/components/table/DataTableHelpers";
import { useConfigFields } from "@/features/widget/hooks/useConfigFields";
import { useTemplateFilters } from "@/features/widget/hooks/useTemplateFilters";
import { useWidgetConfigStore } from "@/shared/stores/widgetConfigStore";
import { TitleHeader, TabHeader } from "../../presets/headers";
import { ButtonTab } from "../GalleryTemplate/components/ButtonTab";
import { TemplateFilterBar, HashtagFilter } from "../../presets/filters";
import { defaultTableConfig, type TableConfig } from "./table.config";
import { mockTableData } from "./table.const";

/**
 * 테이블 아이템 타입
 */
export interface TableItem {
  id: number;
  number?: number;
  category?: string;
  title: string;
  content?: string;
  author?: string;
  date: string;
  views?: number;
  isNotice?: boolean;
  isPinned?: boolean;
  isNew?: string; // "Y" | "N"
  commentCount?: number;
  status?: string;
  rating?: number | null;
  relationProductCount?: number;
  createdAt?: string; // NEW 뱃지 시간 체크용
  isAdmin?: boolean; // 관리자 여부
  attachments?: { fileName: string; fileUrl: string }[]; // 첨부파일 목록
}

export interface FilterParams {
  searchType?: string;
  searchValue?: string;
  sortBy?: string;
  status?: string;
  periodStatus?: string;
  category?: string;
  page?: number;
  limit?: number;
  hashtag?: string;
}

interface PaginationData {
  totalCount: number;
  currentPage: number;
  totalPages: number;
  items: Post[];
}

interface TableTemplateProps {
  widgetConfig?: Partial<TableConfig>;
  posts?: Post[]; // 게시글 데이터 (하위 호환성)
  paginationData?: PaginationData | null; // 페이지네이션 메타데이터 포함
  onFilterChange?: (filters: FilterParams) => void;
  initialFilters?: FilterParams; // 부모로부터 전달받은 초기 필터 상태
  tags?: string[]; // 해시태그 목록
  boardConfig?: Board | null; // CMS 프리뷰에서 직접 전달받는 boardConfig
}

const TableTemplate = ({
  widgetConfig: customWidgetConfig,
  posts,
  paginationData,
  onFilterChange,
  initialFilters,
  tags,
  boardConfig: boardConfigProp,
}: TableTemplateProps) => {
  const widgetConfig = { ...defaultTableConfig, ...customWidgetConfig };
  const navigate = useNavigate();
  const { widgetUID } = useParams<{ widgetUID: string }>();

  // boardConfig: prop으로 전달받으면 사용, 아니면 store에서 가져오기
  const storeBoardConfig = useWidgetConfigStore(state =>
    state.getBoardConfig(widgetUID || ""),
  );
  const boardConfig = boardConfigProp || storeBoardConfig;

  const fields = useConfigFields(widgetConfig, boardConfig);

  // 공통 필터 훅 사용
  const {
    activeTab,
    searchType,
    searchValue,
    sortBy,
    // status,
    periodStatus,
    hashtag,
    startDate,
    endDate,
    setSearchType,
    setSearchValue,
    setSortBy,
    // setStatus,
    setPeriodStatus,
    setHashtag,
    setStartDate,
    setEndDate,
    tabs,
    searchTypeOptions,
    periodOptions,
    usePeriodFilter,
    handleTabChange,
    handleReset,
  } = useTemplateFilters({
    boardConfig,
    initialFilters,
    onFilterChange,
    manualTabs: widgetConfig.tabs,
  });

  // 기간 탭 생성
  const periodTabs = useMemo(() => {
    // CMS 프리뷰 모드 (posts가 undefined): widgetConfig만으로 표시 여부 결정
    // 실제 뷰어 모드: boardConfig 우선 (게시판에서 비활성화되면 위젯에서 활성화되어도 노출 안 됨)
    const isCMSPreview = posts === undefined;
    if (
      !widgetConfig.usePeriodTabs ||
      (!isCMSPreview &&
        boardConfig?.boardPostPeriodConfig?.usePostPeriod !== "Y")
    ) {
      return [];
    }

    return [
      // { label: widgetConfig.periodTabUpcomingLabel || "진행전", value: "upcoming" }, // 주석 처리
      {
        label: widgetConfig.periodTabOngoingLabel || "진행중",
        value: "ongoing",
      },
      { label: widgetConfig.periodTabEndedLabel || "종료", value: "ended" },
    ];
  }, [
    widgetConfig.usePeriodTabs,
    // widgetConfig.periodTabUpcomingLabel, // 주석 처리
    widgetConfig.periodTabOngoingLabel,
    widgetConfig.periodTabEndedLabel,
    boardConfig?.boardPostPeriodConfig?.usePostPeriod,
    posts,
  ]);

  // 기간 탭 변경 핸들러
  const handlePeriodTabChange = useCallback(
    (value: string) => {
      setPeriodStatus(value);
    },
    [setPeriodStatus],
  );

  // 날짜 포맷팅 헬퍼 함수 (YYYY. MM. DD 형식, 마지막 점 제거)
  const formatDate = useCallback(
    (dateString: string | null | undefined): string => {
      if (!dateString) return "";
      try {
        return dayjs(dateString).format("YYYY. MM. DD");
      } catch {
        return "";
      }
    },
    [],
  );

  // 게시글 데이터를 테이블 아이템 형식으로 변환 (useMemo로 메모이제이션)
  // paginationData가 있으면 우선 사용, 없으면 posts 사용 (하위 호환성)
  const actualPosts = paginationData?.items || posts;

  const tableData: TableItem[] = useMemo(() => {
    // posts가 명시적으로 전달되지 않은 경우만 더미 데이터 사용 (CMS 프리뷰용)
    if (actualPosts === undefined) return mockTableData;

    // 1. Post 데이터를 TableItem으로 변환
    const items = actualPosts.map((post, index) => {
      return {
        id: post.postUID,
        number: actualPosts.length - index,
        category: post.category || "",
        title: post.title || "",
        content: post.content || "",
        author: post.memberId || post.writerName || post.user?.name || "비회원",
        date: formatDate(post.createdAt),
        views: post.viewCount || 0,
        isNotice: post.status === "notice" || false,
        isPinned: post.pinned === "Y" || false,
        isNew: post.isNew,
        commentCount: post.commentCount || 0,
        status: post.status || "",
        rating: post.rating,
        relationProductCount: post.relationProductCount || 0,
        createdAt: post.createdAt,
        isAdmin: post.isAdmin || false,
        attachments: (post.attachments || []) as {
          fileName: string;
          fileUrl: string;
        }[],
      };
    });

    // 2. Pinned 게시글을 최상단으로 정렬
    // 공지사항(notice) > Pinned > 일반 게시글 순서
    return items.sort((a, b) => {
      // 공지사항이 최우선
      if (a.isNotice && !b.isNotice) return -1;
      if (!a.isNotice && b.isNotice) return 1;

      // 공지사항이 아닌 경우, Pinned 우선
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;

      // 둘 다 동일한 경우 원래 순서 유지
      return 0;
    });
  }, [actualPosts, formatDate]);

  // 컬럼 헬퍼 생성
  const columnHelper = createColumnHelper<TableItem>();

  // widgetConfig 기반 동적 컬럼 생성
  const columns = useMemo<ColumnDef<TableItem, unknown>[]>(() => {
    const cols: ColumnDef<TableItem, unknown>[] = [];
    // 더미데이터를 사용하는지 확인 (CMS 프리뷰 모드 - actualPosts가 undefined인 경우)
    const isMockData = actualPosts === undefined;

    // 번호 컬럼
    if (widgetConfig.columns.showNumber) {
      cols.push(
        columnHelper.display({
          id: "number",
          header: "번호",
          cell: info => {
            const item = info.row.original;

            // isNotice 또는 isPinned이면 "공지" 뱃지
            if (item.isNotice || item.isPinned) {
              return <NoticeLabel>공지</NoticeLabel>;
            }

            // 일반 게시글은 번호 계산
            const { totalCount = 0, currentPage = 1 } = paginationData || {};
            const limit = 10;
            const rowIndex = info.row.index;

            // 현재 row보다 앞에 있는 공지/pinned 개수 세기
            const noticeCountBefore = tableData
              .slice(0, rowIndex)
              .filter(item => item.isNotice || item.isPinned).length;

            // 공지 제외한 실제 index
            const actualIndex = rowIndex - noticeCountBefore;

            // 번호 계산
            const number =
              totalCount - ((currentPage - 1) * limit + actualIndex);
            return number > 0 ? <NoticeLabel>{number}</NoticeLabel> : "-";
          },
          size: 20,
          meta: {
            headerSort: widgetConfig.sorting.enableSortByNumber,
            headerAlign: "left",
            enableSorting: widgetConfig.sorting.enableSortByNumber,
          },
        }),
      );
    }

    // 카테고리 컬럼
    if (widgetConfig.columns.showCategory) {
      cols.push(
        columnHelper.accessor("category", {
          header: "유형",
          cell: info => {
            const value = info.getValue();
            return value ? <CategoryBadge>{String(value)}</CategoryBadge> : "-";
          },
          size: 30,
          meta: {
            headerSort: widgetConfig.sorting.enableSortByCategory,
            headerAlign: "center",
            enableSorting: widgetConfig.sorting.enableSortByCategory,
          },
        }),
      );
    }

    // 제목 컬럼 (필수)
    cols.push(
      columnHelper.accessor("title", {
        header: "제목",
        cell: info => {
          const item = info.row.original;
          const title = info.getValue();

          // NEW 뱃지 표시 여부 체크 (CMS 프리뷰에서는 widgetConfig만, 실제 뷰어에서는 boardConfig 우선)
          const showNewBadge =
            item.isNew === "Y" &&
            (isMockData ||
              boardConfig?.boardNewPostConfig?.useNewPostFeature === "Y");

          return (
            <TitleWithBadge>
              {showNewBadge && <NewBadge>N</NewBadge>}
              <TitleText $isNotice={item.isNotice}>{String(title)}</TitleText>
              {item.attachments && item.attachments.length > 0 && (
                <AttachmentIndicator>
                  <Paperclip size={14} />
                </AttachmentIndicator>
              )}
            </TitleWithBadge>
          );
        },
        size: 550,
        meta: {
          headerSort: widgetConfig.sorting.enableSortByTitle,
          headerAlign: "left",
          enableSorting: widgetConfig.sorting.enableSortByTitle,
        },
      }),
    );

    // 상태 컬럼 (게시물 상태 기능 사용 시)
    // 실제 데이터: boardConfig 조건 체크, 더미데이터: widgetConfig만 체크
    if (
      widgetConfig.columns.showStatus &&
      (isMockData || boardConfig?.boardPostStatusConfig?.usePostStatus === "Y")
    ) {
      cols.push(
        columnHelper.accessor("status", {
          header: "상태",
          cell: info => {
            const value = info.getValue();
            return value ? <StatusBadge>{String(value)}</StatusBadge> : "-";
          },
          size: 40,
          meta: {
            headerSort: false,
            headerAlign: "center",
            enableSorting: false,
          },
        }),
      );
    }

    // 평점 컬럼 (별점 기능 사용 시)
    // 실제 데이터: boardConfig 조건 체크, 더미데이터: widgetConfig만 체크
    if (
      widgetConfig.columns.showRating &&
      (isMockData || boardConfig?.boardRatingConfig?.useRatingFeature === "Y")
    ) {
      cols.push(
        columnHelper.accessor("rating", {
          header: "평점",
          cell: info => {
            const value = info.getValue();
            return value !== null && value !== undefined ? String(value) : "-";
          },
          size: 20,
          meta: {
            headerSort: false,
            headerAlign: "center",
            enableSorting: false,
          },
        }),
      );
    }

    // 연관 상품 수 컬럼 (상품 지정 기능 사용 시)
    // if (boardConfig?.boardRelationProductConfig?.usePostProduct === "Y") {
    //   cols.push(
    //     columnHelper.accessor("relationProductCount", {
    //       header: "상품",
    //       cell: info => {
    //         const value = info.getValue() as number | undefined;
    //         return value !== undefined && value !== null && value > 0
    //           ? String(value)
    //           : "-";
    //       },
    //       size: 15,
    //       meta: {
    //         headerSort: false,
    //         headerAlign: "center",
    //         enableSorting: false,
    //       },
    //     }),
    //   );
    // }

    // 작성자 컬럼 (widgetConfig와 boardConfig 둘 다 허용해야 표시)
    if (widgetConfig.columns.showAuthor && fields.showAuthor) {
      cols.push(
        columnHelper.accessor("author", {
          header: "작성자",
          cell: info => {
            const item = info.row.original;
            // 관리자인 경우 뱃지 표시
            if (item.isAdmin) {
              // return <AdminBadge>관리자</AdminBadge>;
              return <AuthorText>관리자</AuthorText>;
            }
            const authorValue = info.getValue() as string | undefined;
            return <AuthorText>{authorValue || "-"}</AuthorText>;
          },
          size: 50,
          meta: {
            headerSort: widgetConfig.sorting.enableSortByAuthor,
            headerAlign: "center",
            enableSorting: widgetConfig.sorting.enableSortByAuthor,
          },
        }),
      );
    }
    // 댓글 수 컬럼 (댓글 기능 사용 시)
    // 실제 데이터: boardConfig 조건 체크, 더미데이터: widgetConfig만 체크
    if (
      widgetConfig.columns.showCommentCount &&
      (isMockData ||
        boardConfig?.boardAuthConfig?.commentConfig?.useComment === "Y")
    ) {
      cols.push(
        columnHelper.accessor("commentCount", {
          header: "댓글수",
          cell: info => info.getValue() || 0,
          size: 15,
          meta: {
            headerAlign: "center",
            // headerSort: false,
            // enableSorting: false,
          },
        }),
      );
    }

    // 작성일 컬럼 (widgetConfig와 boardConfig 둘 다 허용해야 표시)
    if (widgetConfig.columns.showDate && fields.showDate) {
      cols.push(
        columnHelper.accessor("date", {
          header: "작성일",
          cell: info => info.getValue(),
          size: 50,
          meta: {
            headerSort: widgetConfig.sorting.enableSortByDate,
            headerAlign: "center",
            enableSorting: widgetConfig.sorting.enableSortByDate,
          },
        }),
      );
    }

    // 문의상태 컬럼 (댓글 권한이 관리자일 때만 표시 - 1:1 문의 게시판 모드)
    // CMS 프리뷰, 실제 뷰어 모두: boardConfig가 inquiry 모드(댓글 사용Y + 권한 ADMIN)일 때만 표시
    // (inquiry 모드가 아닌 게시판에서는 문의상태 컬럼이 의미 없음)
    const commentConfig = boardConfig?.boardAuthConfig?.commentConfig;
    const isInquiryMode =
      commentConfig?.useComment === "Y" &&
      commentConfig?.commentWritePermission === "ADMIN";
    if (widgetConfig.columns.showInquiryStatus && isInquiryMode) {
      cols.push(
        columnHelper.display({
          id: "inquiryStatus",
          header: "문의상태",
          cell: info => {
            const item = info.row.original;
            const commentCount = item.commentCount || 0;
            if (commentCount === 0) {
              return <InquiryStatusPending>답변전</InquiryStatusPending>;
            }
            return <InquiryStatusCompleted>답변완료</InquiryStatusCompleted>;
          },
          size: 40,
          meta: {
            headerAlign: "center",
            enableSorting: false,
          },
        }),
      );
    }

    // 조회수 컬럼 (widgetConfig 체크)
    // CMS 프리뷰: widgetConfig만 체크, 실제 뷰어: boardConfig.useViewCount도 체크
    if (
      widgetConfig.columns.showViews &&
      (isMockData || boardConfig?.useViewCount === "Y")
    ) {
      cols.push(
        columnHelper.accessor("views", {
          header: "조회",
          cell: info => info.getValue()?.toLocaleString(),
          size: 10,
          meta: {
            headerSort: widgetConfig.sorting.enableSortByViews,
            headerAlign: "center",
            enableSorting: widgetConfig.sorting.enableSortByViews,
          },
        }),
      );
    }

    return cols;
  }, [
    widgetConfig.columns,
    widgetConfig.sorting,
    columnHelper,
    fields,
    paginationData,
    actualPosts,
    tableData,
    // boardConfig?.boardAuthConfig?.commentConfig?.useComment,
    // boardConfig?.boardAuthConfig?.commentConfig?.commentWritePermission,
    boardConfig?.boardNewPostConfig?.useNewPostFeature,
    boardConfig?.boardPostStatusConfig?.usePostStatus,
    boardConfig?.boardRatingConfig?.useRatingFeature,
    boardConfig?.boardAuthConfig?.commentConfig,
    boardConfig?.useViewCount,
    // boardConfig?.boardRelationProductConfig?.usePostProduct,
  ]);

  // 해시태그 클릭 핸들러
  const handleHashtagClick = useCallback(
    (tag: string) => {
      setHashtag(tag);
    },
    [setHashtag],
  );

  // FilterBar 컴포넌트 레퍼런스
  const FilterBar = (
    <TemplateFilterBar
      useFilters={widgetConfig.useFilters}
      useSearchButton={widgetConfig.useSearchButton}
      useSortFilter={widgetConfig.useSortFilter}
      useDateFilter={widgetConfig.useDateFilter}
      searchTypeOptions={searchTypeOptions}
      periodOptions={periodOptions}
      usePeriodFilter={usePeriodFilter}
      searchType={searchType}
      searchValue={searchValue}
      sortBy={sortBy}
      periodStatus={periodStatus}
      startDate={startDate}
      endDate={endDate}
      setSearchType={setSearchType}
      setSearchValue={setSearchValue}
      setSortBy={setSortBy}
      setPeriodStatus={setPeriodStatus}
      setStartDate={setStartDate}
      setEndDate={setEndDate}
      handleReset={handleReset}
      useCreateButton={(widgetConfig as any).useCreateButton}
      createButtonText={(widgetConfig as any).createButtonText}
      onCreatePost={(widgetConfig as any).onCreatePost}
    />
  );

  return (
    <Container>
      {widgetConfig.useTitle && widgetConfig.title && (
        <TitleHeader title={widgetConfig.title} />
      )}
      {/* 기간 탭 - CMS 프리뷰에서는 widgetConfig만, 실제 뷰어에서는 boardConfig 우선 */}
      {widgetConfig.usePeriodTabs &&
        (posts === undefined ||
          boardConfig?.boardPostPeriodConfig?.usePostPeriod === "Y") &&
        periodTabs.length > 0 &&
        (widgetConfig.periodTabStyle === "button" ? (
          <ButtonTab
            tabs={periodTabs}
            activeTab={periodStatus}
            onTabChange={handlePeriodTabChange}
          />
        ) : (
          <TabHeader
            tabs={periodTabs}
            activeTab={periodStatus}
            onTabChange={handlePeriodTabChange}
            variant="text"
          />
        ))}
      {widgetConfig.useTabs &&
        tabs &&
        tabs.length > 0 &&
        (widgetConfig.tabStyle === "button" ? (
          <ButtonTab
            tabs={tabs}
            activeTab={activeTab}
            onTabChange={handleTabChange}
          />
        ) : (
          <TabHeader
            tabs={tabs}
            activeTab={activeTab}
            onTabChange={handleTabChange}
            variant="text"
          />
        ))}
      {/* 필터 영역 - 상단 배치 (기본값) */}
      {(!widgetConfig.filterBarPosition ||
        widgetConfig.filterBarPosition === "top") &&
        FilterBar}
      {/* 해시태그 필터 - 탭과 default 필터 아래 배치 */}
      <HashtagFilter
        tags={tags || []}
        activeTag={hashtag}
        onTagClick={handleHashtagClick}
      />

      <DataTable
        columns={columns}
        data={tableData}
        selectable={widgetConfig.tableFeatures.enableRowSelection}
        showColumnVisibility={
          widgetConfig.tableFeatures.enableColumnVisibilityToggle
        }
        enableColumnDnd={widgetConfig.tableFeatures.enableColumnReorder}
        enableFullscreen={widgetConfig.tableFeatures.enableFullscreen}
        enableScroll={widgetConfig.tableFeatures.enableScroll}
        maxHeight={`${widgetConfig.tableFeatures.maxHeight}px`}
        enableVirtualization={widgetConfig.tableFeatures.enableVirtualization}
        tableType={widgetConfig.tableFeatures.tableType}
        dropdownColumn={
          widgetConfig.tableFeatures.dropdownColumn as keyof TableItem
        }
        onRowClick={
          widgetConfig.tableFeatures.enableRowClick && actualPosts
            ? (rowData: TableItem) => {
                // DataTable에서 row.original을 직접 전달하므로 rowData.id로 접근
                const postUID = rowData.id;
                if (widgetUID && postUID) {
                  navigate(`/widget-viewer/${widgetUID}/post/${postUID}`);
                }
              }
            : undefined
        }
        // 샘플 뷰어 모드에서는 제공x
        enableRowDnd={false}
      />
      {/* 필터 영역 - 하단 배치 */}
      {widgetConfig.filterBarPosition === "bottom" && FilterBar}
    </Container>
  );
};

export default TableTemplate;

const Container = styled.div`
  width: 100%;
  .table-border {
    border-top: 1px solid #111111;

    [data-client="kts"] & {
      margin: 0 -16px;
    }
  }
  [data-client="kts"] & {
    padding: 0 16px;
  }
`;

const NoticeLabel = styled.span`
  display: inline-block;
  /* padding: 0.4rem 0.8rem; */
  font-size: 1.4rem;
  font-weight: 400;
  color: #6e6e6e;
  /* color: var(--primaryColor); */
  /* background-color: #fee; */
  /* border-radius: 4px; */
`;

const CategoryBadge = styled.span`
  display: inline-block;
  /* padding: 0.4rem 1rem; */
  font-size: 1.4rem;
  font-weight: 600;
  color: #666;
  /* background-color: #f0f0f0; */
  border-radius: 4px;
`;

const TitleWithBadge = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 0.6rem;
`;

const AttachmentIndicator = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 0.2rem;
  color: #666;
  font-size: 1.2rem;
  margin-top: 0.3rem;
`;

const NewBadge = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.2rem 0.5rem;
  font-size: 1rem;
  font-weight: 700;
  color: #fff;
  background-color: var(--primaryColor);
  border-radius: 3px;
  line-height: 1;
  margin-top: 0.4rem;
`;

const TitleText = styled.span<{ $isNotice?: boolean }>`
  color: #000;
  font-size: 1.4rem;
  font-weight: ${props => (props.$isNotice ? "700" : "500")};
  white-space: normal;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
`;

const StatusBadge = styled.span`
  display: inline-block;
  padding: 0.4rem 1rem;
  font-size: 1.2rem;
  font-weight: 600;
  color: #666;
  background-color: #f0f0f0;
  border-radius: 4px;
`;

// const AdminBadge = styled.span`
//   display: inline-block;
//   padding: 0.4rem 0.8rem;
//   font-size: 1.2rem;
//   font-weight: 700;
//   color: #fff;
//   background-color: var(--primaryColor);
//   border-radius: 4px;
// `;

const AuthorText = styled.span`
  font-size: 1.4rem;
  display: inline-block;
  max-width: 10ch;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const InquiryStatusPending = styled.span`
  display: inline-block;
  font-size: 1.4rem;
  font-weight: 500;
  color: #000;
`;

const InquiryStatusCompleted = styled.span`
  display: inline-block;
  font-size: 1.4rem;
  font-weight: 500;
  color: var(--primaryColor);
`;
