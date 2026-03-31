/**
 * ========================================================================
 * useParentUrlSync - iframe ↔ 부모 페이지 URL 상태 동기화 훅
 * ========================================================================
 *
 * ## 개요
 * iframe 내부의 라우팅/필터 상태를 부모 페이지 URL에 동기화하여
 * 새로고침 시에도 상태가 유지되도록 합니다.
 *
 * ## 핵심 메커니즘
 * 1. **부모 → iframe**: 초기 로드 시 부모 URL의 sellkit-* 파라미터를 읽어서 상태 복원
 * 2. **iframe → 부모**: URL 변경 시 postMessage로 부모에게 알려서 부모 URL 업데이트
 *
 * ## 주요 시나리오
 *
 * ### 시나리오 1: 새로고침 (상태 복원)
 * ```
 * [1] 사용자가 필터 적용
 *     iframe: /widget-viewer/BD1WG5?searchType=title&sortBy=recent
 *     부모: https://example.com/page?sellkit-searchType=title&sellkit-sortBy=recent
 *
 * [2] 사용자가 F5 (새로고침)
 *     → 부모 페이지 리로드
 *
 * [3] SDK의 createWidget 실행
 *     → 부모 URL에서 sellkit-* 추출
 *     → iframe src: https://board.entwiz.com/widget-viewer/BD1WG5?searchType=title&sortBy=recent
 *
 * [4] iframe 로드 후 useParentUrlSync 실행
 *     → URL 파라미터 읽기
 *     → PostListViewer의 useState 초기값에 반영
 *     → 필터 상태 복원 ✅
 * ```
 *
 * ### 시나리오 2: 필터 변경 (실시간 동기화)
 * ```
 * [1] 사용자가 검색 타입을 "title" → "content"로 변경
 *     → PostListViewer의 filters 상태 변경
 *     → React Router URL 업데이트: ?searchType=content&sortBy=recent
 *
 * [2] location 변경 감지
 *     → useParentUrlSync의 useEffect 실행
 *     → syncToParent() 호출
 *
 * [3] postMessage 전송
 *     → 부모에게: { type: "SELLKIT_URL_CHANGE", params: { searchType: "content", sortBy: "recent" } }
 *
 * [4] 부모의 handleUrlChange 실행
 *     → 부모 URL: https://example.com/page?sellkit-searchType=content&sellkit-sortBy=recent ✅
 * ```
 *
 * ### 시나리오 3: 상세 페이지 이동 (경로 동기화)
 * ```
 * [1] 사용자가 게시글 클릭
 *     → navigate(`/widget-viewer/BD1WG5/post/35`)
 *     → location.pathname 변경
 *
 * [2] useParentUrlSync 감지
 *     → syncToParent() 호출
 *     → postMessage: { type: "SELLKIT_URL_CHANGE", params: {}, path: "/widget-viewer/BD1WG5/post/35" }
 *
 * [3] 부모 URL 업데이트
 *     → https://example.com/page?sellkit-path=/widget-viewer/BD1WG5/post/35 ✅
 *
 * [4] 새로고침 시
 *     → SDK가 sellkit-path 감지
 *     → iframe src: https://board.entwiz.com/widget-viewer/BD1WG5/post/35
 *     → PostDetailViewer 렌더링 ✅
 * ```
 *
 * ## 핵심 설계 포인트
 * - **네임스페이스 분리**: sellkit- 접두사로 부모 페이지의 다른 파라미터와 충돌 방지
 * - **단방향 흐름**: iframe → 부모 (postMessage) → 부모 URL 업데이트 → 새로고침 시 iframe src 전달
 * - **초기 로드 플래그**: initialLoadRef로 무한 루프 방지
 * - **useCallback 최적화**: syncToParent를 메모이제이션하여 불필요한 재실행 방지
 * - **replace: true**: navigate 시 history 스택 오염 방지
 *
 * ## 사용 예시
 * ```typescript
 * // PostListViewer.tsx
 * const PostListViewer = () => {
 *   useParentUrlSync({ enabled: true });
 *   // 이제 모든 라우팅/필터 변경이 자동으로 부모 URL에 반영됩니다
 * }
 * ```
 *
 * @see src/embed/sdk.ts - 부모 측 URL 처리 로직
 * @see src/embed/types.ts - UrlChangeMessage 타입 정의
 */

import { useEffect, useRef, useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import type { UrlChangeMessage } from "@/embed/types";

interface UseParentUrlSyncOptions {
  enabled?: boolean;
  prefix?: string;
}

/**
 * iframe과 부모 페이지 간 URL 상태 동기화 훅
 *
 * - iframe 내부 URL 변경 시 부모 페이지에 메시지 전송
 * - 부모 페이지 URL에 sellkit- 접두사로 파라미터 저장
 * - 새로고침 시 부모 URL에서 상태 복원
 */
export const useParentUrlSync = (options: UseParentUrlSyncOptions = {}) => {
  const { enabled = true, prefix = "sellkit-" } = options;
  const location = useLocation();
  const navigate = useNavigate();
  const initialLoadRef = useRef(true);

  // 초기 로드 시 부모 URL에서 파라미터 가져오기
  useEffect(() => {
    if (!enabled || !initialLoadRef.current) return;

    try {
      const urlParams = new URLSearchParams(window.location.search);
      const parentParams: Record<string, string> = {};
      let hasSellkitParams = false;

      // sellkit- 접두사가 있는 파라미터 추출
      urlParams.forEach((value, key) => {
        if (key.startsWith(prefix)) {
          const cleanKey = key.replace(prefix, "");
          parentParams[cleanKey] = value;
          hasSellkitParams = true;
        }
      });

      // sellkit- 파라미터가 없으면 아무것도 하지 않음 (초기 로드 최적화)
      if (!hasSellkitParams) {
        return;
      }

      // path 파라미터가 있으면 라우팅
      const pathParam = parentParams.path;
      if (pathParam && pathParam !== location.pathname) {
        delete parentParams.path;
        const searchString = new URLSearchParams(parentParams).toString();
        navigate(`${pathParam}${searchString ? `?${searchString}` : ""}`, {
          replace: true,
          state: { skipScroll: true }, // 초기 로드 시 스크롤 방지
        });
        return;
      }

      // path는 없지만 다른 파라미터가 있는 경우, 현재 URL과 비교
      if (Object.keys(parentParams).length > 0) {
        const currentParams = new URLSearchParams(location.search);
        // 실제로 값이 다른지 확인
        const needsUpdate = Object.entries(parentParams).some(
          ([key, value]) => currentParams.get(key) !== value,
        );

        if (needsUpdate) {
          // 현재 파라미터와 부모 파라미터 병합
          const mergedParams = new URLSearchParams(location.search);
          Object.entries(parentParams).forEach(([key, value]) => {
            mergedParams.set(key, value);
          });

          navigate(`${location.pathname}?${mergedParams.toString()}`, {
            replace: true,
            state: { skipScroll: true },
          });
        }
      }
    } catch (error) {
      console.error("Failed to parse parent URL params:", error);
    } finally {
      initialLoadRef.current = false;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, prefix]);

  // 현재 URL 상태를 부모에게 전송
  const syncToParent = useCallback(
    (customParams?: Record<string, string | null>) => {
      if (!enabled) return;

      try {
        const searchParams = new URLSearchParams(location.search);
        const params: Record<string, string | null> = {};

        // 현재 검색 파라미터를 객체로 변환
        searchParams.forEach((value, key) => {
          params[key] = value;
        });

        // 커스텀 파라미터 병합
        if (customParams) {
          Object.assign(params, customParams);
        }

        const message: UrlChangeMessage = {
          type: "SELLKIT_URL_CHANGE",
          params,
          // path 동기화 활성화: 상세 페이지 새로고침 시 상태 복원을 위해 필요
          path: location.pathname,
        };

        // 부모 윈도우에 메시지 전송
        if (window.parent !== window) {
          window.parent.postMessage(message, "*");
        }
      } catch (error) {
        console.error("Failed to sync URL to parent:", error);
      }
    },
    [enabled, location.search, location.pathname],
  );

  // location 변경 시 자동 동기화
  useEffect(() => {
    if (!enabled || initialLoadRef.current) return;
    syncToParent();
  }, [enabled, syncToParent]);

  // 브라우저 뒤로가기 시 부모 URL 변경 감지
  useEffect(() => {
    if (!enabled) return undefined;

    const handleParentUrlChange = (event: MessageEvent) => {
      if (event.data.type !== "PARENT_URL_CHANGED") return;

      const params = event.data.params || {};

      // path 파라미터가 있으면 라우팅
      const pathParam = params["sellkit-path"];
      if (pathParam && pathParam !== location.pathname) {
        // sellkit- 접두사 제거하여 순수 파라미터만 추출
        const cleanParams: Record<string, string> = {};
        Object.entries(params).forEach(([key, value]) => {
          if (key.startsWith(prefix) && key !== "sellkit-path") {
            const cleanKey = key.replace(prefix, "");
            cleanParams[cleanKey] = value as string;
          }
        });

        const searchString = new URLSearchParams(cleanParams).toString();
        navigate(`${pathParam}${searchString ? `?${searchString}` : ""}`, {
          replace: true,
          state: { skipScroll: true }, // 뒤로가기 시 스크롤 방지
        });
      }
    };

    window.addEventListener("message", handleParentUrlChange);
    return () => {
      window.removeEventListener("message", handleParentUrlChange);
    };
  }, [enabled, prefix, location.pathname, navigate]);

  return {
    syncToParent,
  };
};
