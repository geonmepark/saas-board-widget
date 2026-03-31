import { memo } from "react";
import styled, { keyframes } from "styled-components";

interface CardSkeletonProps {
  imageRatio?: "1/1" | "4/3" | "3/2" | "16/9";
  showMeta?: boolean;
  className?: string;
}

/**
 * 카드 로딩 스켈레톤 컴포넌트
 * - 갤러리/그룹 템플릿의 카드 로딩 상태 표시
 * - 반응형 이미지 비율 지원
 */
const CardSkeleton = memo(
  ({ imageRatio = "4/3", showMeta = true, className }: CardSkeletonProps) => {
    return (
      <Container className={className}>
        <ImageSkeleton $ratio={imageRatio} />
        <Content>
          <TitleSkeleton />
          <DescriptionSkeleton />
          {showMeta && (
            <MetaRow>
              <MetaSkeleton $width="60px" />
              <MetaSkeleton $width="80px" />
            </MetaRow>
          )}
        </Content>
      </Container>
    );
  },
);

CardSkeleton.displayName = "CardSkeleton";

export default CardSkeleton;

// 카드 그리드용 스켈레톤 리스트
interface CardSkeletonGridProps {
  count?: number;
  columns?: {
    pc?: number;
    tablet?: number;
    mobile?: number;
  };
  gap?: string;
}

export const CardSkeletonGrid = memo(
  ({
    count = 8,
    columns = { pc: 4, tablet: 2, mobile: 1 },
    gap = "2rem",
  }: CardSkeletonGridProps) => {
    return (
      <Grid $columns={columns} $gap={gap}>
        {Array.from({ length: count }).map((_, index) => (
          <CardSkeleton key={index} />
        ))}
      </Grid>
    );
  },
);

CardSkeletonGrid.displayName = "CardSkeletonGrid";

// Animations
const shimmer = keyframes`
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
`;

// Styled Components
const SkeletonBase = styled.div`
  background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
  background-size: 200% 100%;
  animation: ${shimmer} 1.5s infinite;
  border-radius: 4px;
`;

const Container = styled.div`
  background-color: #fff;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  overflow: hidden;
`;

const ImageSkeleton = styled(SkeletonBase)<{ $ratio: string }>`
  width: 100%;
  aspect-ratio: ${props => props.$ratio.replace("/", " / ")};
`;

const Content = styled.div`
  padding: 2rem 1.6rem;
`;

const TitleSkeleton = styled(SkeletonBase)`
  height: 2rem;
  width: 80%;
  margin-bottom: 1.2rem;
`;

const DescriptionSkeleton = styled(SkeletonBase)`
  height: 1.4rem;
  width: 100%;
  margin-bottom: 0.8rem;
`;

const MetaRow = styled.div`
  display: flex;
  gap: 1rem;
  margin-top: 1.6rem;
`;

const MetaSkeleton = styled(SkeletonBase)<{ $width: string }>`
  height: 1.2rem;
  width: ${props => props.$width};
`;

const Grid = styled.div<{
  $columns: { pc?: number; tablet?: number; mobile?: number };
  $gap: string;
}>`
  display: grid;
  grid-template-columns: repeat(${props => props.$columns.pc || 4}, 1fr);
  gap: ${props => props.$gap};

  @container (max-width: 1024px) {
    grid-template-columns: repeat(${props => props.$columns.tablet || 2}, 1fr);
  }

  @container (max-width: 768px) {
    grid-template-columns: repeat(${props => props.$columns.mobile || 1}, 1fr);
  }
`;
