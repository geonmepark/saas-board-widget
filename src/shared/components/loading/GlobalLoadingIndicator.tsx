import { useIsFetching, useIsMutating } from "@tanstack/react-query";
import styled, { keyframes } from "styled-components";

/**
 * Global Loading Indicator
 *
 * React Query의 전역 fetching/mutating 상태를 감지하여
 * Next.js의 loading.tsx와 유사한 중앙화된 로딩 UI를 제공합니다.
 *
 * @example
 * ```tsx
 * // App.tsx에 추가
 * <GlobalLoadingIndicator />
 * ```
 */
const GlobalLoadingIndicator = () => {
  const isFetching = useIsFetching(); // 현재 진행 중인 query 수
  const isMutating = useIsMutating(); // 현재 진행 중인 mutation 수

  const isLoading = isFetching > 0 || isMutating > 0;

  if (!isLoading) return null;

  return (
    <LoadingContainer>
      <LoadingBar />
    </LoadingContainer>
  );
};

export default GlobalLoadingIndicator;

// Styled Components
const progressAnimation = keyframes`
  0% {
    transform: translateX(-100%);
  }
  50% {
    transform: translateX(0%);
  }
  100% {
    transform: translateX(100%);
  }
`;

const LoadingContainer = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: transparent;
  z-index: 9999;
  overflow: hidden;
`;

const LoadingBar = styled.div`
  height: 100%;
  background: linear-gradient(
    90deg,
    transparent,
    var(--accent-9, #3b82f6),
    transparent
  );
  animation: ${progressAnimation} 1.5s ease-in-out infinite;
  width: 50%;
`;
