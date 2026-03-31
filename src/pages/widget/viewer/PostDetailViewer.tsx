import { useParams, useNavigate } from "react-router-dom";
import { useState, useCallback, useEffect, useMemo, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useWebPostDetail } from "@/features/post";
import { useWebWidgetConfig } from "@/features/widget";
import type { QueryKey } from "@tanstack/react-query";
import type { ScrollToTopMessage } from "@/embed/types";
import styled from "styled-components";
import { useAuthStore } from "@/shared/stores/authStore";
import { useWidgetConfigStore } from "@/shared/stores/widgetConfigStore";
import Comments from "@/features/widget/components/comments/Comments";
import { checkReadPermission } from "@/features/board/utils/checkReadPermission";
import { useParentUrlSync } from "@/features/widget/hooks/useParentUrlSync";
import { useIframeHeight } from "@/features/widget/hooks/useIframeHeight";
import { useScrollToTop } from "@/features/widget/hooks/useScrollToTop";
import { useHorizontalDrag } from "@/shared/hooks/useHorizontalDrag";
import ProductSwiper from "@/features/widget/components/products/ProductSwiper";
import {
  isPostPermissionDenied,
  isUnauthorized,
  // isApiError,
} from "@/shared/utils/apiErrorHelper";
import { Button } from "@sellkit/shared_ui";
import { File, ThumbsUp } from "lucide-react";
import { postApi } from "@/features/post";
import { portalToast } from "@/shared/utils/portalToast";
import EventReviewForm from "@/features/widget/components/eventReview/EventReviewForm";

/**
 * iframe에 임베드될 게시글 상세 뷰어 페이지
 * - 레이아웃 없이 게시글 상세 정보만 렌더링
 * - 높이 자동 조절: ResizeObserver로 컨텐츠 높이 변경 감지하여 부모 창에 전달
 * - widgetUID, postUID로 데이터 조회 (외부 임베드용)
 */
const PostDetailViewer = () => {
  const { widgetUID, postUID } = useParams<{
    widgetUID: string;
    postUID: string;
  }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // Zustand store에서 인증 정보 가져오기
  const {
    memberID,
    groupNo,
    isAdmin,
    clientId,
    isInitialized,
    initializeFromSDK,
  } = useAuthStore();

  // 부모 페이지와 URL 동기화
  useParentUrlSync({ enabled: true });

  // 페이지 전환 시 스크롤 최상단 이동
  useScrollToTop();

  // SDK로부터 TOKEN_INIT 메시지 수신 (AuthStore에서 처리)
  useEffect(() => {
    initializeFromSDK();
  }, [initializeFromSDK]);

  /**
   * Web Widget Config 조회 (자동으로 widgetConfigStore에 동기화)
   */
  useWebWidgetConfig(widgetUID, {
    enabled: !!widgetUID && isInitialized,
  });

  /**
   * Zustand store에서 config 데이터 가져오기 (props drilling 방지)
   */
  const boardUID = useWidgetConfigStore(state =>
    state.getBoardUID(widgetUID || ""),
  );
  const boardConfigData = useWidgetConfigStore(state =>
    state.getBoardConfig(widgetUID || ""),
  );

  // 게시글 상세 조회
  const {
    data: postData,
    isLoading,
    isFetching,
    error,
  } = useWebPostDetail(boardUID || "", postUID, {
    enabled: !!boardUID && !!postUID && isInitialized,
  });

  // 이전글/다음글은 상세 데이터에 포함됨
  const prevPost = postData?.data?.prevPost;
  const nextPost = postData?.data?.nextPost;

  // 부모로부터 POST_UPDATED, POST_DELETED, COMMENT_UPDATED, COMMENT_DELETED 메시지 수신
  useEffect(() => {
    const handleMessage = async (event: MessageEvent) => {
      const { type } = event.data || {};

      // 게시글 수정 완료 시 상세 쿼리 리패치
      if (type === "POST_UPDATED") {
        queryClient.invalidateQueries({
          queryKey: ["webPost", "detail", postUID],
        });
      }

      // 게시글 삭제 완료 시 목록으로 이동
      if (type === "POST_DELETED") {
        if (!boardUID) {
          scrollParentToTop();
          navigate(`/widget-viewer/${widgetUID}`, {
            state: { skipScroll: true },
          });
          return;
        }

        const listQueryKey: QueryKey = ["webPost", "list", boardUID];

        // 삭제된 게시글이 포함된 모든 목록 쿼리를 즉시 stale 처리
        await queryClient.invalidateQueries({
          queryKey: listQueryKey,
          exact: false,
        });

        // 캐시 데이터를 완전히 제거하여 재마운트 시 강제 refetch
        queryClient.removeQueries({
          queryKey: listQueryKey,
          exact: false,
        });

        scrollParentToTop();
        navigate(`/widget-viewer/${widgetUID}`, {
          state: { skipScroll: true },
        });
      }

      // 댓글 수정/삭제 완료 시 댓글 목록 새로고침
      if (type === "COMMENT_UPDATED" || type === "COMMENT_DELETED") {
        // 댓글 목록 쿼리 재실행
        queryClient.refetchQueries({
          predicate: query =>
            query.queryKey[0] === "webComment" &&
            query.queryKey[1] === "list" &&
            query.queryKey[2] === boardUID &&
            query.queryKey[3] === postUID,
        });
      }
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [navigate, widgetUID, postUID, boardUID, queryClient]);

  // 게시판 config에서 권한 설정 추출 (store에서 직접 가져오기)
  const commentConfig = boardConfigData?.boardAuthConfig?.commentConfig;
  const readConfig = boardConfigData?.boardAuthConfig?.readConfig;

  // 읽기 권한 체크 (DETAIL 스코프)
  const hasReadPermission = useMemo(() => {
    // SDK로부터 회원 정보를 아직 받지 못한 경우 대기
    if (!isInitialized) {
      return true; // 초기화 전에는 기본 허용 (로딩 상태 유지)
    }

    if (!readConfig) {
      return true; // 권한 설정 없으면 기본 허용
    }

    const hasPermission = checkReadPermission(
      readConfig,
      memberID,
      groupNo,
      isAdmin,
      "DETAIL", // 상세 뷰어는 DETAIL 스코프 적용
    );

    return hasPermission;
  }, [readConfig, memberID, groupNo, isAdmin, isInitialized]);

  // Container 요소 참조 (높이 측정용)
  const containerRef = useRef<HTMLDivElement>(null);

  // 해시태그 가로 드래그 스크롤 훅
  const {
    scrollRef: hashtagScrollRef,
    canScrollLeft: hashtagCanScrollLeft,
    canScrollRight: hashtagCanScrollRight,
  } = useHorizontalDrag();

  /** 부모 페이지에 스크롤 최상단 이동 요청 */
  const scrollParentToTop = () => {
    if (window.parent !== window) {
      window.parent.postMessage(
        { type: "SCROLL_TO_TOP" } as ScrollToTopMessage,
        "*",
      );
    }
  };

  // 목록으로 돌아가기
  const handleBack = () => {
    // 현재 URL에서 category 파라미터 확인 (SDK가 파싱해서 전달한 값)
    const searchParams = new URLSearchParams(window.location.search);
    const category = searchParams.get("category");

    // 카테고리가 있으면 쿼리스트링에 포함
    const listUrl = category
      ? `/widget-viewer/${widgetUID}?category=${category}`
      : `/widget-viewer/${widgetUID}`;

    scrollParentToTop();
    navigate(listUrl, { state: { skipScroll: true } });
  };

  // 수정 버튼 클릭 - 포탈 모달 열기
  const handleEditClick = () => {
    if (!postData?.data) return;
    window.parent.postMessage(
      {
        type: "OPEN_BOARD_MODAL",
        modalId: "post-update",
        url: `${window.location.origin}/modal/post-update/${widgetUID}/${postUID}`,
      },
      "*",
    );
  };

  // 삭제 버튼 클릭 - 포탈 모달 열기
  const handleDeleteClick = () => {
    window.parent.postMessage(
      {
        type: "OPEN_BOARD_MODAL",
        modalId: "post-delete",
        url: `${window.location.origin}/modal/post-delete/${widgetUID}/${postUID}`,
      },
      "*",
    );
  };

  // clientId 기반 부모 페이지 URL 결정
  const PARENT_BASE_URL_MAP: Record<string, string> = {
    tirepro: import.meta.env.VITE_TIREPRO_PARENT_BASE_URL || "",
    kts: import.meta.env.VITE_KTS_PARENT_BASE_URL || "",
  };
  const parentBaseUrl =
    PARENT_BASE_URL_MAP[clientId ?? ""] ||
    import.meta.env.VITE_TIREPRO_PARENT_BASE_URL;

  // 연관상품 클릭 시 상품 상세 페이지로 이동 (부모 페이지에서)
  const handleProductClick = (productNo: number) => {
    const productUrl = `${parentBaseUrl}/product/detail.html?product_no=${productNo}`;
    if (window.top) {
      window.top.location.href = productUrl;
    }
  };

  // 이전/다음글 이동 (쿼리스트링 유지)
  const handleNavigatePost = (direction: "prev" | "next") => {
    const targetPost = direction === "prev" ? prevPost : nextPost;
    if (!targetPost || !widgetUID) return;

    // 현재 URL의 쿼리스트링 가져오기 (category 등 유지)
    const searchParams = new URLSearchParams(window.location.search);
    const queryString = searchParams.toString();

    // postUID만 변경, 나머지 쿼리스트링 유지
    const detailUrl = queryString
      ? `/widget-viewer/${widgetUID}/post/${targetPost.postUID}?${queryString}`
      : `/widget-viewer/${widgetUID}/post/${targetPost.postUID}`;

    navigate(detailUrl);
  };

  // iframe 높이 자동 조절
  // dependencies: 게시글이 변경될 때 높이 재계산
  useIframeHeight(containerRef, {
    dependencies: [postUID, postData?.data?.content],
  });

  // 좋아요 로컬 상태 (낙관적 업데이트용)
  const [localIsLiked, setLocalIsLiked] = useState(false);
  const [localLikeCount, setLocalLikeCount] = useState(0);
  const serverIsLikedRef = useRef(false);
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // post 데이터 변경 시 로컬 상태 동기화
  useEffect(() => {
    if (postData?.data) {
      setLocalIsLiked(!!postData.data.isLiked);
      setLocalLikeCount(postData.data.likeCount ?? 0);
      serverIsLikedRef.current = !!postData.data.isLiked;
    }
  }, [postData?.data?.isLiked, postData?.data?.likeCount]);

  // debounce 타이머 클린업
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    };
  }, []);

  // 좋아요 핸들러 (낙관적 업데이트 + 디바운스)
  const handleLikeClick = useCallback(() => {
    if (!boardUID || !postUID) return;

    if (memberID === null) {
      portalToast("로그인 후 이용해주세요.");
      return;
    }

    // 즉시 UI 토글
    setLocalIsLiked(prev => {
      const newValue = !prev;
      setLocalLikeCount(count => (newValue ? count + 1 : count - 1));

      // 기존 타이머 클리어
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);

      // 500ms 디바운스 후 API 호출 여부 판단
      debounceTimerRef.current = setTimeout(async () => {
        if (newValue === serverIsLikedRef.current) return; // 원래대로면 스킵

        try {
          const res = await postApi.webLike(boardUID, postUID);
          const serverLiked = res.data === "Y";
          serverIsLikedRef.current = serverLiked;
          setLocalIsLiked(serverLiked);

          // 쿼리 캐시도 갱신 (재진입 시 stale 데이터 방지)
          queryClient.setQueryData(
            ["webPost", "detail", postUID],
            (old: typeof postData) => {
              if (!old?.data) return old;
              const prevCount = postData?.data?.likeCount ?? 0;
              return {
                ...old,
                data: {
                  ...old.data,
                  isLiked: serverLiked,
                  likeCount: serverLiked
                    ? prevCount + 1
                    : Math.max(prevCount - 1, 0),
                },
              };
            },
          );
        } catch {
          // 실패 시 서버 상태로 롤백
          setLocalIsLiked(serverIsLikedRef.current);
          setLocalLikeCount(postData?.data?.likeCount ?? 0);
        }
      }, 500);

      return newValue;
    });
  }, [boardUID, postUID, memberID, postData?.data?.likeCount]);

  // 1. 초기화 중이거나 로딩 중
  // 새로고침 대응: enabled 조건 충족 시 데이터/에러 없으면 로딩으로 간주
  const queryEnabled = !!boardUID && !!postUID && isInitialized;
  const isQueryPending = queryEnabled && !postData?.data && !error;

  if (!isInitialized || isLoading || isFetching || isQueryPending) {
    return <LoadingContainer>Loading...</LoadingContainer>;
  }

  // 2. API 에러 처리 (최우선)
  if (error) {
    // 2-1. 401 Unauthorized: 게시물 열람 권한 없음
    if (isPostPermissionDenied(error) || isUnauthorized(error)) {
      return (
        <PermissionDeniedContainer>
          <PermissionDeniedMessage>
            <h3>접근 권한이 없습니다</h3>
            <p>이 게시글을 열람할 권한이 없습니다.</p>
            <BackToListButton onClick={handleBack}>
              목록으로 돌아가기
            </BackToListButton>
          </PermissionDeniedMessage>
        </PermissionDeniedContainer>
      );
    }
    return (
      <ErrorContainer>
        <ErrorMessage>게시글을 찾을 수 없습니다.</ErrorMessage>
        <BackToListButton onClick={handleBack}>
          목록으로 돌아가기
        </BackToListButton>
      </ErrorContainer>
    );
  }

  // 3. 데이터 부재 (에러 없이 데이터도 없는 경우)
  if (!postData?.data) {
    return (
      <ErrorContainer>
        <ErrorMessage>게시글을 찾을 수 없습니다.</ErrorMessage>
        <BackToListButton onClick={handleBack}>
          목록으로 돌아가기
        </BackToListButton>
      </ErrorContainer>
    );
  }

  // 4. 클라이언트 권한 체크 (백업 메커니즘)
  // 주의: 서버에서 이미 권한 검증했지만 추가 보안 레이어로 유지
  if (!hasReadPermission) {
    return (
      <PermissionDeniedContainer>
        {memberID === null ? (
          // 비회원
          <PermissionDeniedMessage>
            <h3>회원 전용 게시글입니다</h3>
            <p>로그인 후 이용해주세요</p>
          </PermissionDeniedMessage>
        ) : (
          // 회원이지만 등급 부족
          <PermissionDeniedMessage>
            <h3>접근 권한이 없습니다</h3>
            <p>특정 회원 등급만 열람 가능한 게시글입니다</p>
            <BackToListButton onClick={handleBack}>
              목록으로 돌아가기
            </BackToListButton>
          </PermissionDeniedMessage>
        )}
      </PermissionDeniedContainer>
    );
  }

  const post = postData.data;

  // 비회원 게시글 여부 (memberId가 null이면 비회원)
  const isGuestPost = post.memberId === null;

  // 수정/삭제 버튼 노출 조건
  // 1. 비회원 글 (memberId === null) → 누구나 수정/삭제 가능 (비밀번호 필요)
  // 2. 본인 글 (isMyPost === true) → 수정/삭제 가능 (비밀번호 불필요)
  const showEditDeleteButtons = isGuestPost || post.isMyPost === true;

  // 날짜 포맷팅 (시:분까지만 표시)
  const formatDateTime = (dateString: string): string => {
    try {
      const date = new Date(dateString);
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const day = String(date.getDate()).padStart(2, "0");
      const hours = String(date.getHours()).padStart(2, "0");
      const minutes = String(date.getMinutes()).padStart(2, "0");
      return `${year}-${month}-${day} ${hours}:${minutes}`;
    } catch {
      return dateString;
    }
  };

  const formattedDate = post.createdAt ? formatDateTime(post.createdAt) : "";

  // 첨부파일 다운로드 핸들러
  const handleFileDownload = async (
    fileUrl: string,
    fileName: string,
  ): Promise<void> => {
    try {
      // CORS 이슈를 고려하여 fetch + Blob 방식 사용
      const response = await fetch(fileUrl);
      if (!response.ok) {
        throw new Error("파일 다운로드 실패");
      }
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      // fetch 실패 시 새 창에서 열기 (fallback)
      console.warn("파일 다운로드 실패, 새 창에서 열기:", error);
      window.open(fileUrl, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <Container ref={containerRef}>
      {/* 상단 헤더 */}

      {/* 게시글 내용 */}
      <Content>
        {/* 제목 */}
        <Title style={{ marginBottom: "2rem" }}>{post.title}</Title>
        {/* 메타 정보 */}
        <MetaInfo>
          <MetaItem>
            <MetaLabel>작성자:</MetaLabel>
            <MetaValue>
              {post.isAdmin ? (
                <span
                  style={{
                    padding: "2px 8px",
                    backgroundColor: "var(--primaryColor)",
                    color: "white",
                    fontSize: "12px",
                    borderRadius: "4px",
                    fontWeight: "500",
                  }}
                >
                  관리자
                </span>
              ) : (
                <>
                  {post.memberId || post.writerName || "작성자"}
                  {isGuestPost && (
                    <span
                      style={{
                        marginLeft: "4px",
                        color: "#666",
                        fontSize: "12px",
                        fontWeight: "400",
                      }}
                    >
                      (비회원)
                    </span>
                  )}
                </>
              )}
            </MetaValue>
          </MetaItem>
          <MetaDivider>|</MetaDivider>
          <MetaItem>
            <MetaLabel>작성일:</MetaLabel>
            <MetaValue>{formattedDate}</MetaValue>
          </MetaItem>
          {post.viewCount != null && (
            <>
              <MetaDivider>|</MetaDivider>
              <MetaItem>
                <MetaLabel>조회수:</MetaLabel>
                <MetaValue>{post.viewCount?.toLocaleString()}</MetaValue>
              </MetaItem>
            </>
          )}
        </MetaInfo>
        {/* 구분선 */}
        <Divider />
        {/* 본문 내용 */}
        <Body>
          {post.content ? (
            // HTML이 포함된 경우 렌더링
            <div dangerouslySetInnerHTML={{ __html: post.content }} />
          ) : (
            <EmptyMessage>내용이 없습니다.</EmptyMessage>
          )}
        </Body>
        {/* 이벤트 참여 폼 (게시글의 eventReviewConfig 활성화 시) */}
        {(post as any).eventReviewConfig?.useEventReview === "Y" &&
          (post as any).eventReviewConfig.fields && (
            <EventReviewForm
              postUID={postUID || ""}
              fields={(post as any).eventReviewConfig.fields}
            />
          )}

        {/* 첨부파일 영역 (있는 경우) */}
        {post.attachments && post.attachments.length > 0 && (
          <AttachmentsSection>
            <AttachmentsTitle>첨부 파일</AttachmentsTitle>
            <AttachmentsList>
              {post.attachments.map(
                (attachment: { fileUrl?: string; fileName?: string }) => {
                  const { fileUrl, fileName = "파일" } = attachment;
                  if (!fileUrl) return null;

                  return (
                    <AttachmentItem
                      key={fileUrl}
                      onClick={() => handleFileDownload(fileUrl, fileName)}
                    >
                      <FileIconWrapper>
                        <File size={18} />
                      </FileIconWrapper>
                      <FileName>{fileName}</FileName>
                    </AttachmentItem>
                  );
                },
              )}
            </AttachmentsList>
          </AttachmentsSection>
        )}

        {/* 해시태그 연동 영역 (있는 경우) */}
        {post.hashtags && post.hashtags.length > 0 && (
          <HashtagsSection>
            <HashtagsTitle>해시태그</HashtagsTitle>
            <HashtagsWrapper>
              <HashtagFadeLeft $show={hashtagCanScrollLeft} />
              <HashtagsList ref={hashtagScrollRef}>
                {post.hashtags.map((hashtag: string) => (
                  <HashtagItem key={hashtag}>#{hashtag}</HashtagItem>
                ))}
              </HashtagsList>
              <HashtagFadeRight $show={hashtagCanScrollRight} />
            </HashtagsWrapper>
          </HashtagsSection>
        )}

        {/* 연관상품 섹션 */}
        {(() => {
          const useGroupMode =
            boardConfigData?.boardRelationProductConfig
              ?.useGroupBasedProductAssignment === "Y";

          // 그룹형 모드
          if (
            useGroupMode &&
            post.groupRelationProducts &&
            post.groupRelationProducts.length > 0
          ) {
            return (
              <ProductSection>
                <ImagesTitle>연관상품</ImagesTitle>
                <ProductSwiper
                  productGroups={post.groupRelationProducts}
                  mode="grouped"
                  onProductClick={handleProductClick}
                />
              </ProductSection>
            );
          }

          // 일반형 모드
          if (
            !useGroupMode &&
            post.relationProducts &&
            post.relationProducts.length > 0
          ) {
            return (
              <ProductSection>
                <ImagesTitle>연관상품</ImagesTitle>
                <ProductSwiper
                  products={post.relationProducts}
                  mode="normal"
                  onProductClick={handleProductClick}
                />
              </ProductSection>
            );
          }

          return null;
        })()}

        {/* 수정/삭제 버튼 영역 */}
        {showEditDeleteButtons && (
          <ActionButtonsSection>
            <Button
              type="button"
              // className="btn--secondary"
              onClick={handleEditClick}
            >
              수정
            </Button>
            <Button
              type="button"
              className="btn--primary"
              onClick={handleDeleteClick}
              // $danger
            >
              삭제
            </Button>
          </ActionButtonsSection>
        )}
        {/* 첨부 이미지 (있는 경우) */}
        {post.images && post.images.length > 0 && (
          <ImagesSection>
            <ImagesTitle>첨부 이미지</ImagesTitle>
            <ImagesGrid>
              {post.images.map(
                (image: { url?: string } | string, index: number) => {
                  const imageUrl =
                    typeof image === "string" ? image : image.url;
                  return (
                    <ImageWrapper key={`image-${index}-${imageUrl}`}>
                      <Image src={imageUrl} alt={`첨부 이미지 ${index + 1}`} />
                    </ImageWrapper>
                  );
                },
              )}
            </ImagesGrid>
          </ImagesSection>
        )}
        {/* 좋아요 버튼 (config에서 useLikeFeature === "Y"일 때만 노출) */}
        {boardConfigData?.useLikeFeature === "Y" && (
          <LikeSection>
            <LikeButton
              type="button"
              onClick={handleLikeClick}
              title="좋아요"
              $isLiked={localIsLiked}
            >
              <ThumbsUp size={16} />
              <span>{localLikeCount}</span>
            </LikeButton>
          </LikeSection>
        )}

        {/* 이전글/다음글 네비게이션 */}
        <NavigationSection>
          <NavigationItem>
            <NavigationLabel>이전글</NavigationLabel>
            <NavigationTitle
              disabled={!prevPost}
              onClick={prevPost ? () => handleNavigatePost("prev") : undefined}
            >
              {prevPost?.title || "이전글이 없습니다."}
            </NavigationTitle>
          </NavigationItem>
          {/* <NavigationDivider /> */}
          <NavigationItem>
            <NavigationLabel>다음글</NavigationLabel>
            <NavigationTitle
              disabled={!nextPost}
              onClick={nextPost ? () => handleNavigatePost("next") : undefined}
            >
              {nextPost?.title || "다음글이 없습니다."}
            </NavigationTitle>
          </NavigationItem>
        </NavigationSection>
        {/* 목록으로 버튼 */}
        <BackToListSection>
          <BackButton onClick={handleBack}>← 목록으로</BackButton>
        </BackToListSection>

        {/* 댓글 섹션 - 게시판 config에서 댓글 기능이 활성화된 경우에만 표시 */}
        {commentConfig?.useComment === "Y" && (
          <Comments
            boardUID={boardUID || ""}
            postUID={postUID || ""}
            commentConfig={commentConfig}
            widgetUID={widgetUID}
          />
        )}
      </Content>
    </Container>
  );
};

export default PostDetailViewer;

const Container = styled.div`
  width: 100%;
  min-height: 0;
  background-color: #fff;
  padding: 0;
  margin: 0;
  container-type: inline-size; // 추가
  [data-client="kts"] & {
    padding: 0 16px;
  }
`;

const Content = styled.div`
  /* padding: 3rem 2rem;
  max-width: 1200px;
  margin: 0 auto;

  @media (max-width: 768px) {
    padding: 2rem 1.6rem;
  } */
`;

const Title = styled.h1`
  font-size: 2.8rem;
  font-weight: 700;
  color: #000;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;

  @media (max-width: 768px) {
    font-size: 2.2rem;
  }
`;

const MetaInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 1.2rem;
  margin-bottom: 2rem;
  flex-wrap: wrap;
`;

const MetaItem = styled.div`
  display: flex;
  align-items: center;
  gap: 0.6rem;
`;

const MetaLabel = styled.span`
  font-size: 1.4rem;
  font-weight: 600;
  color: #666;
`;

const MetaValue = styled.span`
  font-size: 1.4rem;
  color: #333;
`;

const MetaDivider = styled.span`
  color: #ccc;
  font-size: 1.4rem;
`;

const Divider = styled.hr`
  border: none;
  border-top: 2px solid #e0e0e0;
  margin: 2rem 0 3rem;
`;

const Body = styled.div`
  font-size: 1.6rem;
  line-height: 1.8;
  color: #333;
  min-height: 400px;
  white-space: pre-line;

  /* HTML 컨텐츠 스타일링 */
  img {
    max-width: 100%;
    height: auto;
    border-radius: 8px;
    margin: 2rem 0;
  }

  p {
    margin-bottom: 1.6rem;
  }

  h1,
  h2,
  h3,
  h4,
  h5,
  h6 {
    margin: 2.4rem 0 1.2rem;
    font-weight: 700;
  }

  ul,
  ol {
    margin-left: 2rem;
    margin-bottom: 1.6rem;
  }

  blockquote {
    border-left: 4px solid #e0e0e0;
    padding-left: 1.6rem;
    margin: 2rem 0;
    color: #666;
  }

  code {
    background-color: #f5f5f5;
    padding: 0.2rem 0.6rem;
    border-radius: 4px;
    font-family: monospace;
  }

  pre {
    background-color: #f5f5f5;
    padding: 1.6rem;
    border-radius: 8px;
    overflow-x: auto;
    margin: 2rem 0;

    code {
      background-color: transparent;
      padding: 0;
    }
  }

  /* Youtube 반응형 처리 */
  div[data-youtube-video] {
    position: relative;
    max-width: 100%;
    height: auto;
    margin: 2rem 0;

    iframe {
      max-width: 100%;
      height: auto;
      aspect-ratio: 16 / 9;
      border-radius: 8px;
    }
  }

  @media (max-width: 768px) {
    font-size: 1.5rem;

    div[data-youtube-video] iframe {
      width: 100% !important;
      height: auto !important;
    }
  }
`;

const EmptyMessage = styled.p`
  text-align: center;
  color: #999;
  padding: 4rem 0;
`;

const ImagesSection = styled.div`
  margin-top: 4rem;
  padding-top: 3rem;
  border-top: 1px solid #e0e0e0;
`;

const ImagesTitle = styled.h3`
  font-size: 1.8rem;
  font-weight: 700;
  color: #333;
  margin-bottom: 2rem;
`;

const ImagesGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 2rem;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const ImageWrapper = styled.div`
  overflow: hidden;
  border-radius: 8px;
  border: 1px solid #e0e0e0;
`;

const Image = styled.img`
  width: 100%;
  height: auto;
  display: block;
`;

const AttachmentsSection = styled.div`
  margin-top: 2rem;
  padding-top: 2rem;
`;

const AttachmentsTitle = styled.h3`
  font-size: 1.8rem;
  font-weight: 700;
  color: #333;
  margin-bottom: 1rem;
`;

const AttachmentsList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
`;

const AttachmentItem = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.8rem 1.2rem;

  border: 1px solid #e0e0e0;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    border-color: var(--primaryColor, #007bff);
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  }

  @media (max-width: 768px) {
    gap: 0.8rem;
  }
`;

const FileIconWrapper = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  width: fit-content;
  height: 30px;
  background-color: #fff;
  color: #666;
  flex-shrink: 0;

  @media (max-width: 768px) {
    height: 25px;
  }
`;

const FileName = styled.span`
  font-size: 1.4rem;
  font-weight: 500;
  color: #333;
  word-break: break-all;
  flex: 1;

  @media (max-width: 768px) {
    font-size: 1.2rem;
  }
`;

const LoadingContainer = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 300px;
  font-size: 1.6rem;
  color: #666;
`;

const ErrorContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 300px;
  gap: 2rem;
`;

const ErrorMessage = styled.div`
  font-size: 1.6rem;
  color: var(--primaryColor);
  font-weight: 600;
`;

const BackToListButton = styled.button`
  margin-top: 1rem;
  padding: 1.2rem 2.4rem;
  font-size: 1.4rem;
  font-weight: 600;
  color: #fff;
  background-color: var(--primaryColor);
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    opacity: 0.9;
  }
`;

const PermissionDeniedContainer = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 300px;
  background-color: #f8f9fa;
`;

const PermissionDeniedMessage = styled.div`
  text-align: center;
  padding: 4rem 2rem;

  h3 {
    font-size: 2rem;
    font-weight: 600;
    color: #333;
    margin-bottom: 1rem;
  }

  p {
    font-size: 1.4rem;
    color: #666;
    line-height: 1.5;
  }
`;

const ActionButtonsSection = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  margin-top: 2rem;
  padding: 2rem 0;
  border-top: 1px solid #e0e0e0;
`;

const ProductSection = styled.div`
  margin-top: 4rem;
  padding-top: 3rem;
  border-top: 1px solid #e0e0e0;
`;

const BackToListSection = styled.div`
  display: flex;
  justify-content: center;
  padding: 2rem 0;
`;

const BackButton = styled.button`
  width: 100%;
  padding: 1.6rem;
  font-size: 1.4rem;
  font-weight: 500;
  color: var(--gray-700);
  background-color: #fff;
  border: 1px solid var(--gray-300);
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.15s ease;

  &:hover {
    border-color: var(--gray-400);
    color: var(--gray-800);
  }
`;

const LikeSection = styled.div`
  display: flex;
  justify-content: center;
  padding: 2rem 0;
`;

const LikeButton = styled.button<{ $isLiked?: boolean }>`
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.8rem 1.6rem;
  font-size: 1.4rem;
  font-weight: 500;
  color: ${props =>
    props.$isLiked ? "var(--primaryColor)" : "var(--gray-700)"};
  background-color: #fff;
  border: 1px solid
    ${props => (props.$isLiked ? "var(--primaryColor)" : "var(--gray-300)")};
  border-radius: 999px;
  cursor: pointer;
  transition: all 0.15s ease;

  &:hover:not(:disabled) {
    border-color: var(--primaryColor);
    color: var(--primaryColor);
  }

  &:disabled {
    cursor: default;
    opacity: 0.5;
  }
`;

const NavigationSection = styled.div`
  margin-top: 4rem;
  border-top: 1px solid #e0e0e0;
  border-bottom: 1px solid #e0e0e0;
`;

const NavigationItem = styled.div`
  padding: 1.8rem 0;
  border-bottom: 1px solid #e0e0e0;

  &:last-child {
    border-bottom: none;
  }
`;

const NavigationLabel = styled.div`
  font-size: 1.3rem;
  font-weight: 600;
  color: #666;
  margin-bottom: 0.6rem;
`;

const NavigationTitle = styled.div<{ disabled?: boolean }>`
  /* width: fit-content; */
  width: 100%;
  font-size: 1.5rem;
  color: ${props => (props.disabled ? "#999" : "#333")};
  font-weight: ${props => (props.disabled ? "400" : "500")};
  line-height: 1.5;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  cursor: ${props => (props.disabled ? "default" : "pointer")};
  transition: text-decoration 0.2s;

  &:hover {
    text-decoration: ${props => (props.disabled ? "none" : "underline")};
  }
`;

const HashtagsSection = styled.div`
  margin-top: 2rem;
  /* border-top: 1px solid #e0e0e0; */
`;

const HashtagsTitle = styled.h3`
  font-size: 1.8rem;
  font-weight: 700;
  color: #333;
  margin-bottom: 1rem;
`;

const HashtagsWrapper = styled.div`
  position: relative;
`;

const HashtagsList = styled.div`
  display: flex;
  overflow-x: auto;
  overflow-y: hidden;
  gap: 0.8rem;

  /* 스크롤바 숨기기 */
  scrollbar-width: none; /* Firefox */
  -ms-overflow-style: none; /* IE/Edge */
  &::-webkit-scrollbar {
    display: none; /* Chrome/Safari */
  }

  /* 커서 상태 */
  cursor: grab;
  user-select: none;

  > * {
    flex-shrink: 0;
  }
`;

const HashtagFadeLeft = styled.div<{ $show: boolean }>`
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 40px;
  background: linear-gradient(
    to right,
    rgba(255, 255, 255, 1),
    rgba(255, 255, 255, 0)
  );
  pointer-events: none;
  z-index: 1;
  opacity: ${props => (props.$show ? 1 : 0)};
  transition: opacity 0.2s ease;
`;

const HashtagFadeRight = styled.div<{ $show: boolean }>`
  position: absolute;
  right: 0;
  top: 0;
  bottom: 0;
  width: 40px;
  background: linear-gradient(
    to left,
    rgba(255, 255, 255, 1),
    rgba(255, 255, 255, 0)
  );
  pointer-events: none;
  z-index: 1;
  opacity: ${props => (props.$show ? 1 : 0)};
  transition: opacity 0.2s ease;
`;

const HashtagItem = styled.span`
  display: inline-flex;
  align-items: center;
  padding: 0.6rem 1.2rem;
  font-size: 1.2rem;
  font-weight: 500;
  color: var(--gray-700);
  background-color: #fff;
  border: 1px solid var(--gray-700);
  border-radius: 20px;
  flex-shrink: 0;
  white-space: nowrap;

  @media (max-width: 768px) {
    font-size: 1.1rem;
    padding: 0.5rem 1rem;
  }
`;
