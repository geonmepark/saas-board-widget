import { Skeleton, Flex, Box } from "@radix-ui/themes";
import styled from "styled-components";

/**
 * Page Loading Skeleton
 *
 * 페이지별 로딩 상태를 표시하는 Skeleton UI
 * React Query의 isLoading 상태와 함께 사용
 *
 * @example
 * ```tsx
 * const { data, isLoading } = useDashboardList();
 *
 * if (isLoading) return <PageLoadingSkeleton />;
 * ```
 */
export const PageLoadingSkeleton = () => {
  return (
    <SkeletonContainer>
      <Flex direction="column" gap="4">
        {/* Header skeleton */}
        <Skeleton height="40px" />

        {/* Content cards skeleton */}
        <Flex gap="4" wrap="wrap">
          {[1, 2, 3].map(i => (
            <Box key={i} style={{ flex: "1 1 300px" }}>
              <Skeleton height="200px" />
            </Box>
          ))}
        </Flex>

        {/* Table skeleton */}
        <Flex direction="column" gap="2">
          {[1, 2, 3, 4, 5].map(i => (
            <Skeleton key={i} height="60px" />
          ))}
        </Flex>
      </Flex>
    </SkeletonContainer>
  );
};

/**
 * Card Loading Skeleton
 *
 * 카드 형태의 로딩 Skeleton
 */
export const CardLoadingSkeleton = () => {
  return (
    <Flex direction="column" gap="3" p="4">
      <Skeleton height="24px" width="60%" />
      <Skeleton height="16px" width="40%" />
      <Skeleton height="120px" />
      <Flex gap="2">
        <Skeleton height="36px" style={{ flex: 1 }} />
        <Skeleton height="36px" style={{ flex: 1 }} />
      </Flex>
    </Flex>
  );
};

/**
 * Table Loading Skeleton
 *
 * 테이블 형태의 로딩 Skeleton
 */
export const TableLoadingSkeleton = ({ rows = 5 }: { rows?: number }) => {
  return (
    <Flex direction="column" gap="2">
      {/* Header */}
      <Skeleton height="48px" />

      {/* Rows */}
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} height="60px" />
      ))}
    </Flex>
  );
};

/**
 * List Loading Skeleton
 *
 * 리스트 형태의 로딩 Skeleton
 */
export const ListLoadingSkeleton = ({ items = 5 }: { items?: number }) => {
  return (
    <Flex direction="column" gap="3">
      {Array.from({ length: items }).map((_, i) => (
        <Flex key={i} align="center" gap="3">
          <Skeleton
            width="48px"
            height="48px"
            style={{ borderRadius: "50%" }}
          />
          <Flex direction="column" gap="2" style={{ flex: 1 }}>
            <Skeleton height="16px" width="70%" />
            <Skeleton height="12px" width="40%" />
          </Flex>
        </Flex>
      ))}
    </Flex>
  );
};

/**
 * Post List Loading Skeleton
 *
 * 게시글 리스트 페이지용 로딩 Skeleton
 * 테이블 형태의 게시글 목록을 표시하는 페이지에 사용
 */
export const PostListLoadingSkeleton = ({ rows = 5 }: { rows?: number }) => {
  return (
    <SkeletonContainer>
      <Flex direction="column" gap="3">
        {/* 헤더 영역 */}
        <Flex align="center" justify="between">
          <Skeleton height="32px" width="200px" />
          <Skeleton height="40px" width="120px" />
        </Flex>

        {/* 테이블 헤더 */}
        <Skeleton height="48px" />

        {/* 테이블 행들 */}
        {Array.from({ length: rows }).map((_, i) => (
          <Flex key={i} align="center" gap="2">
            <Skeleton height="60px" style={{ flex: 1 }} />
          </Flex>
        ))}
      </Flex>
    </SkeletonContainer>
  );
};

/**
 * Modal Loading Skeleton
 *
 * 모달 내부에서 사용하는 로딩 Skeleton
 * 폼 형태의 모달에 적합한 구조
 */
export const ModalLoadingSkeleton = () => {
  return (
    <ModalSkeletonContainer>
      <Flex direction="column" gap="4">
        {/* 섹션 1: 비회원 정보 */}
        <SectionContainer>
          <SectionHeader>
            <Skeleton height="20px" width="120px" />
          </SectionHeader>
          <Flex direction="column" gap="3" style={{ padding: "0 20px" }}>
            {/* 작성자 이름 */}
            <FieldContainer>
              <Skeleton height="16px" width="100px" />
              <Skeleton height="40px" />
            </FieldContainer>
            {/* 이메일 */}
            <FieldContainer>
              <Skeleton height="16px" width="60px" />
              <Skeleton height="40px" />
            </FieldContainer>
            {/* 비밀번호 */}
            <FieldContainer>
              <Skeleton height="16px" width="80px" />
              <Skeleton height="40px" />
            </FieldContainer>
          </Flex>
        </SectionContainer>

        {/* 섹션 2: 게시판 정보 */}
        <SectionContainer>
          <SectionHeader>
            <Skeleton height="20px" width="150px" />
          </SectionHeader>
          <Flex direction="column" gap="3" style={{ padding: "0 20px" }}>
            {/* 제목 */}
            <FieldContainer>
              <Skeleton height="16px" width="40px" />
              <Skeleton height="40px" />
            </FieldContainer>
            {/* 부제목 */}
            <FieldContainer>
              <Skeleton height="16px" width="60px" />
              <Skeleton height="40px" />
            </FieldContainer>
            {/* 카테고리/상태 */}
            <Flex gap="3">
              <FieldContainer style={{ flex: 1 }}>
                <Skeleton height="16px" width="70px" />
                <Skeleton height="40px" />
              </FieldContainer>
              <FieldContainer style={{ flex: 1 }}>
                <Skeleton height="16px" width="50px" />
                <Skeleton height="40px" />
              </FieldContainer>
            </Flex>
            {/* 파일 첨부 */}
            <FieldContainer>
              <Skeleton height="16px" width="80px" />
              <Skeleton height="100px" />
            </FieldContainer>
            {/* 내용 (에디터) */}
            <FieldContainer>
              <Skeleton height="16px" width="50px" />
              <Skeleton height="300px" />
            </FieldContainer>
          </Flex>
        </SectionContainer>
      </Flex>
    </ModalSkeletonContainer>
  );
};

/**
 * Post Detail Loading Skeleton
 *
 * 게시글 상세 페이지용 로딩 Skeleton
 * 상세 정보를 표시하는 페이지에 사용
 */
export const PostDetailLoadingSkeleton = () => {
  return (
    <DetailSkeletonContainer>
      <Flex direction="column" gap="4">
        {/* 헤더 영역 */}
        <Flex direction="column" gap="2">
          <Skeleton height="32px" width="70%" />
          <Skeleton height="20px" width="50%" />
        </Flex>

        {/* 메타 정보 */}
        <Flex align="center" gap="3" wrap="wrap">
          <Skeleton height="24px" width="100px" />
          <Skeleton height="24px" width="120px" />
          <Skeleton height="24px" width="80px" />
        </Flex>

        {/* 구분선 */}
        <Skeleton height="1px" />

        {/* 본문 내용 */}
        <Flex direction="column" gap="3">
          <Skeleton height="20px" width="100%" />
          <Skeleton height="20px" width="95%" />
          <Skeleton height="20px" width="90%" />
          <Skeleton height="200px" width="100%" />
        </Flex>

        {/* 첨부 파일 영역 */}
        <Flex direction="column" gap="2">
          <Skeleton height="18px" width="100px" />
          <Flex gap="2" wrap="wrap">
            {[1, 2, 3].map(i => (
              <Skeleton key={i} height="80px" width="80px" />
            ))}
          </Flex>
        </Flex>

        {/* 댓글 영역 */}
        <Flex direction="column" gap="3">
          <Skeleton height="24px" width="80px" />
          {[1, 2].map(i => (
            <Flex
              key={i}
              direction="column"
              gap="2"
              style={{ padding: "16px" }}
            >
              <Flex align="center" gap="2">
                <Skeleton
                  width="32px"
                  height="32px"
                  style={{ borderRadius: "50%" }}
                />
                <Skeleton height="16px" width="100px" />
                <Skeleton height="14px" width="80px" />
              </Flex>
              <Skeleton height="16px" width="90%" />
              <Skeleton height="16px" width="70%" />
            </Flex>
          ))}
        </Flex>
      </Flex>
    </DetailSkeletonContainer>
  );
};

const SkeletonContainer = styled.div`
  padding: 24px;
  width: 100%;
`;

const ModalSkeletonContainer = styled.div`
  padding: 20px;
  width: 100%;
`;

const SectionContainer = styled.div`
  width: 100%;
`;

const SectionHeader = styled.div`
  border-bottom: 1px solid #ddd;
  padding: 0 20px 20px;
  margin-bottom: 20px;
`;

const FieldContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
`;

const DetailSkeletonContainer = styled.div`
  padding: 24px;
  width: 100%;
`;
