import { useParams } from "react-router-dom";
import { useEffect, useMemo, useState, useCallback, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useWebWidgetConfig } from "@/features/widget";
import { useWebPostList, useWebPostTags } from "@/features/post";
import { getTemplate } from "@/features/widget/components/templates/templateRegistry";
import type { FilterParams } from "@/features/widget/components/templates/TableTemplate/TableTemplate";
import type { WriteConfig } from "@/features/board";
import styled from "styled-components";
import { useAuthStore } from "@/shared/stores/authStore";
import { useWidgetConfigStore } from "@/shared/stores/widgetConfigStore";
import { checkReadPermission } from "@/features/board/utils/checkReadPermission";
import { useParentUrlSync } from "@/features/widget/hooks/useParentUrlSync";
import { useIframeHeight } from "@/features/widget/hooks/useIframeHeight";
import { useScrollToTop } from "@/features/widget/hooks/useScrollToTop";
import WidgetPagination from "@/features/widget/components/pagination/WidgetPagination";
import PostSubmissionFormViewer from "./PostSubmissionFormViewer";

/**
 * iframe에 임베드될 위젯 뷰어 페이지
 * - 레이아웃 없이 템플릿만 렌더링
 * - 실제 유저에게 보여지는 최종 화면
 * - 높이 자동 조절: ResizeObserver로 컨텐츠 높이 변경 감지하여 부모 창에 전달
 * - widgetUID로 boardConfig + widgetConfig 통합 조회 (외부 임베드용)
 */
const PostListViewer = () => {
  const { widgetUID } = useParams<{ widgetUID: string }>();
  const queryClient = useQueryClient();

  // Zustand store에서 인증 정보 가져오기
  const { memberID, groupNo, isAdmin, isInitialized, initializeFromSDK } =
    useAuthStore();

  // 부모 페이지와 URL 동기화
  useParentUrlSync({ enabled: true });

  // 페이지 전환 시 스크롤 최상단 이동
  useScrollToTop();

  /**
   * Web Widget Config 조회 (boardConfig + widgetConfig 통합)
   *
   * useWebWidgetConfig 훅이 데이터를 페칭하면, 내부적으로 widgetConfigStore에 자동 동기화됩니다.
   * 따라서 이 컴포넌트와 하위 컴포넌트 모두 store에서 직접 조회할 수 있어 props drilling이 불필요합니다.
   *
   * 장점:
   * - React Query 캐싱: 동일 widgetUID는 중복 요청 방지
   * - Zustand store 동기화: 다른 컴포넌트에서도 즉시 사용 가능
   * - Props drilling 제거: 깊은 컴포넌트에서도 store로 직접 접근
   */
  const { isLoading: isConfigLoading } = useWebWidgetConfig(widgetUID, {
    enabled: !!widgetUID && isInitialized,
  });

  /**
   * Zustand store에서 config 데이터 선택적 구독
   *
   * Selector 패턴 사용으로 필요한 데이터만 구독하여 불필요한 리렌더링 방지
   * 예: boardUID만 변경되면 boardUID를 구독한 컴포넌트만 리렌더링
   */
  const boardUID = useWidgetConfigStore(state =>
    state.getBoardUID(widgetUID || ""),
  );
  const boardConfigData = useWidgetConfigStore(state =>
    state.getBoardConfig(widgetUID || ""),
  );
  const widgetConfigData = useWidgetConfigStore(state =>
    state.getWidgetConfig(widgetUID || ""),
  );
  const templateId = useWidgetConfigStore(state =>
    state.getTemplateId(widgetUID || ""),
  );

  // board_list_viewer 진입 여부 (category 파라미터가 있고 "all"이 아닌 경우)
  const isListMode = useMemo(() => {
    const searchParams = new URLSearchParams(window.location.search);
    const cat = searchParams.get("category") || "";
    return cat !== "" && cat !== "all";
  }, []);

  // 필터 상태 관리 (URL 쿼리스트링에서 초기값 읽기)
  const [filters, setFilters] = useState<FilterParams>(() => {
    const searchParams = new URLSearchParams(window.location.search);
    const status = searchParams.get("status") || "";
    const periodStatus = searchParams.get("periodStatus") || "";
    const category = searchParams.get("category") || "all";
    const page = Number(searchParams.get("page")) || 1;
    const hashtag = searchParams.get("hashtag") || "";

    // "[WidgetViewer] 초기 필터 파라미터:", {
    //   status,
    //   periodStatus,
    //   category,
    //   page,
    //   rawURL: window.location.search,

    return {
      searchType: searchParams.get("searchType") || "title",
      searchValue: searchParams.get("searchValue") || "",
      sortBy: searchParams.get("sortBy") || "DESC",
      status,
      periodStatus,
      category,
      page,
      limit: 10,
      hashtag,
    };
  });

  // SDK로부터 TOKEN_INIT 메시지 수신 (AuthStore에서 처리)
  useEffect(() => {
    initializeFromSDK();
  }, [initializeFromSDK]);

  // 쓰기 권한 검증 함수
  const checkWritePermission = useCallback(
    (
      writeConfig: WriteConfig,
      memberId: string | null,
      groupNo: number | null,
      isAdmin: boolean,
    ): boolean => {
      const { postWritePermission, postWriteMemberGroupNos } = writeConfig;

      // 0. 관리자는 모든 권한 통과
      if (isAdmin) {
        return true;
      }

      // 1. 전체 공개 (ALL_MEMBER) → 무조건 통과
      if (postWritePermission === "ALL_MEMBER") {
        return true;
      }

      // 2. 회원만 (MEMBER) → member_id 있으면 통과
      if (postWritePermission === "MEMBER") {
        return memberId !== null;
      }

      // 3. 특정 등급 회원 (GROUP_MEMBER) → group_no 비교
      if (postWritePermission === "GROUP_MEMBER") {
        if (memberId === null || groupNo === null) return false;
        return postWriteMemberGroupNos?.includes(groupNo) ?? false;
      }

      // 4. 관리자 (ADMIN) → 관리자만 통과
      if (postWritePermission === "ADMIN") {
        return isAdmin;
      }

      return false;
    },
    [],
  );

  // API 파라미터 변환 (sortBy -> sort, 빈 값 제거)
  const apiParams = useMemo(() => {
    const { sortBy, ...rest } = filters;

    // 빈 문자열, undefined, null 제거 (React Query queryKey 안정화)
    const cleanParams = Object.entries(rest).reduce(
      (acc, [key, value]) => {
        if (value !== "" && value !== undefined && value !== null) {
          acc[key] = value;
        }
        return acc;
      },
      {} as Record<string, string | number>,
    );

    return {
      ...cleanParams,
      ...(sortBy && { sort: sortBy }),
    };
  }, [filters]);

  // 웹용 게시글 목록 조회 (필터 params 전달)
  const { data: postsData, isLoading: isPostsLoading } = useWebPostList(
    boardUID || "",
    apiParams,
    {
      // ! 임시처리 어떻게 개선할지 체크좀 해보자 (게시글 삭제시만 리스트 무효화가 안되네 )
      enabled: !!boardUID,
      staleTime: 0,
      refetchOnMount: "always",
      refetchOnReconnect: "always",
    },
  );

  // 해시태그 목록 조회 (category 필터가 있으면 해당 카테고리의 태그만 조회)
  const { data: tagsData } = useWebPostTags(
    boardUID || "",
    { category: filters.category !== "all" ? filters.category : undefined },
    { enabled: !!boardUID },
  );

  // 태그 배열 추출
  const tags = useMemo(() => {
    return tagsData?.data || [];
  }, [tagsData]);

  // 게시글 생성/수정/삭제 완료 메시지 수신 시 목록 새로고침
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      const { type } = event.data;

      // 게시글 생성, 수정, 삭제 시 목록 새로고침
      if (
        type === "POST_CREATED" ||
        type === "POST_UPDATED" ||
        type === "POST_DELETED"
      ) {
        // enabled 조건과 무관하게 강제로 쿼리 재실행
        queryClient.refetchQueries({
          predicate: query =>
            query.queryKey[0] === "webPost" &&
            query.queryKey[1] === "list" &&
            query.queryKey[2] === boardUID,
        });
      }
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [queryClient, boardUID]);

  // 필터 변경 핸들러 (useCallback으로 메모이제이션)
  const handleFilterChange = useCallback((newFilters: FilterParams) => {
    setFilters(prevFilters => {
      // 이전 값과 동일하면 업데이트하지 않음 (불필요한 리렌더링 방지)
      if (JSON.stringify(prevFilters) === JSON.stringify(newFilters)) {
        // console.log("✅ [handleFilterChange] 동일한 필터, 업데이트 생략");
        return prevFilters;
      }

      // 페이지 변경만 발생했는지 확인 (다른 필터는 변경되지 않음)
      const isOnlyPageChange =
        prevFilters.searchType === newFilters.searchType &&
        prevFilters.searchValue === newFilters.searchValue &&
        prevFilters.sortBy === newFilters.sortBy &&
        prevFilters.category === newFilters.category &&
        prevFilters.status === newFilters.status &&
        prevFilters.periodStatus === newFilters.periodStatus &&
        prevFilters.hashtag === newFilters.hashtag;

      if (isOnlyPageChange) {
        // 페이지만 변경된 경우 page 유지

        return { ...prevFilters, ...newFilters, limit: 10 };
      }

      // newFilters에 page가 없으면 기존 page 유지 (새로고침 시 page 보존)
      const page =
        newFilters.page !== undefined ? newFilters.page : prevFilters.page;

      // 실제 검색/필터가 변경되었는지 확인
      // 빈 문자열과 undefined를 동일하게 취급 (useTemplateFilters가 빈 값을 undefined로 전달)
      const normalizeValue = (val: string | undefined) => val || "";
      const isFilterChanged =
        prevFilters.searchType !== newFilters.searchType ||
        prevFilters.searchValue !== newFilters.searchValue ||
        prevFilters.category !== newFilters.category ||
        normalizeValue(prevFilters.status) !==
          normalizeValue(newFilters.status) ||
        normalizeValue(prevFilters.periodStatus) !==
          normalizeValue(newFilters.periodStatus) ||
        normalizeValue(prevFilters.hashtag) !==
          normalizeValue(newFilters.hashtag);

      const result = {
        ...newFilters,
        page: isFilterChanged ? 1 : page,
        limit: 10,
      };

      return result;
    });
  }, []);

  // 페이지 변경 핸들러
  const handlePageChange = useCallback((newPage: number) => {
    setFilters(prev => ({ ...prev, page: newPage }));
  }, []);

  const isLoading = isConfigLoading || isPostsLoading;

  // Container 요소 참조 (높이 측정용)
  const containerRef = useRef<HTMLDivElement>(null);

  // 게시글 생성 팝업 열기 (독립 iframe)
  const handleCreatePost = useCallback(() => {
    if (!widgetUID) return;

    // 팝업 모달 URL 생성
    const popupUrl = `/modal/post-create/${widgetUID}`;
    const fullUrl = `${window.location.origin}${popupUrl}`;

    // 부모 창에 팝업 열기 메시지 전송
    window.parent.postMessage(
      {
        type: "OPEN_BOARD_MODAL",
        modalId: "post-create",
        url: fullUrl,
      },
      "*",
    );
  }, [widgetUID]);

  // 게시글 목록 데이터 추출 (메모이제이션)
  const posts = useMemo(() => {
    return postsData?.data?.items || [];
  }, [postsData?.data?.items]);

  // 페이지네이션 데이터 (메모이제이션) - 기본값 설정
  const paginationData = useMemo(() => {
    if (postsData?.data) {
      return postsData.data;
    }
    // 데이터가 없을 때 기본값
    return {
      totalCount: 0,
      currentPage: 1,
      totalPages: 1,
      items: [],
    };
  }, [postsData?.data]);

  // widgetConfig 추출 (템플릿별 설정)
  const widgetConfig = widgetConfigData?.config as
    | Record<string, unknown>
    | undefined;

  // 템플릿 컴포넌트 (메모이제이션)
  const TemplateComponent = useMemo(() => {
    const template = templateId ? getTemplate(templateId) : null;
    return template?.component;
  }, [templateId]);

  // iframe 높이 자동 조절
  // dependencies: 페이지나 게시물 개수가 변경될 때 높이 재계산
  useIframeHeight(containerRef, {
    dependencies: [filters.page, posts.length, paginationData.totalPages],
  });

  // 읽기 권한 체크 (useMemo로 인증 정보 변경 시 재계산)
  const readConfig = boardConfigData?.boardAuthConfig?.readConfig;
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
      "LIST", // 리스트 뷰어는 LIST 스코프 적용
    );

    // "[WidgetViewer] 읽기 권한 체크:", {
    //   memberID,
    //   groupNo,
    //   isAdmin,
    //   readConfig,
    //   hasPermission,
    //

    return hasPermission;
  }, [readConfig, memberID, groupNo, isAdmin, isInitialized]);

  // 쓰기 권한 체크 (useMemo로 인증 정보 변경 시 재계산)
  const writeConfig = boardConfigData?.boardAuthConfig?.writeConfig;
  const hasWritePermission = useMemo(() => {
    // SDK로부터 회원 정보를 아직 받지 못한 경우 대기
    if (!isInitialized) {
      return false; // 초기화 전에는 쓰기 권한 없음
    }

    if (!writeConfig) {
      return true; // 권한 설정 없으면 기본 허용
    }

    return checkWritePermission(writeConfig, memberID, groupNo, isAdmin);
  }, [
    writeConfig,
    memberID,
    groupNo,
    isAdmin,
    isInitialized,
    checkWritePermission,
  ]);

  // 읽기 권한 없을 시 에러 출력 (뒤로가기는 주석 처리)
  useEffect(() => {
    if (boardConfigData && !hasReadPermission) {
      console.error("[WidgetViewer] ❌ 읽기 권한이 없습니다.");
      // window.history.back(); // 임시 주석 처리
    }
  }, [boardConfigData, hasReadPermission]);

  // Early returns (모든 Hook 호출 후)
  if (isLoading) {
    return <LoadingContainer>Loading...</LoadingContainer>;
  }

  if (!widgetConfigData) {
    return (
      <ErrorContainer>
        위젯을 찾을 수 없습니다. <br />
        관리자에게 문의해주세요
      </ErrorContainer>
    );
  }

  if (!boardConfigData) {
    return <ErrorContainer>게시판을 찾을 수 없습니다.</ErrorContainer>;
  }

  // 금호에서만 예외적으로 사용함
  // 제출폼 게시판 모드 체크 (useSubmissionForm이 "Y"일 경우)
  const useSubmissionForm = boardConfigData?.useSubmissionForm;
  const readOwnPostsOnly =
    boardConfigData?.boardAuthConfig?.readConfig?.readOwnPostsOnly;

  if (useSubmissionForm === "Y") {
    // 내글만보기 Y + 회원(memberID 있음) → 리스트 노출 (제출폼 미노출)
    if (readOwnPostsOnly === "Y" && memberID !== null) {
      // 제출폼을 노출하지 않고 기존 리스트 로직으로 진행
    } else {
      // 그 외의 경우 (내글만보기 X 또는 내글만보기 Y + 비회원) → 제출폼 노출
      return (
        <PostSubmissionFormViewer
          boardUID={boardUID || ""}
          boardConfig={boardConfigData}
        />
      );
    }
  }

  // 읽기 권한 없으면 안내 메시지 표시
  if (!hasReadPermission) {
    return (
      <PermissionDeniedContainer>
        {memberID === null ? (
          // 비회원
          <PermissionDeniedMessage>
            <h3>회원 전용 게시판입니다</h3>
            <p>로그인 후 이용해주세요</p>
          </PermissionDeniedMessage>
        ) : (
          // 회원이지만 등급 부족
          <PermissionDeniedMessage>
            <h3>접근 권한이 없습니다</h3>
            <p>특정 회원 등급만 열람 가능한 게시판입니다</p>
          </PermissionDeniedMessage>
        )}
      </PermissionDeniedContainer>
    );
  }

  if (!TemplateComponent) {
    return (
      <Container>
        <ErrorContainer>알 수 없는 템플릿입니다.</ErrorContainer>
      </Container>
    );
  }

  return (
    <Container ref={containerRef}>
      <TemplateComponent
        widgetConfig={
          {
            ...widgetConfig,
            // Runtime props 주입
            useCreateButton: hasWritePermission,
            createButtonText: "글쓰기",
            onCreatePost: handleCreatePost,
          } as any
        }
        posts={posts}
        paginationData={paginationData}
        onFilterChange={handleFilterChange}
        initialFilters={filters}
        tags={tags}
      />
      {((widgetConfig as any)?.usePagination !== false || isListMode) && (
        <WidgetPagination
          currentPage={paginationData.currentPage || 1}
          totalPages={paginationData.totalPages || 1}
          onPageChange={handlePageChange}
        />
      )}
    </Container>
  );
};

export default PostListViewer;

const Container = styled.div`
  width: 100%;
  min-height: 0;
  background-color: #fff;
  padding: 0;
  margin: 0;
  container-type: inline-size; // 추가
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
  align-items: center;
  justify-content: center;
  min-height: 300px;
  font-size: 1.6rem;
  color: var(--primaryColor);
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
