import React, { useState } from "react";
import styled from "styled-components";

export interface StarRatingInputProps {
  /** 현재 선택된 별점 (1-5) */
  value?: number;
  /** 별점 변경 콜백 */
  onChange?: (rating: number) => void;
  /** 최대 별 개수 (기본값: 5) */
  maxStars?: number;
  /** 별 크기 */
  size?: "small" | "medium" | "large";
  /** 비활성화 상태 */
  disabled?: boolean;
  /** 읽기 전용 */
  readOnly?: boolean;
  /** 별점 텍스트 표시 여부 */
  showRatingText?: boolean;
}

const StarRatingInput: React.FC<StarRatingInputProps> = ({
  value = 0,
  onChange,
  maxStars = 5,
  size = "medium",
  disabled = false,
  readOnly = false,
  showRatingText = false,
}) => {
  const [hoverRating, setHoverRating] = useState<number>(0);

  const handleClick = (rating: number) => {
    if (disabled || readOnly) return;

    // 같은 별을 다시 클릭하면 선택 해제
    const newRating = value === rating ? 0 : rating;
    onChange?.(newRating);
  };

  const handleMouseEnter = (rating: number) => {
    if (disabled || readOnly) return;
    setHoverRating(rating);
  };

  const handleMouseLeave = () => {
    if (disabled || readOnly) return;
    setHoverRating(0);
  };

  const displayRating = hoverRating || value;

  return (
    <Container>
      <StarsContainer
        onMouseLeave={handleMouseLeave}
        $disabled={disabled}
        $readOnly={readOnly}
      >
        {Array.from({ length: maxStars }).map((_, index) => {
          const starRating = index + 1;
          const isFilled = starRating <= displayRating;

          return (
            <Star
              key={index}
              $filled={isFilled}
              $size={size}
              $disabled={disabled}
              $readOnly={readOnly}
              onClick={() => handleClick(starRating)}
              onMouseEnter={() => handleMouseEnter(starRating)}
              role="button"
              tabIndex={disabled || readOnly ? -1 : 0}
              aria-label={`${starRating}점`}
              onKeyDown={e => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleClick(starRating);
                }
              }}
            >
              ★
            </Star>
          );
        })}
      </StarsContainer>
      {showRatingText && value > 0 && (
        <RatingText>{value.toFixed(1)}</RatingText>
      )}
    </Container>
  );
};

export default StarRatingInput;

// Styled Components

const Container = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 8px;
`;

const StarsContainer = styled.div<{
  $disabled?: boolean;
  $readOnly?: boolean;
}>`
  display: inline-flex;
  gap: 4px;
  cursor: ${({ $disabled, $readOnly }) =>
    $disabled ? "not-allowed" : $readOnly ? "default" : "pointer"};
  opacity: ${({ $disabled }) => ($disabled ? 0.5 : 1)};
`;

const getSizeStyles = (size: "small" | "medium" | "large") => {
  switch (size) {
    case "small":
      return `
        font-size: 16px;
      `;
    case "large":
      return `
        font-size: 32px;
      `;
    case "medium":
    default:
      return `
        font-size: 24px;
      `;
  }
};

const Star = styled.span<{
  $filled: boolean;
  $size: "small" | "medium" | "large";
  $disabled?: boolean;
  $readOnly?: boolean;
}>`
  ${({ $size }) => getSizeStyles($size)}
  color: ${({ $filled }) => ($filled ? "#ffc107" : "#e0e0e0")};
  transition: all 0.2s ease;
  user-select: none;
  cursor: ${({ $disabled, $readOnly }) =>
    $disabled ? "not-allowed" : $readOnly ? "default" : "pointer"};

  &:hover {
    transform: ${({ $disabled, $readOnly }) =>
      $disabled || $readOnly ? "none" : "scale(1.1)"};
  }

  &:focus {
    /* outline: 2px solid #ffc107; */
    /* outline-offset: 2px;
    border-radius: 2px; */
  }
`;

const RatingText = styled.span`
  font-size: 14px;
  color: #666;
  font-weight: 500;
`;
