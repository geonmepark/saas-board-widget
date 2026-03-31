import { useEffect, RefObject, DependencyList } from "react";

/**
 * iframe 높이 자동 조절 훅
 *
 * Container Queries로 인한 레이아웃 변경을 감지하여
 * 부모 창에 iframe 높이를 전달합니다.
 *
 * @param containerRef - Container 요소의 ref (옵션, 있으면 우선 사용)
 * @param options - 추가 옵션
 * @param options.debounceDelay - window resize 이벤트 debounce 지연 시간 (기본값: 300ms)
 * @param options.dependencies - 높이 재계산을 트리거할 의존성 배열 (예: [posts.length, currentPage])
 */
export const useIframeHeight = (
  containerRef?: RefObject<HTMLElement | null>,
  options?: {
    debounceDelay?: number;
    dependencies?: DependencyList;
  },
) => {
  const debounceDelay = options?.debounceDelay ?? 300;
  const dependencies = options?.dependencies ?? [];

  useEffect(() => {
    const sendHeight = () => {
      // requestAnimationFrame을 두 번 사용하여 레이아웃이 완전히 안정화된 후 측정
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          // window.parent가 없으면 iframe이 아니므로 종료
          if (!window.parent || window.parent === window) {
            return;
          }

          // Container 요소가 있으면 우선 사용, 없으면 body/documentElement 사용
          let height = 0;
          if (containerRef?.current) {
            height = containerRef.current.scrollHeight;
          } else {
            // body와 documentElement 둘 다 측정하여 더 큰 값 사용
            const bodyHeight = document.body.scrollHeight;
            const htmlHeight = document.documentElement.scrollHeight;
            height = Math.max(bodyHeight, htmlHeight);
          }

          // 높이 검증 (0 이하 방지)
          if (height <= 0) {
            return;
          }

          window.parent.postMessage(
            {
              type: "sellkit-resize",
              height,
            },
            "*", // 모든 도메인에 전송 (보안은 SDK 쪽에서 origin 체크)
          );
        });
      });
    };

    // debounce 함수 - Container Queries 레이아웃 변경 대기
    let resizeTimeoutId: number | null = null;
    const debouncedSendHeight = () => {
      if (resizeTimeoutId) {
        clearTimeout(resizeTimeoutId);
      }
      resizeTimeoutId = window.setTimeout(() => {
        sendHeight();
        resizeTimeoutId = null;
      }, debounceDelay);
    };

    // ResizeObserver로 컨텐츠 크기 변경 감지
    const resizeObserver = new ResizeObserver(() => {
      sendHeight();
    });

    // Container 요소 관찰 (Container Queries 레이아웃 변경 감지)
    if (containerRef?.current) {
      resizeObserver.observe(containerRef.current);
    }
    // body와 documentElement도 관찰
    resizeObserver.observe(document.body);
    resizeObserver.observe(document.documentElement);

    // window resize 이벤트 리스너 추가 (브라우저 창 크기 변경 감지)
    // Container Queries로 인한 레이아웃 변경을 위해 debounce 적용
    window.addEventListener("resize", debouncedSendHeight);

    // 레이아웃이 안정화될 때까지 짧은 지연 후 높이 전송
    const timeoutId = setTimeout(sendHeight, 100);

    return () => {
      resizeObserver.disconnect();
      clearTimeout(timeoutId);
      window.removeEventListener("resize", debouncedSendHeight);
      if (resizeTimeoutId) {
        clearTimeout(resizeTimeoutId);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [containerRef, debounceDelay, ...dependencies]);
};
