import { memo, useRef, useEffect } from "react";
import styled from "styled-components";
import { useHorizontalDrag } from "@/shared/hooks/useHorizontalDrag";

interface Tab {
  label: string;
  value: string;
}

interface TabHeaderProps {
  tabs: Tab[];
  activeTab?: string;
  onTabChange?: (value: string) => void;
  variant?: "underline" | "text";
  equalWidth?: boolean;
  activeColor?: string;
}

const TabHeader = ({
  tabs,
  activeTab,
  onTabChange,
  variant = "underline",
  equalWidth,
  activeColor,
}: TabHeaderProps) => {
  const { scrollRef, isDragging, canScrollLeft, canScrollRight } =
    useHorizontalDrag();
  const activeTabRef = useRef<HTMLButtonElement>(null);

  // Active 탭 변경 시 중앙으로 스크롤
  useEffect(() => {
    if (activeTabRef.current && !isDragging) {
      activeTabRef.current.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
        inline: "center",
      });
    }
  }, [activeTab, isDragging]);

  return (
    <Wrapper $variant={variant}>
      <FadeLeft $show={canScrollLeft} />
      <Container ref={scrollRef} className={isDragging ? "dragging" : ""}>
        {tabs.map(tab => {
          const isActive = activeTab === tab.value;
          return (
            <TabButton
              key={tab.value}
              ref={isActive ? activeTabRef : null}
              $active={isActive}
              $variant={variant}
              $equalWidth={equalWidth}
              $activeColor={activeColor}
              onClick={e => {
                if (isDragging) {
                  e.preventDefault();
                  return;
                }
                onTabChange?.(tab.value);
              }}
            >
              {tab.label}
            </TabButton>
          );
        })}
      </Container>
      <FadeRight $show={canScrollRight} />
    </Wrapper>
  );
};

// React.memo로 props가 변경되지 않으면 리렌더링 방지
export default memo(TabHeader, (prevProps, nextProps) => {
  return (
    prevProps.activeTab === nextProps.activeTab &&
    prevProps.tabs === nextProps.tabs &&
    prevProps.onTabChange === nextProps.onTabChange &&
    prevProps.variant === nextProps.variant &&
    prevProps.equalWidth === nextProps.equalWidth &&
    prevProps.activeColor === nextProps.activeColor
  );
});

const Wrapper = styled.div<{ $variant: "underline" | "text" }>`
  position: relative;
  container-type: inline-size;
  border-bottom: ${props =>
    props.$variant === "underline" ? "1px solid #e0e0e0" : "none"};
  margin-bottom: ${props => (props.$variant === "underline" ? "4rem" : "0")};

  @container (max-width: 768px) {
    margin-bottom: ${props => (props.$variant === "underline" ? "3rem" : "0")};
  }
`;

const Container = styled.div`
  display: flex;
  gap: 0;
  overflow-x: auto;
  overflow-y: hidden;

  /* 스크롤바 숨기기 */
  scrollbar-width: none; /* Firefox */
  -ms-overflow-style: none; /* IE/Edge */
  &::-webkit-scrollbar {
    display: none; /* Chrome/Safari */
  }

  /* 커서 상태 */
  cursor: grab;
  user-select: none;

  &.dragging {
    cursor: grabbing;
    scroll-behavior: auto;
  }
`;

const FadeLeft = styled.div<{ $show: boolean }>`
  position: absolute;
  left: 0;
  top: 0;
  bottom: 1px;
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

const FadeRight = styled.div<{ $show: boolean }>`
  position: absolute;
  right: 0;
  top: 0;
  bottom: 1px;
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

const TabButton = styled.button<{
  $active?: boolean;
  $variant: "underline" | "text";
  $equalWidth?: boolean;
  $activeColor?: string;
}>`
  ${props =>
    props.$equalWidth
      ? "flex: 1; min-width: 0;"
      : "flex-shrink: 0; min-width: 100px;"}
  white-space: nowrap;
  padding: 1.6rem 2rem;
  font-size: 1.4rem;
  font-weight: ${props => (props.$active ? "700" : "400")};
  color: ${props => (props.$active ? props.$activeColor || "#000" : "#999")};
  background: none;
  border: none;
  border-bottom: ${props =>
    props.$variant === "underline"
      ? props.$active
        ? `2px solid ${props.$activeColor || "#000"}`
        : "2px solid transparent"
      : "none"};
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    color: ${props => props.$activeColor || "#000"};
  }

  @media (max-width: 590px) {
    font-size: 1.2rem;
    padding: 1.2rem 1rem;
    ${props => !props.$equalWidth && "min-width: 80px;"}
  }
`;
