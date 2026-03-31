import { useRef, useEffect, useState, useCallback } from "react";

export interface UseHorizontalDragOptions {
  enabled?: boolean;
  scrollSpeed?: number;
  dragThreshold?: number;
}

export interface UseHorizontalDragReturn {
  scrollRef: React.RefObject<HTMLDivElement | null>;
  isDragging: boolean;
  isScrollable: boolean;
  canScrollLeft: boolean;
  canScrollRight: boolean;
}

/**
 * 수평 드래그 스크롤 커스텀 훅
 *
 * 마우스 드래그로 좌우 스크롤 가능하며, 엣지 페이드 표시를 위한 스크롤 위치 추적 기능 제공
 *
 * @param options - 훅 설정 옵션
 * @returns 스크롤 ref, 드래그 상태, 스크롤 가능 여부 등
 */
export const useHorizontalDrag = (
  options: UseHorizontalDragOptions = {},
): UseHorizontalDragReturn => {
  const { enabled = true, scrollSpeed = 1, dragThreshold = 5 } = options;

  const scrollRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isScrollable, setIsScrollable] = useState(false);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  // 드래그 상태 추적 (ref로 관리하여 re-render 방지)
  const dragState = useRef({
    isMouseDown: false,
    startX: 0,
    scrollLeft: 0,
    hasDragged: false,
  });

  // 관성 스크롤을 위한 속도 추적
  const velocityTracker = useRef({
    lastX: 0,
    lastTime: 0,
    velocity: 0,
  });

  // 관성 스크롤 애니메이션 ID 추적
  const momentumAnimationId = useRef<number | null>(null);

  // 스크롤 위치 체크 (엣지 페이드용)
  const checkScrollPosition = useCallback(() => {
    const element = scrollRef.current;
    if (!element) return;

    const { scrollLeft, scrollWidth, clientWidth } = element;
    const THRESHOLD = 5;

    // 왼쪽으로 스크롤 가능한지 (5px threshold)
    setCanScrollLeft(scrollLeft > THRESHOLD);

    // 오른쪽으로 스크롤 가능한지 (5px threshold)
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - THRESHOLD);
  }, []);

  // 스크롤 가능 여부 체크
  const checkScrollable = useCallback(() => {
    const element = scrollRef.current;
    if (!element) return;

    const hasOverflow = element.scrollWidth > element.clientWidth;
    setIsScrollable(hasOverflow);

    // 스크롤이 불가능하면 페이드도 숨김
    if (!hasOverflow) {
      setCanScrollLeft(false);
      setCanScrollRight(false);
    } else {
      checkScrollPosition();
    }
  }, [checkScrollPosition]);

  // 관성 스크롤 적용
  const applyMomentum = useCallback((initialVelocity: number) => {
    let velocity = initialVelocity;
    const friction = 0.95; // 감속 계수
    const minVelocity = 0.1; // 최소 속도 (이하일 때 중단)

    const animate = () => {
      if (Math.abs(velocity) < minVelocity || !scrollRef.current) {
        momentumAnimationId.current = null;
        return;
      }

      scrollRef.current.scrollLeft -= velocity * 10;
      velocity *= friction;

      momentumAnimationId.current = requestAnimationFrame(animate);
    };

    momentumAnimationId.current = requestAnimationFrame(animate);
  }, []);

  // 마우스 다운 핸들러
  const handleMouseDown = useCallback(
    (e: MouseEvent) => {
      if (!enabled || !scrollRef.current) return;

      // 터치 디바이스는 네이티브 스크롤 사용
      if (window.matchMedia("(pointer: coarse)").matches) return;

      // 진행 중인 관성 스크롤 중단
      if (momentumAnimationId.current !== null) {
        cancelAnimationFrame(momentumAnimationId.current);
        momentumAnimationId.current = null;
      }

      dragState.current = {
        isMouseDown: true,
        startX: e.pageX - scrollRef.current.offsetLeft,
        scrollLeft: scrollRef.current.scrollLeft,
        hasDragged: false,
      };

      // 속도 추적 초기화
      velocityTracker.current = {
        lastX: e.pageX - scrollRef.current.offsetLeft,
        lastTime: Date.now(),
        velocity: 0,
      };

      if (scrollRef.current) {
        scrollRef.current.style.cursor = "grabbing";
      }
    },
    [enabled],
  );

  // 마우스 이동 핸들러
  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!dragState.current.isMouseDown || !scrollRef.current) return;

      e.preventDefault();

      const x = e.pageX - scrollRef.current.offsetLeft;
      const walk = (x - dragState.current.startX) * scrollSpeed;

      // 드래그 threshold 체크
      if (Math.abs(walk) > dragThreshold) {
        dragState.current.hasDragged = true;
        setIsDragging(true);
      }

      scrollRef.current.scrollLeft = dragState.current.scrollLeft - walk;

      // 속도 계산 (관성 스크롤용)
      const now = Date.now();
      const dt = now - velocityTracker.current.lastTime;
      if (dt > 0) {
        const dx = x - velocityTracker.current.lastX;
        velocityTracker.current.velocity = dx / dt;
      }
      velocityTracker.current.lastX = x;
      velocityTracker.current.lastTime = now;
    },
    [scrollSpeed, dragThreshold],
  );

  // 마우스 업 핸들러
  const handleMouseUp = useCallback(() => {
    if (!scrollRef.current) return;

    dragState.current.isMouseDown = false;

    // 관성 스크롤 적용 (드래그했고 충분한 속도가 있을 때만)
    const { velocity } = velocityTracker.current;
    if (dragState.current.hasDragged && Math.abs(velocity) > 0.5) {
      applyMomentum(velocity);
    }

    if (isScrollable) {
      scrollRef.current.style.cursor = "grab";
    } else {
      scrollRef.current.style.cursor = "default";
    }

    // isDragging 상태를 약간 지연시켜 클릭 이벤트 방지
    setTimeout(() => {
      setIsDragging(false);
      dragState.current.hasDragged = false;
    }, 0);
  }, [isScrollable, applyMomentum]);

  // 마우스 리브 핸들러
  const handleMouseLeave = useCallback(() => {
    if (!scrollRef.current) return;

    // 드래그 중이었다면 관성 스크롤 적용
    const { velocity } = velocityTracker.current;
    if (
      dragState.current.isMouseDown &&
      dragState.current.hasDragged &&
      Math.abs(velocity) > 0.5
    ) {
      applyMomentum(velocity);
    }

    dragState.current.isMouseDown = false;

    if (isScrollable) {
      scrollRef.current.style.cursor = "grab";
    } else {
      scrollRef.current.style.cursor = "default";
    }

    setIsDragging(false);
    dragState.current.hasDragged = false;
  }, [isScrollable, applyMomentum]);

  // 이벤트 리스너 및 옵저버 설정
  useEffect(() => {
    const element = scrollRef.current;
    if (!element || !enabled) return undefined;

    // 터치 디바이스는 드래그 비활성화
    if (window.matchMedia("(pointer: coarse)").matches) {
      // 초기 스크롤 위치 체크만 수행
      checkScrollable();
      element.addEventListener("scroll", checkScrollPosition, {
        passive: true,
      });

      return () => {
        element.removeEventListener("scroll", checkScrollPosition);
      };
    }

    // 마우스 이벤트 리스너 추가
    element.addEventListener("mousedown", handleMouseDown);
    element.addEventListener("mousemove", handleMouseMove);
    element.addEventListener("mouseup", handleMouseUp);
    element.addEventListener("mouseleave", handleMouseLeave);

    // 스크롤 이벤트 리스너 (페이드 표시용)
    element.addEventListener("scroll", checkScrollPosition, { passive: true });

    // ResizeObserver로 컨테이너 크기 변경 감지
    const resizeObserver = new ResizeObserver(checkScrollable);
    resizeObserver.observe(element);

    // 초기 체크
    checkScrollable();

    // 초기 커서 설정
    element.style.cursor = isScrollable ? "grab" : "default";

    // Cleanup
    return () => {
      element.removeEventListener("mousedown", handleMouseDown);
      element.removeEventListener("mousemove", handleMouseMove);
      element.removeEventListener("mouseup", handleMouseUp);
      element.removeEventListener("mouseleave", handleMouseLeave);
      element.removeEventListener("scroll", checkScrollPosition);
      resizeObserver.disconnect();

      // 진행 중인 관성 스크롤 중단
      if (momentumAnimationId.current !== null) {
        cancelAnimationFrame(momentumAnimationId.current);
        momentumAnimationId.current = null;
      }
    };
  }, [
    enabled,
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
    handleMouseLeave,
    checkScrollable,
    checkScrollPosition,
    isScrollable,
  ]);

  return {
    scrollRef,
    isDragging,
    isScrollable,
    canScrollLeft,
    canScrollRight,
  };
};
