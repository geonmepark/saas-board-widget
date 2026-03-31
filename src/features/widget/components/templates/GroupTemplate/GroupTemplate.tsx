import { useMemo, useCallback, useState, useRef, useEffect } from "react";
import { useParams, useLocation } from "react-router-dom";
import styled from "styled-components";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperType } from "swiper";
import { Navigation, Scrollbar } from "swiper/modules";
import {
  ChevronLeft,
  ChevronRight,
  ChevronRight as ArrowRight,
} from "lucide-react";
import dayjs from "dayjs";
import { useWidgetConfigStore } from "@/shared/stores/widgetConfigStore";
import { useAuthStore } from "@/shared/stores/authStore";
import { EmptyState } from "@/shared/components/error/ErrorDisplay";
// import { TitleHeader } from "../../presets/headers";
import type { Post } from "@/features/post/api/post.model";
import { HashtagFilter } from "../../presets/filters";
import { UnifiedCard } from "../../presets/cards/UnifiedCard";
// import { defaultGroupConfig, type GroupConfig } from "./group.config";
import { mockGroupItems, SWIPER_CONFIG } from "./group.const";

// Swiper 스타일 import
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/scrollbar";

interface GroupTemplateProps {
  // widgetConfig?: Partial<GroupConfig>;
  posts?: Post[]; // 게시글 데이터
  tags?: string[]; // 해시태그 목록
}

const GroupTemplate = ({
  // widgetConfig: customWidgetConfig,
  posts,
  tags,
}: GroupTemplateProps) => {
  // 전달받은 widgetConfig와 기본값 병합
  // const widgetConfig = { ...defaultGroupConfig, ...customWidgetConfig };

  const { widgetUID, boardUID } = useParams<{
    widgetUID?: string;
    boardUID?: string;
  }>();
  const location = useLocation();

  // URL의 category 파라미터 (전체보기 클릭 시 특정 카테고리만 표시)
  const urlCategory = useMemo(() => {
    const searchParams = new URLSearchParams(location.search);
    const cat = searchParams.get("category") || "";
    return cat === "all" ? "" : cat;
  }, [location.search]);

  // clientId 기반 부모 페이지 URL 결정
  const { clientId } = useAuthStore();
  const PARENT_BASE_URL_MAP: Record<string, string> = {
    tirepro: import.meta.env.VITE_TIREPRO_PARENT_BASE_URL || "",
    kts: import.meta.env.VITE_KTS_PARENT_BASE_URL || "",
  };
  const parentBaseUrl =
    PARENT_BASE_URL_MAP[clientId ?? ""] ||
    import.meta.env.VITE_TIREPRO_PARENT_BASE_URL;

  // 전역 store에서 boardConfig 가져오기
  // WidgetDetail(템플릿 뷰어)에서는 항상 preview-{boardUID} 형태로 조회
  // PostListViewer(실제 뷰어)에서는 widgetUID로 조회
  const isPreviewMode = !posts; // posts가 없으면 템플릿 뷰어(미리보기)
  const configKey =
    isPreviewMode && boardUID ? `preview-${boardUID}` : widgetUID || "";
  const boardConfig = useWidgetConfigStore(state =>
    state.getBoardConfig(configKey),
  );

  // 해시태그 필터 상태
  const [selectedHashtag, setSelectedHashtag] = useState("");

  /**
   * 카테고리 추출 (항상 실제 boardConfig 사용)
   */
  const categories = useMemo(() => {
    if (
      boardConfig?.boardPostCategoryConfig?.usePostCategory === "Y" &&
      boardConfig?.boardPostCategoryConfig?.postCategoryValues
    ) {
      return boardConfig.boardPostCategoryConfig.postCategoryValues
        .filter(cat => cat && cat.value)
        .map(cat => ({
          label: cat.value,
          value: cat.value,
        }));
    }
    return [];
  }, [boardConfig]);

  /**
   * 날짜 포맷팅 헬퍼 함수
   */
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

  /**
   * dateRange 계산 함수
   */
  const getDateRange = useCallback(
    (post: any): string => {
      const hasStartDate = post.startDate;
      const hasEndDate = post.endDate;

      if (hasStartDate && hasEndDate) {
        return `${formatDate(post.startDate)} ~ ${formatDate(post.endDate)}`;
      }
      if (hasStartDate) {
        return `${formatDate(post.startDate)} ~`;
      }
      if (hasEndDate) {
        return `~ ${formatDate(post.endDate)}`;
      }
      return formatDate(post.createdAt);
    },
    [formatDate],
  );

  /**
   * 통합 데이터 변환
   */
  const transformPost = useCallback(
    (post: any) => {
      const thumbnail =
        (Array.isArray(post.thumbnail) && post.thumbnail?.[0]?.fileUrl) ||
        (typeof post.thumbnail === "string" && post.thumbnail) ||
        undefined;

      const mobileThumbnail =
        (Array.isArray(post.mobileThumbnail) &&
          post.mobileThumbnail?.[0]?.fileUrl) ||
        (typeof post.mobileThumbnail === "string" && post.mobileThumbnail) ||
        undefined;

      return {
        postUID: post.postUID,
        thumbnail,
        mobileThumbnail,
        dateRange: getDateRange(post),
        category: post.category || "",
        rating: post.rating ?? null,
        content: post.content || "",
        subTitle: post.subTitle || "",
        author: post.memberId || post.writerName || post.user?.name || "작성자",
        date: formatDate(post.createdAt),
        title: post.title || "",
        isNew: post.isNew,
        isAdmin: post.isAdmin || false,
        hashtags: post.hashtags || [],
        periodStatus: post.periodStatus,
      };
    },
    [getDateRange, formatDate],
  );

  /**
   * 카테고리별 데이터 그룹핑
   */
  const categoryGroups = useMemo(() => {
    if (!categories || categories.length === 0) return [];

    // 실제 데이터가 있는 경우 (posts가 명시적으로 전달된 경우, 빈 배열이어도 처리)
    if (posts !== undefined) {
      return categories.map(category => {
        const categoryPosts = posts
          .filter(post => post.category === category.value)
          .slice(0, 50) // limit 50
          .map(transformPost);

        return {
          category: category.label,
          categoryValue: category.value,
          items: categoryPosts,
          count: categoryPosts.length,
        };
      });
    }

    // 더미 데이터 사용 (CMS 프리뷰용 - posts가 전달되지 않은 경우)
    return categories.map(category => ({
      category: category.label,
      categoryValue: category.value,
      items: mockGroupItems.map((item, index) => ({
        ...item,
        postUID: `${category.value}-mock-${index}`,
        category: category.label,
      })),
      count: mockGroupItems.length,
    }));
  }, [categories, posts, transformPost]);

  /**
   * 해시태그 필터링 적용
   */
  const filteredCategoryGroups = useMemo(() => {
    if (!selectedHashtag) return categoryGroups;

    return categoryGroups.map(group => ({
      ...group,
      items: group.items.filter(item =>
        item.hashtags?.some((tag: string) => tag === selectedHashtag),
      ),
    }));
  }, [categoryGroups, selectedHashtag]);

  /**
   * 해시태그 클릭 핸들러
   */
  const handleHashtagClick = useCallback((tag: string) => {
    setSelectedHashtag(tag);
  }, []);

  /**
   * 전체보기 버튼 클릭 (카테고리별 리스트로 이동)
   */
  const handleViewAll = useCallback(
    (categoryValue: string) => {
      // posts가 명시적으로 전달된 경우에만 동작 (실제 뷰어 모드)
      if (posts !== undefined) {
        try {
          // clientId 기반 부모 페이지 Base URL
          const baseURL = parentBaseUrl;
          // sellkit- prefix 사용 (SDK가 파싱해서 iframe에 전달)
          const targetURL = `${baseURL}/board_list_viewer.html?sellkit-category=${categoryValue}&sellkit-path=%2Fwidget-viewer%2F25`;

          if (window.parent !== window) {
            window.parent.location.href = targetURL;
          }
        } catch (error) {
          console.error("Failed to change parent URL:", error);
        }
      }
      // CMS 프리뷰 모드: 아무 동작 안 함
    },
    [posts, parentBaseUrl],
  );

  /**
   * 게시글 클릭 (상세 페이지로 이동)
   */
  const handlePostClick = useCallback(
    (postUID: string, categoryValue: string) => {
      // posts가 명시적으로 전달된 경우에만 동작 (실제 뷰어 모드)
      if (posts !== undefined) {
        try {
          // clientId 기반 부모 페이지 Base URL
          const baseURL = parentBaseUrl;
          // 위젯 ID 25 고정 사용
          const path = encodeURIComponent(`/widget-viewer/25/post/${postUID}`);
          // 카테고리도 함께 전달 (목록으로 돌아갈 때 유지)
          const targetURL = `${baseURL}/board_detail_viewer.html?sellkit-path=${path}&sellkit-category=${categoryValue}`;

          if (window.parent !== window) {
            window.parent.location.href = targetURL;
          }
        } catch (error) {
          console.error("Failed to change parent URL:", error);
        }
      }
      // CMS 프리뷰 모드: 아무 동작 안 함
    },
    [posts, parentBaseUrl],
  );

  // 카테고리가 없으면 빈 상태 표시
  if (!categories || categories.length === 0) {
    return (
      <Container>
        <EmptyState title="카테고리가 설정되지 않았습니다" />
      </Container>
    );
  }

  return (
    <Container>
      {/* 제목 - useTitle이 true일 때만 표시 */}
      {/* {widgetConfig.useTitle && widgetConfig.title && (
        <TitleHeader title={widgetConfig.title} />
      )} */}

      {/* 해시태그 필터 */}
      {/* {widgetConfig.showHashtags && tags && tags.length > 0 && ( */}
      {tags && tags.length > 0 && (
        <HashtagFilter
          tags={tags}
          activeTag={selectedHashtag}
          onTagClick={handleHashtagClick}
        />
      )}

      {/* 카테고리별 섹션 */}
      {(urlCategory
        ? filteredCategoryGroups.filter(g => g.categoryValue === urlCategory)
        : filteredCategoryGroups
      ).map(group => (
        <CategorySection key={group.categoryValue}>
          {/* 섹션 헤더 - 슬라이드 뷰에서만 표시 */}
          {!urlCategory && (
            <SectionHeader>
              <SectionTitle>{group.category}</SectionTitle>
              <ViewAllButton
                onClick={() =>
                  group.categoryValue && handleViewAll(group.categoryValue)
                }
                $hasClick={posts !== undefined}
              >
                전체보기 <ArrowRight size={16} />
              </ViewAllButton>
            </SectionHeader>
          )}

          {group.items.length === 0 ? (
            <EmptySection>게시글이 없습니다</EmptySection>
          ) : urlCategory ? (
            // 이미지 리스트 뷰 (board_list_viewer 진입 시)
            <ImageList
              items={group.items}
              categoryValue={group.categoryValue || ""}
              onPostClick={handlePostClick}
              hasClickEvent={posts !== undefined}
            />
          ) : (
            // 슬라이드 뷰 (기본)
            <CategorySwiper
              items={group.items}
              categoryValue={group.categoryValue || ""}
              onPostClick={handlePostClick}
              hasClickEvent={posts !== undefined}
            />
          )}
        </CategorySection>
      ))}
    </Container>
  );
};

export default GroupTemplate;

/**
 * 이미지 리스트 컴포넌트 (board_list_viewer 진입 시)
 */
interface ImageListProps {
  items: any[];
  categoryValue: string;
  onPostClick: (postUID: string, categoryValue: string) => void;
  hasClickEvent: boolean;
}

const ImageList = ({
  items,
  categoryValue,
  onPostClick,
  hasClickEvent,
}: ImageListProps) => {
  return (
    <ImageListContainer>
      {items.map(item => {
        const { postUID, ...cardData } = item;
        return (
          <UnifiedCard
            key={postUID}
            // 데이터
            thumbnail={cardData.thumbnail}
            mobileThumbnail={cardData.mobileThumbnail}
            title={cardData.title}
            subTitle={cardData.subTitle}
            isNew={cardData.isNew}
            isAdmin={cardData.isAdmin}
            // 스타일
            layout="vertical"
            imageRatio="4/3"
            textAlign="center"
            // 표시 제어
            showBadge={false}
            showOverline={false}
            showRating={false}
            showContent={false}
            showSubTitle
            showAuthor={false}
            showDate={false}
            // 클릭
            onClick={
              hasClickEvent
                ? () => onPostClick(postUID, categoryValue)
                : undefined
            }
            isEnded={cardData.periodStatus === "ended"}
          />
        );
      })}
    </ImageListContainer>
  );
};

/**
 * 카테고리별 Swiper 컴포넌트
 */
interface CategorySwiperProps {
  items: any[];
  categoryValue: string;
  onPostClick: (postUID: string, categoryValue: string) => void;
  hasClickEvent: boolean;
}

const CategorySwiper = ({
  items,
  categoryValue,
  onPostClick,
  hasClickEvent,
}: CategorySwiperProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [swiperInstance, setSwiperInstance] = useState<SwiperType | null>(null);
  const [isBeginning, setIsBeginning] = useState(true);
  const [isEnd, setIsEnd] = useState(false);
  const [needsNavigation, setNeedsNavigation] = useState(false);
  const [containerWidth, setContainerWidth] = useState(0);

  // Container 너비 감지 (Container Query 대응)
  useEffect(() => {
    if (!containerRef.current) return undefined;

    const resizeObserver = new ResizeObserver(entries => {
      if (entries.length > 0) {
        setContainerWidth(entries[0].contentRect.width);
      }
    });

    resizeObserver.observe(containerRef.current);
    return () => resizeObserver.disconnect();
  }, []);

  // Container 너비에 따라 slidesPerView 계산
  const slidesPerView = useMemo(() => {
    if (containerWidth === 0) return SWIPER_CONFIG.slidesPerView.pc;
    if (containerWidth < 768) return SWIPER_CONFIG.slidesPerView.mobile;
    if (containerWidth < 1024) return SWIPER_CONFIG.slidesPerView.tablet;
    return SWIPER_CONFIG.slidesPerView.pc;
  }, [containerWidth]);

  const spaceBetween = useMemo(() => {
    if (containerWidth === 0) return SWIPER_CONFIG.spaceBetween.pc;
    if (containerWidth < 768) return SWIPER_CONFIG.spaceBetween.mobile;
    if (containerWidth < 1024) return SWIPER_CONFIG.spaceBetween.tablet;
    return SWIPER_CONFIG.spaceBetween.pc;
  }, [containerWidth]);

  const handlePrev = () => {
    swiperInstance?.slidePrev();
  };

  const handleNext = () => {
    swiperInstance?.slideNext();
  };

  const updateNavigation = (swiper: SwiperType) => {
    setIsBeginning(swiper.isBeginning);
    setIsEnd(swiper.isEnd);
    // 네비게이션 필요 여부 체크
    setNeedsNavigation(
      swiper.slides.length > Number(swiper.params.slidesPerView ?? 0),
    );
  };

  return (
    <SwiperContainer ref={containerRef}>
      {needsNavigation && (
        <NavButton
          onClick={handlePrev}
          className="swiper-nav-prev"
          disabled={isBeginning}
          $position="left"
        >
          <ChevronLeft size={24} />
        </NavButton>
      )}
      <Swiper
        modules={[Navigation, Scrollbar]}
        spaceBetween={spaceBetween}
        slidesPerView={slidesPerView}
        onSwiper={swiper => {
          setSwiperInstance(swiper);
          updateNavigation(swiper);
        }}
        onSlideChange={swiper => updateNavigation(swiper)}
        onResize={swiper => updateNavigation(swiper)}
        scrollbar={{ draggable: true }}
      >
        {items.map(item => {
          const { postUID, ...cardData } = item;
          return (
            <SwiperSlide key={postUID}>
              <UnifiedCard
                // 데이터
                thumbnail={cardData.thumbnail}
                mobileThumbnail={cardData.mobileThumbnail}
                badge={cardData.dateRange}
                overline={cardData.category}
                rating={cardData.rating}
                title={cardData.title}
                content={cardData.content}
                subTitle={cardData.subTitle}
                author={cardData.author}
                date={cardData.date}
                isNew={cardData.isNew}
                isAdmin={cardData.isAdmin}
                hashtags={cardData.hashtags}
                // 스타일
                layout="vertical"
                imageRatio="4/3"
                textAlign="left"
                // 표시 제어
                showBadge={false}
                showOverline={false}
                showRating={false}
                showContent={false}
                showSubTitle
                showAuthor={false}
                showDate={false}
                badgePosition="top-left"
                // 클릭 이벤트
                onClick={
                  hasClickEvent
                    ? () => onPostClick(postUID, categoryValue)
                    : undefined
                }
                isEnded={cardData.periodStatus === "ended"}
              />
            </SwiperSlide>
          );
        })}
      </Swiper>
      {needsNavigation && (
        <NavButton
          onClick={handleNext}
          className="swiper-nav-next"
          disabled={isEnd}
          $position="right"
        >
          <ChevronRight size={24} />
        </NavButton>
      )}
    </SwiperContainer>
  );
};

// Styled Components
const Container = styled.div`
  width: 100%;
  container-type: inline-size;
  container-name: group-template;
`;

const CategorySection = styled.section`
  &:not(:last-of-type) {
    margin-bottom: 4.8rem;
    @container (max-width: 768px) {
      margin-bottom: 3.6rem;
    }
  }
  /* margin-bottom: 4.8rem;

  @container (max-width: 768px) {
    margin-bottom: 3.6rem;
  } */
`;

const SectionHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  padding: 0 16px;

  @container (max-width: 768px) {
    margin-bottom: 1.6rem;
  }
`;

const SectionTitle = styled.h2`
  font-size: 2rem;
  font-weight: 700;
  color: var(--gray-900);
  display: flex;
  align-items: center;
  gap: 0.8rem;

  @container (max-width: 768px) {
    font-size: 1.8rem;
  }
`;

const ViewAllButton = styled.button<{ $hasClick: boolean }>`
  display: flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 1.4rem;
  font-weight: 500;
  color: var(--gray-700);
  background: none;
  border: none;
  cursor: ${props => (props.$hasClick ? "pointer" : "default")};
  padding: 0.4rem 0.8rem;
  border-radius: 4px;
  transition: all 0.2s ease;

  ${props =>
    props.$hasClick &&
    `
    &:hover {
      color: var(--primaryColor);
      background-color: var(--gray-100);
    }
  `}

  svg {
    transition: transform 0.2s ease;
  }

  ${props =>
    props.$hasClick &&
    `
    &:hover svg {
      transform: translateX(2px);
    }
  `}

  @container (max-width: 768px) {
    font-size: 1.3rem;
  }
`;

const ImageListContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4rem;
  padding: 0 16px;
`;

const SwiperContainer = styled.div`
  position: relative;
  padding: 0 4.8rem;

  @container (max-width: 768px) {
    padding: 0 3.2rem;
  }

  .swiper {
    overflow: visible;
  }

  .swiper-scrollbar {
    bottom: 0.5rem;
    left: 0;
    width: 100%;
    height: 4px;
    background-color: var(--gray-200);
  }

  .swiper-scrollbar-drag {
    background-color: var(--primaryColor);
  }
`;

const NavButton = styled.button<{ $position: "left" | "right" }>`
  position: absolute;
  top: 50%;
  ${props => (props.$position === "left" ? "left: 0;" : "right: 0;")}
  transform: translateY(-50%);
  z-index: 10;
  width: 4rem;
  height: 4rem;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: white;
  border: 1px solid var(--gray-300);
  border-radius: 50%;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);

  &:hover:not(:disabled) {
    background-color: var(--primaryColor);
    border-color: var(--primaryColor);
    color: white;
  }

  &:disabled {
    opacity: 0.3;
    cursor: not-allowed;
  }

  @container (max-width: 768px) {
    width: 3.2rem;
    height: 3.2rem;

    svg {
      width: 20px;
      height: 20px;
    }
  }
`;

const EmptySection = styled.div`
  padding: 8rem;
  text-align: center;
  color: var(--gray-500);
  font-size: 1.4rem;
  background-color: var(--gray-50);
  border-radius: 8px;
`;
