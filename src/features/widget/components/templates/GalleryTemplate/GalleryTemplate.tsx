import { useMemo, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import styled from "styled-components";
import dayjs from "dayjs";
import { useTemplateFilters } from "@/features/widget/hooks/useTemplateFilters";
import { useWidgetConfigStore } from "@/shared/stores/widgetConfigStore";
import { useAuthStore } from "@/shared/stores/authStore";
import { EmptyState } from "@/shared/components/error/ErrorDisplay";
import type { Post } from "@/features/post/api/post.model";
import type { Board } from "@/features/board";
import { TitleHeader, TabHeader } from "../../presets/headers";
import { TemplateFilterBar, HashtagFilter } from "../../presets/filters";
import { UnifiedCard } from "../../presets/cards/UnifiedCard";

import { defaultGalleryConfig, type GalleryConfig } from "./gallery.config";
import { ButtonTab } from "./components/ButtonTab";
import { mockGalleryItems } from "./gallery.const";
import type { FilterParams } from "../TableTemplate/TableTemplate";

interface GalleryTemplateProps {
  widgetConfig?: Partial<GalleryConfig>;
  posts?: Post[]; // 게시글 데이터

  onFilterChange?: (filters: FilterParams) => void;
  initialFilters?: FilterParams; // 부모로부터 전달받은 초기 필터 상태
  tags?: string[]; // 해시태그 목록
  boardConfig?: Board | null; // CMS 프리뷰에서 직접 전달받는 boardConfig
}

const GalleryTemplate = ({
  widgetConfig: customWidgetConfig,
  posts,

  onFilterChange,
  initialFilters: initialFiltersProp,
  tags,
  boardConfig: boardConfigProp,
}: GalleryTemplateProps) => {
  // 전달받은 widgetConfig와 기본값 병합
  const widgetConfig = { ...defaultGalleryConfig, ...customWidgetConfig };
  const navigate = useNavigate();
  const { widgetUID } = useParams<{ widgetUID: string }>();

  const { clientId } = useAuthStore();
  const isKts = clientId === "kts";

  // boardConfig: prop으로 전달받으면 사용, 아니면 store에서 가져오기
  const storeBoardConfig = useWidgetConfigStore(state =>
    state.getBoardConfig(widgetUID || ""),
  );
  const boardConfig = boardConfigProp || storeBoardConfig;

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
    initialFilters: initialFiltersProp,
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

  // dateRange 계산 함수 (startDate/endDate 우선순위 체크)
  const getDateRange = useCallback(
    (post: any): string => {
      const hasStartDate = post.startDate;
      const hasEndDate = post.endDate;

      if (hasStartDate && hasEndDate) {
        // 둘 다 있으면: "startDate ~ endDate"
        return `${formatDate(post.startDate)} ~ ${formatDate(post.endDate)}`;
      }
      if (hasStartDate) {
        // startDate만 있으면: "startDate ~"
        return `${formatDate(post.startDate)} ~`;
      }
      if (hasEndDate) {
        // endDate만 있으면: "~ endDate"
        return `~ ${formatDate(post.endDate)}`;
      }
      // 둘 다 없으면: createdAt 사용
      return formatDate(post.createdAt);
    },
    [formatDate],
  );

  // 통합 데이터 변환 (모든 필드 포함) - useMemo로 메모이제이션
  const items = useMemo(
    () =>
      // posts가 명시적으로 전달되었는지 확인 (undefined가 아닌지)
      posts !== undefined
        ? posts.map(post => {
            // thumbnail 처리: 배열이면 첫 번째 fileUrl, 문자열이면 그대로
            const thumbnail =
              (Array.isArray(post.thumbnail) && post.thumbnail?.[0]?.fileUrl) ||
              (typeof post.thumbnail === "string" && post.thumbnail) ||
              undefined;

            // mobileThumbnail 처리: 배열이면 첫 번째 fileUrl, 문자열이면 그대로
            const mobileThumbnail =
              (Array.isArray(post.mobileThumbnail) &&
                post.mobileThumbnail?.[0]?.fileUrl) ||
              (typeof post.mobileThumbnail === "string" &&
                post.mobileThumbnail) ||
              undefined;

            return {
              postUID: post.postUID,
              thumbnail,
              mobileThumbnail,
              // 갤러리 필드
              dateRange: getDateRange(post),
              // 리뷰 필드
              category: post.category || "",
              rating: post.rating ?? null,
              content: post.content || "",
              subTitle: post.subTitle || "",
              author:
                post.memberId || post.writerName || post.user?.name || "작성자",
              date: formatDate(post.createdAt),
              // 공통
              title: post.title || "",
              isNew: post.isNew,
              isAdmin: post.isAdmin || false,
              hashtags: post.hashtags || [],
              periodStatus: post.periodStatus,
            };
          })
        : mockGalleryItems, // CMS 프리뷰에서만 더미 데이터 표시
    [posts, getDateRange, formatDate],
  );

  // gridGap 매핑
  const gridGapMap = {
    compact: "2.4rem",
    normal: "3rem",
    spacious: "4rem",
  };
  const gridGap = gridGapMap[widgetConfig.gridGap || "normal"];

  // 이미지 표시 여부 (Config 우선순위 원칙 적용)
  // CMS 프리뷰: widgetConfig만 체크
  // 실제 뷰어: boardConfig AND widgetConfig 둘 다 만족해야 표시
  const isCMSPreview = posts === undefined;
  const shouldShowImage = isCMSPreview
    ? widgetConfig.showImage
    : boardConfig?.boardThumbnailConfig?.useThumbnail === "Y" &&
      widgetConfig.showImage;

  // 탭 표시 여부 (EmptyState border 조건에 사용)
  const showPeriodTabs =
    widgetConfig.usePeriodTabs &&
    (posts === undefined ||
      boardConfig?.boardPostPeriodConfig?.usePostPeriod === "Y") &&
    periodTabs.length > 0;

  const showCategoryTabs =
    widgetConfig.useTabs &&
    (posts === undefined ||
      boardConfig?.boardPostCategoryConfig?.usePostCategory === "Y") &&
    tabs &&
    tabs.length > 0;

  // 기간 탭 또는 카테고리 탭 중 하나라도 있으면 border-top 불필요
  const showTabs = showPeriodTabs || showCategoryTabs;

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
      {/* 제목 - useTitle이 true일 때만 표시 */}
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
            equalWidth={periodTabs.length === 2}
            activeColor={isKts ? "var(--primaryColor)" : undefined}
          />
        ))}

      {/* 탭 - CMS 프리뷰에서는 widgetConfig만, 실제 뷰어에서는 boardConfig 우선 */}
      {widgetConfig.useTabs &&
        (posts === undefined ||
          boardConfig?.boardPostCategoryConfig?.usePostCategory === "Y") &&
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

      {/* 카드 그리드 또는 빈 상태 - widgetConfig 옵션으로 제어 */}
      {items.length === 0 && posts !== undefined ? (
        <EmptyState
          title="게시글이 존재하지 않습니다"
          hasTopBorder={!showTabs}
        />
      ) : (
        <Grid
          $columnsPC={widgetConfig.columnsPC}
          $columnsTablet={widgetConfig.columnsTablet}
          $columnsMobile={widgetConfig.columnsMobile}
          $gap={gridGap}
        >
          {items.map((item: any) => {
            const { postUID, ...cardData } = item;
            return (
              <UnifiedCard
                key={postUID}
                // 데이터 (모든 필드 전달, 표시 여부는 show* 옵션으로 제어)
                thumbnail={shouldShowImage ? cardData.thumbnail : undefined}
                mobileThumbnail={
                  shouldShowImage ? cardData.mobileThumbnail : undefined
                }
                badge={cardData.dateRange}
                overline={cardData.category || " "}
                rating={cardData.rating}
                title={cardData.title}
                content={cardData.content}
                subTitle={cardData.subTitle}
                author={cardData.author}
                date={cardData.date}
                isNew={cardData.isNew}
                isAdmin={cardData.isAdmin}
                // 스타일 (widgetConfig 옵션 직접 사용)
                layout="vertical"
                // imageRatio={widgetConfig.imageRatio || "4/3"}
                imageRatio={"16/9"}
                textAlign={widgetConfig.textAlign || "center"}
                // 표시 제어 (게시판 config 우선순위 적용)
                showImage={shouldShowImage}
                showBadge={widgetConfig.showBadge && !!cardData.dateRange}
                showRating={
                  widgetConfig.showRating &&
                  (posts === undefined ||
                    boardConfig?.boardRatingConfig?.useRatingFeature === "Y")
                }
                showOverline={widgetConfig.showOverline}
                showContent={widgetConfig.showDescription}
                showAuthor={widgetConfig.showAuthor}
                showDate={widgetConfig.showDate}
                badgePosition={widgetConfig.badgePosition || "top-left"}
                hashtags={
                  widgetConfig.showHashtags && cardData.hashtags?.length > 0
                    ? cardData.hashtags
                    : undefined
                }
                // 종료된 이벤트 처리
                isEnded={cardData.periodStatus === "ended"}
                // 클릭 이벤트 (종료된 이벤트는 클릭 불가)
                onClick={
                  cardData.periodStatus === "ended"
                    ? undefined
                    : () => {
                        if (widgetUID && postUID && posts) {
                          // 현재 URL에서 category 가져오기 (필터 유지용)
                          const searchParams = new URLSearchParams(
                            window.location.search,
                          );
                          const category = searchParams.get("category");

                          // category가 있으면 쿼리스트링에 포함
                          const detailUrl = category
                            ? `/widget-viewer/${widgetUID}/post/${postUID}?category=${category}`
                            : `/widget-viewer/${widgetUID}/post/${postUID}`;

                          navigate(detailUrl);
                        }
                      }
                }
              />
            );
          })}
        </Grid>
      )}

      {/* 필터 영역 - 하단 배치 */}
      {widgetConfig.filterBarPosition === "bottom" && FilterBar}
    </Container>
  );
};

export default GalleryTemplate;

const Container = styled.div`
  width: 100%;
`;

const Grid = styled.div<{
  $columnsPC: number;
  $columnsTablet: number;
  $columnsMobile: number;
  $gap: string;
}>`
  display: grid;
  grid-template-columns: repeat(${props => props.$columnsPC}, 1fr);
  gap: ${props => props.$gap};
  margin-bottom: 4rem;
  [data-client="kts"] & {
    padding: 0 16px;
  }

  @container (max-width: 1024px) {
    grid-template-columns: repeat(${props => props.$columnsTablet}, 1fr);
    gap: 2rem;
  }

  @container (max-width: 600px) {
    grid-template-columns: repeat(${props => props.$columnsMobile}, 1fr);
    gap: ${props =>
      props.$gap === "2.4rem" ? "1.6rem" : "2rem"}; /* compact 모드는 1.6rem */
    margin-bottom: 3rem;
  }
`;
