import { useRef, useEffect } from "react";
import styled from "styled-components";
import { useHorizontalDrag } from "@/shared/hooks/useHorizontalDrag";

interface ButtonTabProps {
  tabs: Array<{ label: string; value: string }>;
  activeTab: string;
  onTabChange: (value: string) => void;
}

export const ButtonTab = ({ tabs, activeTab, onTabChange }: ButtonTabProps) => {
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
    <Wrapper>
      <FadeLeft $show={canScrollLeft} aria-hidden="true" />
      <ButtonTabContainer
        ref={scrollRef}
        role="tablist"
        aria-label="카테고리 탭"
        className={isDragging ? "dragging" : ""}
      >
        {tabs.map(tab => {
          const isActive = activeTab === tab.value;
          return (
            <TabButton
              key={tab.value}
              ref={isActive ? activeTabRef : null}
              role="tab"
              aria-selected={isActive}
              aria-controls={`tabpanel-${tab.value}`}
              $active={isActive}
              onClick={e => {
                if (isDragging) {
                  e.preventDefault();
                  return;
                }
                onTabChange(tab.value);
              }}
            >
              {tab.label}
            </TabButton>
          );
        })}
      </ButtonTabContainer>
      <FadeRight $show={canScrollRight} aria-hidden="true" />
    </Wrapper>
  );
};

const Wrapper = styled.div`
  position: relative;
  margin-bottom: 4rem;

  @container (max-width: 768px) {
    margin-bottom: 3rem;
  }
`;

const ButtonTabContainer = styled.div`
  display: flex;
  gap: 1rem;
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

  /* 컨텐츠가 넘치지 않을 때만 중앙 정렬 */
  justify-content: center;

  > * {
    flex-shrink: 0;
  }

  @container (max-width: 768px) {
    gap: 0.8rem;
  }
`;

const FadeLeft = styled.div<{ $show: boolean }>`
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

const FadeRight = styled.div<{ $show: boolean }>`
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

const TabButton = styled.button<{ $active?: boolean }>`
  flex-shrink: 0;
  white-space: nowrap;
  padding: 1.2rem 3rem;
  font-size: 1.4rem;
  font-weight: ${props => (props.$active ? "700" : "500")};
  color: ${props => (props.$active ? "#fff" : "#666")};
  background-color: ${props =>
    props.$active ? "var(--primaryColor)" : "#f5f5f5"};
  border: 1px solid
    ${props => (props.$active ? "var(--primaryColor)" : "#e0e0e0")};
  border-radius: 50px;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background-color: ${props => (props.$active ? "#c53030" : "#e0e0e0")};
    border-color: ${props => (props.$active ? "#c53030" : "#999")};
  }

  @container (max-width: 768px) {
    font-size: 1.3rem;
    padding: 1rem 2.4rem;
  }
`;
