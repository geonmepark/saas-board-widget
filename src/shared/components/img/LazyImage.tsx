import { memo, useEffect, useRef, useState } from "react";
import styled from "styled-components";
import NoImage from "@/assets/icons/noImage.svg?react";

interface LazyImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src?: string;
  alt?: string;
  rootMargin?: string;
}

/**
 * Lazy loading을 지원하는 이미지 컴포넌트
 * - Intersection Observer로 뷰포트 진입 시에만 이미지 로드
 * - 로드 실패 시 NoImage 폴백 표시
 * - memo로 불필요한 리렌더링 방지
 */
const LazyImage = memo(
  ({
    src,
    alt = "",
    width = "100%",
    height = "100%",
    rootMargin = "100px",
    className,
    style,
    ...rest
  }: LazyImageProps) => {
    const [isInView, setIsInView] = useState(false);
    const [isLoaded, setIsLoaded] = useState(false);
    const [hasError, setHasError] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    // src가 변경되면 상태 초기화
    useEffect(() => {
      setHasError(false);
      setIsLoaded(false);
    }, [src]);

    // Intersection Observer로 뷰포트 진입 감지
    useEffect(() => {
      const element = containerRef.current;
      if (!element) return () => {};

      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setIsInView(true);
            observer.disconnect();
          }
        },
        { rootMargin },
      );

      observer.observe(element);

      return () => observer.disconnect();
    }, [rootMargin]);

    // src가 없거나 에러 발생 시 NoImage 표시
    if (hasError || !src) {
      return (
        <Container ref={containerRef} className={className} style={style}>
          <NoImage
            width={width}
            height={height}
            style={{ display: "block", width: "100%", height: "100%" }}
          />
        </Container>
      );
    }

    return (
      <Container ref={containerRef} className={className} style={style}>
        {isInView ? (
          <StyledImage
            src={src}
            alt={alt}
            width={width}
            height={height}
            onLoad={() => setIsLoaded(true)}
            onError={() => setHasError(true)}
            $isLoaded={isLoaded}
            {...rest}
          />
        ) : (
          <Placeholder />
        )}
        {isInView && !isLoaded && !hasError && <Placeholder />}
      </Container>
    );
  },
);

LazyImage.displayName = "LazyImage";

export default LazyImage;

// Styled Components
const Container = styled.div`
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
`;

const StyledImage = styled.img<{ $isLoaded: boolean }>`
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  opacity: ${props => (props.$isLoaded ? 1 : 0)};
  transition: opacity 0.3s ease;
`;

const Placeholder = styled.div`
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;

  @keyframes shimmer {
    0% {
      background-position: 200% 0;
    }
    100% {
      background-position: -200% 0;
    }
  }
`;
