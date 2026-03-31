import { useEffect, useRef } from "react";
import styled from "styled-components";
import { useHorizontalDrag } from "@/shared/hooks/useHorizontalDrag";

interface HashtagFilterProps {
  tags: string[];
  activeTag: string;
  onTagClick: (tag: string) => void;
}

/**
 * 해시태그 필터 컴포넌트
 * - 게시판의 모든 해시태그를 pill 버튼으로 표시
 * - "전체" 버튼으로 필터 해제
 * - 클릭 시 해당 태그로 필터링
 */
const HashtagFilter = ({ tags, activeTag, onTagClick }: HashtagFilterProps) => {
  const { scrollRef, isDragging, canScrollLeft, canScrollRight } =
    useHorizontalDrag();
  const activeTagRef = useRef<HTMLButtonElement>(null);

  // "전체" 버튼 클릭 시 스크롤을 맨 왼쪽으로 이동
  useEffect(() => {
    if (scrollRef.current && activeTag === "") {
      scrollRef.current.scrollLeft = 0;
    }
  }, [activeTag]);

  // Active 태그 변경 시 중앙으로 스크롤
  useEffect(() => {
    if (activeTagRef.current && !isDragging && activeTag !== "") {
      activeTagRef.current.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
        inline: "center",
      });
    }
  }, [activeTag, isDragging]);

  // 태그가 없으면 렌더링하지 않음
  if (!tags || tags.length === 0) {
    return null;
  }

  return (
    <Wrapper>
      <FadeLeft $show={canScrollLeft} />
      <Container ref={scrollRef} className={isDragging ? "dragging" : ""}>
        <TagButton
          $active={activeTag === ""}
          onClick={e => {
            if (isDragging) {
              e.preventDefault();
              return;
            }
            onTagClick("");
          }}
        >
          전체
        </TagButton>
        {tags.map(tag => {
          const isActive = activeTag === tag;
          return (
            <TagButton
              key={tag}
              ref={isActive ? activeTagRef : null}
              $active={isActive}
              onClick={e => {
                if (isDragging) {
                  e.preventDefault();
                  return;
                }
                onTagClick(tag);
              }}
            >
              #{tag}
            </TagButton>
          );
        })}
      </Container>
      <FadeRight $show={canScrollRight} />
    </Wrapper>
  );
};

export default HashtagFilter;

// ===== Styled Components =====

const Wrapper = styled.div`
  position: relative;
  margin-bottom: 1.6rem;

  @container (max-width: 768px) {
    margin-bottom: 1.2rem;
  }
`;

const Container = styled.div`
  display: flex;
  gap: 0.8rem;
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

  > * {
    flex-shrink: 0;
  }

  @container (max-width: 768px) {
    gap: 0.6rem;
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

const TagButton = styled.button<{ $active: boolean }>`
  flex-shrink: 0;
  padding: 0.8rem 1.6rem;
  font-size: 1.4rem;
  font-weight: ${props => (props.$active ? "600" : "400")};
  color: ${props => (props.$active ? "#fff" : "#666")};
  background-color: ${props =>
    props.$active ? "var(--primaryColor)" : "#f5f5f5"};
  border: 1px solid
    ${props => (props.$active ? "var(--primaryColor)" : "#e0e0e0")};
  border-radius: 20px;
  cursor: pointer;
  transition: all 0.2s ease;
  white-space: nowrap;

  &:hover {
    background-color: ${props =>
      props.$active ? "var(--primaryColor)" : "#e8e8e8"};
    border-color: ${props =>
      props.$active ? "var(--primaryColor)" : "#d0d0d0"};
  }

  @container (max-width: 768px) {
    padding: 0.6rem 1.2rem;
    font-size: 1.3rem;
  }
`;
