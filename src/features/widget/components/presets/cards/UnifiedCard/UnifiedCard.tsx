import { memo } from "react";
import styled from "styled-components";
import { LazyImage } from "@/shared/components/img";

export interface UnifiedCardProps {
  // 데이터
  thumbnail?: string; // 데스크톱 썸네일
  mobileThumbnail?: string; // 모바일 썸네일
  badge?: string; // 이미지 위 배지 (날짜 등)
  overline?: string; // 상단 작은 텍스트 (productName, description)
  rating?: number; // 별점 (1-5)
  title: string;
  content?: string; // 본문 (리뷰 내용)
  subTitle?: string; // 서브타이틀 (content 대신 사용)
  author?: string;
  date?: string;
  viewCount?: number;
  isNew?: string; // "Y" | "N"
  isAdmin?: boolean; // 관리자 여부
  hashtags?: string[]; // 해시태그 배열

  // UI 제어 props (템플릿에서 설정)
  layout?: "vertical" | "horizontal";
  imageRatio?: "1/1" | "4/3" | "3/2" | "16/9";
  showBadge?: boolean;
  showOverline?: boolean;
  showRating?: boolean;
  showContent?: boolean;
  showSubTitle?: boolean;
  showMeta?: boolean; // @deprecated - 대신 showAuthor, showDate 사용
  showAuthor?: boolean; // 작성자 표시
  showDate?: boolean; // 작성일 표시
  showViewCount?: boolean; // 조회수 표시
  showImage?: boolean; // 이미지 영역 표시
  textAlign?: "left" | "center" | "right";
  badgePosition?: "top-left" | "top-right";

  // 이벤트
  onClick?: () => void;
  isEnded?: boolean; // 종료된 이벤트 여부
}

const UnifiedCard = memo(
  ({
    thumbnail,
    mobileThumbnail,
    badge,
    overline,
    rating = 0,
    title,
    content,
    subTitle,
    author,
    date,
    viewCount,
    isNew,
    isAdmin,
    hashtags,
    layout = "vertical",
    imageRatio = "4/3",
    showBadge = false,
    showOverline = false,
    showRating = false,
    showContent = false,
    showSubTitle = false,
    showMeta = false, // deprecated
    showAuthor,
    showDate,
    showViewCount,
    showImage = true,
    textAlign = "center",
    badgePosition = "top-left",
    onClick,
    isEnded = false,
  }: UnifiedCardProps) => {
    // showMeta가 전달되면 deprecated 로직 (하위 호환성)
    const shouldShowAuthor = showAuthor !== undefined ? showAuthor : showMeta;
    const shouldShowDate = showDate !== undefined ? showDate : showMeta;
    const shouldShowViewCount =
      showViewCount !== undefined ? showViewCount : showMeta;

    // 반응형 이미지 URL 결정: 모바일에서는 mobileThumbnail 우선, 없으면 thumbnail 사용
    // undefined로 처리하여 FallbackImg가 NoImage를 표시하도록 함
    const desktopImage = thumbnail || undefined;
    const mobileImage = mobileThumbnail || thumbnail || undefined;

    // 가로형 레이아웃
    if (layout === "horizontal") {
      return (
        <HorizontalCard
          role="article"
          aria-label={title}
          tabIndex={onClick && !isEnded ? 0 : undefined}
          onKeyDown={
            onClick && !isEnded
              ? e => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onClick();
                  }
                }
              : undefined
          }
          onClick={isEnded ? undefined : onClick}
          $isEnded={isEnded}
        >
          {showImage && (
            <HorizontalImageWrapper>
              {/* 데스크톱 이미지: 항상 렌더링 (src가 없으면 FallbackImg가 NoImage 표시) */}
              <DesktopImage src={desktopImage} alt={title} />
              {/* 모바일 이미지: 항상 렌더링 (src가 없으면 FallbackImg가 NoImage 표시) */}
              <MobileImage src={mobileImage} alt={title} />
            </HorizontalImageWrapper>
          )}
          <HorizontalContent>
            <TitleRow>
              <Title $align="left">{title}</Title>
              {shouldShowDate && date && <DateText>{date}</DateText>}
            </TitleRow>
            {showContent && content && <Description>{content}</Description>}
            {(shouldShowAuthor || shouldShowViewCount) &&
              (author || viewCount !== undefined) && (
                <Meta $align="left">
                  {shouldShowAuthor && author && <Author>{author}</Author>}
                  {shouldShowViewCount && viewCount !== undefined && (
                    <ViewCount>조회 {viewCount}</ViewCount>
                  )}
                </Meta>
              )}
          </HorizontalContent>
          {isEnded && (
            <EndedOverlay>
              <EndedOverlayText>종료된 이벤트입니다</EndedOverlayText>
            </EndedOverlay>
          )}
        </HorizontalCard>
      );
    }

    // 세로형 레이아웃 (기본)
    return (
      <VerticalCard
        role="article"
        aria-label={title}
        tabIndex={onClick && !isEnded ? 0 : undefined}
        onKeyDown={
          onClick && !isEnded
            ? e => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onClick();
                }
              }
            : undefined
        }
        onClick={isEnded ? undefined : onClick}
        $isEnded={isEnded}
      >
        {showImage && (
          <ImageWrapper $ratio={imageRatio}>
            {/* 데스크톱 이미지: 항상 렌더링 (src가 없으면 FallbackImg가 NoImage 표시) */}
            <DesktopImage src={desktopImage} alt={title} />
            {/* 모바일 이미지: 항상 렌더링 (src가 없으면 FallbackImg가 NoImage 표시) */}
            <MobileImage src={mobileImage} alt={title} />
            {showBadge && badge && (
              <Badge $position={badgePosition}>{badge}</Badge>
            )}
          </ImageWrapper>
        )}
        <Content $align={textAlign}>
          {showOverline && <Overline>{overline || " "}</Overline>}
          {showRating && (
            <RatingRow $align={textAlign}>
              <Stars>
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} $filled={rating != null && i < rating}>
                    ★
                  </Star>
                ))}
              </Stars>
              {rating != null && rating > 0 && (
                <RatingText>{rating.toFixed(1)}</RatingText>
              )}
            </RatingRow>
          )}
          {showSubTitle && subTitle && <SubTitleAbove $align={textAlign}>{subTitle}</SubTitleAbove>}
          <TitleWithBadge $align={textAlign}>
            {isNew === "Y" && <NewBadge>N</NewBadge>}
            <Title $align={textAlign}>{title}</Title>
          </TitleWithBadge>
          {showContent && <SubTitleText>{subTitle || " "}</SubTitleText>}
          {/* 해시태그 표시 */}
          {hashtags && hashtags.length > 0 && (
            <HashtagsContainer $align={textAlign}>
              {hashtags.slice(0, 4).map(tag => (
                <Hashtag key={tag}>#{tag}</Hashtag>
              ))}
            </HashtagsContainer>
          )}

          {(shouldShowAuthor || shouldShowDate) && (author || date) && (
            <Meta $align={textAlign}>
              {shouldShowAuthor &&
                (isAdmin ? (
                  <AdminBadge>관리자</AdminBadge>
                ) : (
                  author && <Author>{author || "-"}</Author>
                ))}
              {shouldShowAuthor &&
                shouldShowDate &&
                (isAdmin || author) &&
                date && <Divider>|</Divider>}
              {shouldShowDate && date && <DateText>{date}</DateText>}
            </Meta>
          )}
        </Content>
        {isEnded && (
          <EndedOverlay>
            <EndedOverlayText>종료된 이벤트입니다</EndedOverlayText>
          </EndedOverlay>
        )}
      </VerticalCard>
    );
  },
);

UnifiedCard.displayName = "UnifiedCard";

export default UnifiedCard;

// ============================================
// 세로형 스타일
// ============================================

const VerticalCard = styled.div<{ $isEnded?: boolean }>`
  position: relative;
  cursor: ${props => (props.$isEnded ? "default" : "pointer")};
  transition: all 0.3s ease;
  /* border-radius: 8px; */
  overflow: hidden;
  background-color: #fff;
  /* border: 1px solid #e0e0e0; */
  container-type: inline-size;

  &:hover {
    /* border-color: ${props =>
      props.$isEnded ? "#e0e0e0" : "var(--primaryColor)"}; */
  }

  @container (max-width: 768px) {
    &:hover {
      /* transform: translateY(-4px); */
    }
  }
`;

const ImageWrapper = styled.div<{ $ratio: string }>`
  position: relative;
  width: 100%;
  aspect-ratio: ${props => props.$ratio.replace("/", " / ")};
  overflow: hidden;
  border-radius: 8px;
  background-color: #f0f3f9;

  @container (max-width: 768px) {
    aspect-ratio: ${props => {
      // 모바일에서는 약간 다른 비율 사용
      if (props.$ratio === "16/9") return "16 / 9";
      if (props.$ratio === "4/3") return "3 / 2";
      return props.$ratio.replace("/", " / ");
    }};
  }
`;

const DesktopImage = styled(LazyImage)`
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;

  /* 태블릿/모바일에서는 숨김 (뷰포트 기준) */
  @media (max-width: 1024px) {
    display: none;
  }
`;

const MobileImage = styled(LazyImage)`
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: none;

  /* 태블릿/모바일에서 표시 (뷰포트 기준) */
  @media (max-width: 1024px) {
    display: block;
  }
`;

const Badge = styled.div<{ $position: string }>`
  position: absolute;
  ${props =>
    props.$position === "top-left"
      ? "top: 1.6rem; left: 1.6rem;"
      : "top: 1.6rem; right: 1.6rem;"}
  padding: 0.8rem 1.6rem;
  font-size: 1.3rem;
  font-weight: 600;
  color: #fff;
  background-color: rgba(0, 0, 0, 0.75);
  border-radius: 6px;
  backdrop-filter: blur(4px);
  letter-spacing: 0.02em;

  @container (max-width: 768px) {
    font-size: 1.1rem;
    padding: 0.6rem 1.2rem;
    ${props =>
      props.$position === "top-left"
        ? "top: 1.2rem; left: 1.2rem;"
        : "top: 1.2rem; right: 1.2rem;"}
  }
`;

const Content = styled.div<{ $align: string }>`
  padding: 2.4rem 1.6rem;
  text-align: ${props => props.$align};

  @container (max-width: 768px) {
    padding: 1.8rem 1.2rem;
  }
`;

const Overline = styled.div`
  font-size: 1.2rem;
  color: #999;
  margin-bottom: 0.8rem;
  font-weight: 500;

  @container (max-width: 768px) {
    font-size: 1.1rem;
  }
`;

const RatingRow = styled.div<{ $align: string }>`
  display: flex;
  align-items: center;
  justify-content: ${props =>
    props.$align === "left"
      ? "flex-start"
      : props.$align === "right"
        ? "flex-end"
        : "center"};
  gap: 0.8rem;
  margin-bottom: 1.2rem;
`;

const Stars = styled.div`
  display: flex;
  gap: 0.2rem;
`;

const Star = styled.span<{ $filled: boolean }>`
  font-size: 1.6rem;
  color: ${props => (props.$filled ? "#ffc107" : "#e0e0e0")};
  line-height: 1;

  @container (max-width: 768px) {
    font-size: 1.4rem;
  }
`;

const RatingText = styled.span`
  font-size: 1.4rem;
  font-weight: 700;
  color: #333;

  @container (max-width: 768px) {
    font-size: 1.3rem;
  }
`;

const TitleWithBadge = styled.div<{ $align: string }>`
  display: flex;
  align-items: flex-start;
  gap: 0.6rem;
  justify-content: ${props =>
    props.$align === "left"
      ? "flex-start"
      : props.$align === "right"
        ? "flex-end"
        : "center"};
`;

const NewBadge = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.2rem 0.5rem;
  margin-top: 0.6rem;
  font-size: 1rem;
  font-weight: 700;
  color: #fff;
  background-color: var(--primaryColor);
  border-radius: 3px;
  line-height: 1;
  flex-shrink: 0;
`;

const Title = styled.h3<{ $align: string }>`
  font-size: 1.8rem;
  font-weight: 700;
  color: #000;
  margin: 0 0 1rem 0;
  line-height: 1.4;
  word-break: break-all;
  text-align: ${props => props.$align};
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;

  @container (max-width: 768px) {
    font-size: 1.5rem;
  }
`;

const SubTitleAbove = styled.p<{ $align: string }>`
  font-size: 1.3rem;
  color: #666;
  margin-bottom: 0.4rem;
  line-height: 1.4;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  text-align: ${props => props.$align};
`;

const SubTitleText = styled.p`
  font-size: 1.4rem;
  color: #666;
  line-height: 1.6;
  margin: 0 0 1.6rem 0;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
  word-break: keep-all;
  min-height: 6.72rem; /* 1.4rem * 1.6 line-height * 3 lines */

  @container (max-width: 768px) {
    font-size: 1.3rem;
    -webkit-line-clamp: 3;
    min-height: 6.24rem; /* 1.3rem * 1.6 line-height * 3 lines */
    margin-bottom: 1.2rem;
  }
`;

const Meta = styled.div<{ $align: string }>`
  display: flex;
  align-items: center;
  justify-content: ${props =>
    props.$align === "left"
      ? "flex-start"
      : props.$align === "right"
        ? "flex-end"
        : "center"};
  gap: 0.8rem;
  font-size: 1.2rem;
  color: #999;
  margin-top: auto;

  @container (max-width: 768px) {
    font-size: 1.1rem;
  }
`;

const Author = styled.span`
  font-size: 1.3rem;
  color: #666;

  @container (max-width: 768px) {
    font-size: 1.2rem;
  }
`;

const AdminBadge = styled.span`
  display: inline-block;
  padding: 0.4rem 0.8rem;
  font-size: 1.2rem;
  font-weight: 700;
  color: #fff;
  background-color: var(--primaryColor);
  border-radius: 4px;
`;

const DateText = styled.span`
  font-size: 1.3rem;
  color: #999;
  white-space: nowrap;

  @container (max-width: 768px) {
    font-size: 1.2rem;
  }
`;

const Divider = styled.span`
  color: #e0e0e0;
`;

const ViewCount = styled.span`
  font-size: 1.3rem;
  color: #999;

  @container (max-width: 768px) {
    font-size: 1.2rem;
  }
`;

const HashtagsContainer = styled.div<{ $align: string }>`
  display: flex;
  flex-wrap: wrap;
  gap: 0.8rem;
  margin-bottom: 1.6rem;
  justify-content: ${props =>
    props.$align === "left"
      ? "flex-start"
      : props.$align === "right"
        ? "flex-end"
        : "center"};

  @container (max-width: 768px) {
    gap: 0.6rem;
    margin-bottom: 1.2rem;
  }
`;

const Hashtag = styled.span`
  display: inline-flex;
  align-items: center;
  padding: 0.6rem 1.2rem;
  font-size: 1.2rem;
  font-weight: 500;
  color: #666;
  background-color: #fff;
  border: 1px solid var(--primaryColor);
  border-radius: 20px;
  white-space: nowrap;

  @container (max-width: 768px) {
    padding: 0.5rem 1rem;
    font-size: 1.1rem;
  }
`;

// ============================================
// 가로형 스타일
// ============================================

const HorizontalCard = styled.div<{ $isEnded?: boolean }>`
  position: relative;
  display: flex;
  gap: 2rem;
  padding: 2rem;
  background-color: #fff;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  cursor: ${props => (props.$isEnded ? "default" : "pointer")};
  transition: all 0.2s ease;
  container-type: inline-size;

  &:hover {
    border-color: ${props =>
      props.$isEnded ? "#e0e0e0" : "var(--primaryColor)"};
    box-shadow: ${props =>
      props.$isEnded ? "none" : "0 4px 12px rgba(0, 0, 0, 0.08)"};
    /* transform: translateY(-2px); */
  }

  @container (max-width: 768px) {
    gap: 1.5rem;
    padding: 1.6rem;
  }
`;

const HorizontalImageWrapper = styled.div`
  flex-shrink: 0;
  width: 140px;
  height: 140px;
  border-radius: 6px;
  overflow: hidden;
  background-color: #f5f5f5;

  @container (max-width: 768px) {
    width: 100px;
    height: 100px;
  }
`;

const HorizontalContent = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
  min-width: 0;
`;

const TitleRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1.6rem;

  @container (max-width: 768px) {
    flex-direction: column;
    gap: 0.8rem;
  }
`;

const Description = styled.p`
  font-size: 1.4rem;
  color: #666;
  line-height: 1.6;
  margin: 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;

  @container (max-width: 768px) {
    font-size: 1.3rem;
    -webkit-line-clamp: 1;
  }
`;

const EndedOverlay = styled.div`
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: rgba(0, 0, 0, 0.4);
  backdrop-filter: blur(4px);
  border-radius: 8px;
  z-index: 10;
  pointer-events: none;
`;

const EndedOverlayText = styled.span`
  font-size: 1.6rem;
  font-weight: 600;
  color: #fff;
  text-align: center;
  letter-spacing: 0.02em;

  @container (max-width: 768px) {
    font-size: 1.4rem;
  }
`;
