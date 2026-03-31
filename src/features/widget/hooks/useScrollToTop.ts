/**
 * useScrollToTop - 페이지 전환 시 자동 스크롤 최상단 이동 훅
 *
 * iframe 위젯에서 React Router의 location 변경을 감지하여
 * 부모 window에 스크롤 요청 메시지를 전송합니다.
 *
 * ## 동작 방식
 * 1. pathname 변경 또는 page 파라미터 변경 감지
 * 2. 부모 window에 SCROLL_TO_TOP 메시지 전송
 * 3. SDK에서 메시지 수신 후 iframe 위치로 스크롤 (200px 오프셋)
 *
 * ## 스크롤 조건
 * - ✅ 리스트 ↔ 상세 페이지 이동 (pathname 변경)
 * - ✅ 페이지네이션 (page 파라미터 변경)
 * - ❌ 초기 페이지 로드/새로고침
 * - ❌ 필터/탭/검색 등 다른 파라미터 변경
 * - ❌ skipScroll state가 있는 경우 (useParentUrlSync 초기화)
 *
 * ## 사용 예시
 * ```typescript
 * const PostListViewer = () => {
 *   useScrollToTop(); // pathname 또는 page 변경 시 자동 스크롤
 *   // ...
 * }
 * ```
 */

import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import type { ScrollToTopMessage } from "@/embed/types";

interface UseScrollToTopOptions {
  /**
   * 훅 활성화 여부 (기본값: true)
   */
  enabled?: boolean;

  /**
   * 스크롤 지연 시간 (ms)
   * iframe 높이 조절이 완료된 후 스크롤하기 위한 딜레이
   * 기본값: 100ms
   */
  delay?: number;
}

// 최초 페이지 로드 여부를 추적하는 모듈 레벨 변수
// 페이지 새로고침 시 true로 리셋되고, SPA 내비게이션 중에는 false로 유지됨
let isInitialPageLoad = true;

export const useScrollToTop = (options: UseScrollToTopOptions = {}) => {
  const { enabled = true, delay = 100 } = options;
  const location = useLocation();

  // 이전 값 추적 (null로 초기화하여 첫 실행 감지)
  const prevLocationRef = useRef<{ pathname: string; page: number } | null>(null);

  useEffect(() => {
    if (!enabled) return undefined;

    // 현재 page 파라미터 가져오기
    const searchParams = new URLSearchParams(location.search);
    const currentPage = Number(searchParams.get("page")) || 1;

    // 첫 실행 시 처리
    if (prevLocationRef.current === null) {
      prevLocationRef.current = {
        pathname: location.pathname,
        page: currentPage,
      };

      // 초기 페이지 로드인 경우 스크롤하지 않음
      if (isInitialPageLoad) {
        isInitialPageLoad = false;
        return undefined;
      }

      // skipScroll이 있으면 스크롤 안함 (useParentUrlSync 초기화)
      if (location.state && (location.state as any).skipScroll) {
        return undefined;
      }

      // SPA 내비게이션으로 컴포넌트가 마운트된 경우 스크롤
      const timer = setTimeout(() => {
        try {
          const message: ScrollToTopMessage = {
            type: "SCROLL_TO_TOP",
          };

          if (window.parent !== window) {
            window.parent.postMessage(message, "*");
          }
        } catch (error) {
          console.error("[useScrollToTop] 스크롤 요청 실패:", error);
        }
      }, delay);

      return () => clearTimeout(timer);
    }

    // skipScroll 체크 (useParentUrlSync 초기화 시 발생하는 navigate는 스크롤 안함)
    if (location.state && (location.state as any).skipScroll) {
      // skipScroll이어도 다음 변경 감지를 위해 값 업데이트
      prevLocationRef.current = {
        pathname: location.pathname,
        page: currentPage,
      };
      return undefined;
    }

    // 스크롤 조건 판단: pathname 변경 OR page 파라미터 변경
    const pathnameChanged = location.pathname !== prevLocationRef.current.pathname;
    const pageChanged = currentPage !== prevLocationRef.current.page;
    const shouldScroll = pathnameChanged || pageChanged;

    // 값 업데이트
    prevLocationRef.current = {
      pathname: location.pathname,
      page: currentPage,
    };

    // 조건 만족 시에만 스크롤
    if (shouldScroll) {
      // iframe 높이 조절이 완료된 후 스크롤하도록 딜레이 적용
      const timer = setTimeout(() => {
        try {
          const message: ScrollToTopMessage = {
            type: "SCROLL_TO_TOP",
          };

          // 부모 window에 스크롤 요청 메시지 전송
          if (window.parent !== window) {
            window.parent.postMessage(message, "*");
          }
        } catch (error) {
          console.error("[useScrollToTop] 스크롤 요청 실패:", error);
        }
      }, delay);

      return () => clearTimeout(timer);
    }

    return undefined;
  }, [location.state, location.pathname, location.search, enabled, delay]);
};
