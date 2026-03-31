import { useMemo, useCallback, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import styled from "styled-components";
import TrophySvg from "@/assets/icons/trophyIcon.svg?react";
import ImportSvg from "@/assets/icons/importIcon.svg?react";
import HeartSvg from "@/assets/icons/heartIcon.svg?react";
import ViewCountSvg from "@/assets/icons/viewCountIcon.svg?react";
import dayjs from "dayjs";
import { useWidgetConfigStore } from "@/shared/stores/widgetConfigStore";
import type { Post } from "@/features/post/api/post.model";
import { DefaultSelect } from "@sellkit/shared_ui";
import { Plus } from "lucide-react";
import { Flex } from "@radix-ui/themes";
import { mockCommunityItems } from "./community.const";
import {
  type CommunityConfig,
  defaultCommunityConfig,
} from "./community.config";

interface CommunityTemplateProps {
  posts?: Post[];
  widgetConfig?: Partial<CommunityConfig>;
}

const CommunityTemplate = ({ posts, widgetConfig }: CommunityTemplateProps) => {
  const navigate = useNavigate();
  const { widgetUID, boardUID } = useParams<{
    widgetUID?: string;
    boardUID?: string;
  }>();

  // widgetConfig와 defaultConfig 병합
  const config: CommunityConfig = {
    ...defaultCommunityConfig,
    ...widgetConfig,
  };

  // 전역 store에서 boardConfig 가져오기
  const isPreviewMode = !posts;
  const configKey =
    isPreviewMode && boardUID ? `preview-${boardUID}` : widgetUID || "";
  const boardConfig = useWidgetConfigStore(state =>
    state.getBoardConfig(configKey),
  );

  // 1:1 문의 모드 여부 (관리자만 답변 가능한 게시판)
  const isInquiryMode =
    boardConfig?.boardAuthConfig?.commentConfig?.commentWritePermission ===
    "ADMIN";

  // 카테고리 필터 상태
  const [selectedCategory, setSelectedCategory] = useState<string>("");

  /**
   * 카테고리 목록 추출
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
   * 날짜 포맷팅
   */
  const formatDate = useCallback(
    (dateString: string | null | undefined): string => {
      if (!dateString) return "";
      try {
        return dayjs(dateString).format("YYYY.MM.DD");
      } catch {
        return "";
      }
    },
    [],
  );

  /**
   * Post → 커뮤니티 아이템 변환
   */
  const transformPost = useCallback(
    (post: Post, _index: number) => {
      const thumbnail =
        (Array.isArray(post.thumbnail) &&
          (post.thumbnail as any)?.[0]?.fileUrl) ||
        (typeof post.thumbnail === "string" && post.thumbnail) ||
        undefined;

      return {
        postUID: String(post.postUID),
        title: post.title || "",
        category: post.category || "",
        thumbnail,
        author:
          post.memberId || post.writerName || (post as any)?.name || "작성자",
        date: formatDate(post.createdAt),
        likeCount: (post as any).likeCount ?? 0,
        viewCount: post.viewCount ?? 0,
        commentCount: post.commentCount ?? 0,
        manageStatus: (post as any).manageStatus ?? null,
        isAdmin: post.isAdmin || false,
      };
    },
    [formatDate],
  );

  /**
   * 데이터 소스 결정 (실제 데이터 vs 목 데이터)
   */
  const items = useMemo(() => {
    if (posts !== undefined) {
      return posts.map((post, index) => transformPost(post, index));
    }
    return mockCommunityItems;
  }, [posts, transformPost]);

  /**
   * 카테고리 필터 적용
   */
  const filteredItems = useMemo(() => {
    if (!selectedCategory) return items;
    return items.filter(item => item.category === selectedCategory);
  }, [items, selectedCategory]);

  /**
   * 카테고리 선택 핸들러
   */
  const handleCategorySelect = useCallback((category: string) => {
    setSelectedCategory(category);
  }, []);

  /**
   * 게시글 클릭 핸들러 (상세 페이지로 이동)
   */
  const handlePostClick = useCallback(
    (postUID: string) => {
      // posts가 명시적으로 전달된 경우에만 동작 (실제 뷰어 모드)
      if (posts !== undefined && widgetUID && postUID) {
        navigate(`/widget-viewer/${widgetUID}/post/${postUID}`);
      }
    },
    [posts, widgetUID, navigate],
  );

  // 게시판 config에서 카테고리 사용 여부
  const useCategoryFilter =
    boardConfig?.boardPostCategoryConfig?.usePostCategory === "Y" &&
    categories.length > 0;

  // 드롭다운에 표시할 카테고리 목록 (전체 옵션 포함)
  const filterCategories = useMemo(() => {
    if (!useCategoryFilter) return [];
    const allOption = { label: "전체", value: "" };
    return [allOption, ...categories];
  }, [useCategoryFilter, categories]);

  // 글쓰기 버튼 표시 여부 (config 설정 AND 런타임 권한)
  const canShowCreateButton =
    config.showCreateButton &&
    ((widgetConfig as any)?.useCreateButton ?? isPreviewMode);
  const onCreatePost = (widgetConfig as any)?.onCreatePost;
  const createButtonText = (widgetConfig as any)?.createButtonText ?? "글쓰기";

  return (
    <Container>
      {/* 상단: 전체 카운트 + 카테고리 필터 + 글쓰기 버튼 */}
      <ListHeader>
        <ListHeaderLeft>
          {config.showTotalCount && (
            <TotalCount>
              전체 <CountNumber>{filteredItems.length}</CountNumber>개
            </TotalCount>
          )}
          {useCategoryFilter && (
            <DropdownWrapper>
              <DefaultSelect
                labelKey="label"
                listData={filterCategories}
                valueKey="value"
                value={selectedCategory}
                onChange={(option: any) =>
                  handleCategorySelect(option?.value || "")
                }
                styles={{
                  control: base => ({
                    ...base,
                    border: "none",
                    boxShadow: "none",
                    width: "fit-content",
                  }),
                  menu: base => ({
                    ...base,
                    minWidth: "max-content",
                    width: "auto",
                  }),
                }}
                placeholder="전체"
              />
            </DropdownWrapper>
          )}
        </ListHeaderLeft>

        {canShowCreateButton && (
          <CreateButton onClick={onCreatePost}>
            <Plus size={14} strokeWidth={2.5} />
            {createButtonText}
          </CreateButton>
        )}
      </ListHeader>

      {/* 게시글 리스트 */}
      <PostList>
        {filteredItems.map(item => (
          <PostItem
            key={item.postUID}
            onClick={() => handlePostClick(item.postUID)}
            $clickable={posts !== undefined}
            $isPopular={item.manageStatus === "베스트"}
          >
            {/* 왼쪽: 콘텐츠 영역 */}
            <PostLeftContent>
              {/* 트로피 + 카테고리 배지 + 답변상태 뱃지 */}
              <PostItemHeader>
                {config.showPopularBadge && item.manageStatus === "베스트" && (
                  <TrophyIcon>
                    <TrophySvg width={21} height={21} />
                  </TrophyIcon>
                )}
                {config.showBadge && item.category && (
                  <CategoryBadge>{item.category}</CategoryBadge>
                )}
                {config.commentDisplayMode === "status" && (
                  <StatusBadge $answered={item.commentCount >= 1}>
                    {item.commentCount >= 1 ? "답변완료" : "미답변"}
                  </StatusBadge>
                )}
              </PostItemHeader>

              <PostTitle>{item.title}</PostTitle>

              <PostMeta>
                <Flex
                  align={"center"}
                  gap={"0.6rem"}
                  justify={
                    config.metaLayout === "space-between" ? "between" : "start"
                  }
                  style={{ width: "100%" }}
                >
                  {config.showAuthor && <MetaItem>{item.author}</MetaItem>}
                  {config.showDate && <MetaItem>{item.date}</MetaItem>}
                </Flex>
                {(config.showLikeCount || config.showViewCount) && (
                  <Flex align={"center"} gap={"0.6rem"}>
                    {config.showLikeCount && (
                      <MetaIconItem>
                        <HeartSvg width={14} height={14} />
                        {item.likeCount}
                      </MetaIconItem>
                    )}
                    {config.showViewCount && (
                      <MetaIconItem>
                        <ViewCountSvg width={14} height={14} />
                        {item.viewCount}
                      </MetaIconItem>
                    )}
                  </Flex>
                )}
              </PostMeta>
            </PostLeftContent>

            {/* 오른쪽: 썸네일 + 댓글 박스 */}
            <PostRightSection>
              {config.showThumbnail && item.thumbnail && (
                <PostThumbnail>
                  <img src={item.thumbnail} alt="" />
                </PostThumbnail>
              )}
              {config.commentDisplayMode === "count" && (
                <CommentCountBadge>
                  <CommentNumber>{item.commentCount}</CommentNumber>
                  <CommentLabel>{isInquiryMode ? "답글" : "댓글"}</CommentLabel>
                </CommentCountBadge>
              )}
            </PostRightSection>
          </PostItem>
        ))}
      </PostList>

      {filteredItems.length === 0 && (
        <EmptyState>
          <EmptyIcon>
            <ImportSvg width={24} height={24} />
          </EmptyIcon>
          <EmptyText>게시글이 존재하지 않습니다.</EmptyText>
        </EmptyState>
      )}
    </Container>
  );
};

export default CommunityTemplate;

// =====================
// Styled Components
// =====================

const Container = styled.div`
  width: 100%;
  container-type: inline-size;
  container-name: community-template;
  padding: 0 16px;
  font-family: auto;
`;

const ListHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.6rem 0;
  border-bottom: 2px solid var(--gray-900);
`;

const ListHeaderLeft = styled.div`
  display: flex;
  align-items: center;
  gap: 0.8rem;
  flex: 1;
  justify-content: space-between;
`;

const TotalCount = styled.span`
  font-size: 1.4rem;
  color: var(--gray-700);
`;

const CreateButton = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.7rem 1.4rem;
  font-size: 1.3rem;
  font-weight: 600;
  color: #fff;
  background-color: #ef4444;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  white-space: nowrap;
  flex-shrink: 0;
  transition: background-color 0.15s ease;

  &:hover {
    background-color: #dc2626;
  }
`;

const CountNumber = styled.span`
  font-weight: 700;
  color: #ef4444;
`;

const DropdownWrapper = styled.div`
  position: relative;
`;

// const DropdownButton = styled.button<{ $isOpen: boolean }>`
//   display: flex;
//   align-items: center;
//   gap: 0.4rem;
//   padding: 0.6rem 1.2rem;
//   font-size: 1.3rem;
//   color: var(--gray-700);
//   background: white;
//   border: 1px solid var(--gray-300);
//   border-radius: 4px;
//   cursor: pointer;
//   transition: all 0.2s ease;

//   svg {
//     transition: transform 0.2s ease;
//     transform: ${props => (props.$isOpen ? "rotate(180deg)" : "rotate(0)")};
//   }

//   &:hover {
//     border-color: var(--gray-500);
//   }
// `;

// const DropdownMenu = styled.div`
//   position: absolute;
//   top: calc(100% + 4px);
//   right: 0;
//   min-width: 160px;
//   background: white;
//   border: 1px solid var(--gray-200);
//   border-radius: 8px;
//   box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
//   z-index: 10;
//   overflow: hidden;
// `;

// const DropdownItem = styled.button<{ $isActive: boolean }>`
//   display: block;
//   width: 100%;
//   padding: 0.8rem 1.6rem;
//   font-size: 1.3rem;
//   color: ${props =>
//     props.$isActive ? "var(--primaryColor)" : "var(--gray-700)"};
//   font-weight: ${props => (props.$isActive ? "600" : "400")};
//   background: ${props => (props.$isActive ? "var(--gray-50)" : "transparent")};
//   border: none;
//   text-align: left;
//   cursor: pointer;
//   transition: background 0.15s ease;

//   &:hover {
//     background-color: var(--gray-50);
//   }
// `;

const PostList = styled.div`
  display: flex;
  flex-direction: column;
`;

// 통합 게시글 아이템
const PostItem = styled.div<{ $clickable?: boolean; $isPopular?: boolean }>`
  display: flex;
  gap: 1.2rem;
  align-items: center;
  padding: 2rem 0;
  border-bottom: 1px solid var(--gray-200);
  cursor: ${props => (props.$clickable ? "pointer" : "default")};
  transition: background-color 0.15s ease;

  /* ${props =>
    props.$clickable &&
    `
    &:hover {
      background-color: var(--gray-50);
    }
  `} */
`;

const PostLeftContent = styled.div`
  flex: 1;
  min-width: 0;
`;

const PostItemHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 0.6rem;
  margin-bottom: 0.6rem;
`;

const TrophyIcon = styled.span`
  display: flex;
  align-items: center;
  color: #f59e0b;
`;

const CategoryBadge = styled.span`
  display: inline-flex;
  align-items: center;
  padding: 5px;
  font-size: 1.2rem;
  line-height: 1;
  font-weight: 500;
  color: #fff;
  background-color: #999;
  border-radius: 3px;
  white-space: nowrap;
  flex-shrink: 0;
`;

const StatusBadge = styled.span<{ $answered: boolean }>`
  display: inline-flex;
  align-items: center;
  padding: 3px 7px;
  font-size: 1.2rem;
  font-weight: 600;
  border-radius: 3px;
  background-color: ${props => (props.$answered ? "#ef4444" : "transparent")};
  color: ${props => (props.$answered ? "#fff" : "#999")};
  border: ${props => (props.$answered ? "none" : "1px solid #ccc")};
  white-space: nowrap;
  flex-shrink: 0;
`;

const PostRightSection = styled.div`
  display: flex;
  gap: 0.8rem;
  flex-shrink: 0;
  align-items: center;
`;

const PostTitle = styled.span`
  display: block;
  max-width: 100%;
  font-size: 1.4rem;
  font-weight: 700;
  color: var(--gray-900);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  margin-bottom: 0.8rem;

  @container (max-width: 768px) {
    font-size: 1.3rem;
  }
`;

const PostMeta = styled.div`
  display: flex;
  align-items: flex-start;
  flex-direction: column;
  gap: 0.6rem;
  flex-wrap: wrap;
`;

const MetaItem = styled.span`
  font-size: 1.2rem;
  color: #6e6e6e;
`;

const MetaIconItem = styled.span`
  display: flex;
  align-items: center;
  gap: 0.3rem;
  font-size: 1.2rem;
  color: #6e6e6e;

  svg {
    flex-shrink: 0;
  }
`;

const PostThumbnail = styled.div`
  width: 60px;
  height: 60px;
  flex-shrink: 0;
  border-radius: 8px;
  overflow: hidden;
  background-color: var(--gray-100);

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  @container (max-width: 768px) {
    width: 60px;
    height: 60px;
  }
`;

const CommentCountBadge = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 50px;
  height: 60px;
  background-color: var(--gray-50);
  border-radius: 8px;
  flex-shrink: 0;
`;

const CommentNumber = styled.span`
  font-size: 1.4rem;
  font-weight: 700;
  color: var(--gray-800);
  line-height: 1.2;
`;

const CommentLabel = styled.span`
  font-size: 1.2rem;
  color: #6e6e6e;
  padding-top: 8px;
  font-weight: 500;
`;

const EmptyState = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1.6rem;
  min-height: 300px;
  background-color: #f5f5f5;
  margin: 30px 0 0;
`;

const EmptyIcon = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  color: #999;
`;

const EmptyText = styled.p`
  font-size: 1.4rem;
  color: #6e6e6e;
`;
