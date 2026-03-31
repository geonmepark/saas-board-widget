import { useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperType } from "swiper";
import { Pagination } from "swiper/modules";
import styled from "styled-components";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { AnyProduct, ProductGroup } from "@/features/cafe24";
import ProductCard from "./ProductCard";

// Swiper 스타일 import
import "swiper/css";
import "swiper/css/pagination";

interface ProductSwiperProps {
  products?: AnyProduct[];
  productGroups?: ProductGroup[];
  mode: "normal" | "grouped";
  onProductClick?: (productNo: number) => void;
}

// 그룹용 개별 Swiper 컴포넌트
const GroupSwiper = ({
  group,
  onProductClick,
}: {
  group: ProductGroup;
  onProductClick?: (productNo: number) => void;
}) => {
  const [swiperInstance, setSwiperInstance] = useState<SwiperType | null>(null);
  const [isBeginning, setIsBeginning] = useState(true);
  const [isEnd, setIsEnd] = useState(false);
  const [needsNavigation, setNeedsNavigation] = useState(false);

  const handlePrev = () => {
    swiperInstance?.slidePrev();
  };

  const handleNext = () => {
    swiperInstance?.slideNext();
  };

  const updateNavigation = (swiper: SwiperType) => {
    setIsBeginning(swiper.isBeginning);
    setIsEnd(swiper.isEnd);
    // 스와이퍼가 필요한지 확인 (전체 슬라이드 수 > 보이는 슬라이드 수)
    setNeedsNavigation(
      swiper.slides.length > Number(swiper.params.slidesPerView ?? 0),
    );
  };

  return (
    <GroupSection>
      <GroupTitle>{group.groupName}</GroupTitle>
      <SwiperContainer>
        {needsNavigation && (
          <NavButton
            onClick={handlePrev}
            className="swiper-nav-prev"
            disabled={isBeginning}
          >
            <ChevronLeft size={24} />
          </NavButton>
        )}
        <Swiper
          modules={[Pagination]}
          spaceBetween={16}
          slidesPerView={2}
          onSwiper={swiper => {
            setSwiperInstance(swiper);
            updateNavigation(swiper);
          }}
          onSlideChange={swiper => updateNavigation(swiper)}
          onResize={swiper => updateNavigation(swiper)}
          pagination={{ clickable: true }}
          breakpoints={{
            768: {
              slidesPerView: 4,
              spaceBetween: 20,
            },
            1024: {
              slidesPerView: 5,
              spaceBetween: 24,
            },
          }}
        >
          {group.products.map(product => (
            <SwiperSlide key={product.productNo}>
              <ProductCard
                product={product}
                onClick={
                  onProductClick
                    ? () => onProductClick(product.productNo)
                    : undefined
                }
              />
            </SwiperSlide>
          ))}
        </Swiper>
        {needsNavigation && (
          <NavButton
            onClick={handleNext}
            className="swiper-nav-next"
            disabled={isEnd}
          >
            <ChevronRight size={24} />
          </NavButton>
        )}
      </SwiperContainer>
    </GroupSection>
  );
};

const ProductSwiper = ({
  products,
  productGroups,
  mode,
  onProductClick,
}: ProductSwiperProps) => {
  const [swiperInstance, setSwiperInstance] = useState<SwiperType | null>(null);
  const [isBeginning, setIsBeginning] = useState(true);
  const [isEnd, setIsEnd] = useState(false);
  const [needsNavigation, setNeedsNavigation] = useState(false);

  const handlePrev = () => {
    swiperInstance?.slidePrev();
  };

  const handleNext = () => {
    swiperInstance?.slideNext();
  };

  const updateNavigation = (swiper: SwiperType) => {
    setIsBeginning(swiper.isBeginning);
    setIsEnd(swiper.isEnd);
    // 스와이퍼가 필요한지 확인 (전체 슬라이드 수 > 보이는 슬라이드 수)
    setNeedsNavigation(
      swiper.slides.length > Number(swiper.params.slidesPerView ?? 0),
    );
  };

  // 일반형 모드
  if (mode === "normal" && products && products.length > 0) {
    return (
      <SwiperContainer>
        {needsNavigation && (
          <NavButton
            onClick={handlePrev}
            className="swiper-nav-prev"
            disabled={isBeginning}
          >
            <ChevronLeft size={24} />
          </NavButton>
        )}
        <Swiper
          modules={[Pagination]}
          spaceBetween={16}
          slidesPerView={2}
          onSwiper={swiper => {
            setSwiperInstance(swiper);
            updateNavigation(swiper);
          }}
          onSlideChange={swiper => updateNavigation(swiper)}
          onResize={swiper => updateNavigation(swiper)}
          pagination={{ clickable: true }}
          breakpoints={{
            768: {
              slidesPerView: 4,
              spaceBetween: 20,
            },
            1024: {
              slidesPerView: 5,
              spaceBetween: 24,
            },
          }}
        >
          {products.map(product => (
            <SwiperSlide key={product.productNo}>
              <ProductCard
                product={product}
                onClick={
                  onProductClick
                    ? () => onProductClick(product.productNo)
                    : undefined
                }
              />
            </SwiperSlide>
          ))}
        </Swiper>
        {needsNavigation && (
          <NavButton
            onClick={handleNext}
            className="swiper-nav-next"
            disabled={isEnd}
          >
            <ChevronRight size={24} />
          </NavButton>
        )}
      </SwiperContainer>
    );
  }

  // 그룹형 모드
  if (mode === "grouped" && productGroups && productGroups.length > 0) {
    return (
      <GroupContainer>
        {productGroups.map(group => (
          <GroupSwiper
            key={group.groupId}
            group={group}
            onProductClick={onProductClick}
          />
        ))}
      </GroupContainer>
    );
  }

  return null;
};

export default ProductSwiper;

const GroupContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 3rem;
`;

const GroupSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.6rem;
`;

const GroupTitle = styled.h3`
  font-size: 2rem;
  font-weight: 700;
  color: #222;
  margin: 0;
`;

const SwiperContainer = styled.div`
  position: relative;
  width: 100%;
  padding: 0 5rem;

  @media (max-width: 768px) {
    padding: 0 4rem;
  }

  .swiper {
    padding: 0.5rem 0 4rem;
  }

  .swiper-pagination {
    bottom: 0;

    .swiper-pagination-bullet {
      width: 0.8rem;
      height: 0.8rem;
      background: #999;
      opacity: 0.5;

      &.swiper-pagination-bullet-active {
        background: var(--primaryColor, #811fff);
        opacity: 1;
      }
    }
  }
`;

const NavButton = styled.button`
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  z-index: 10;
  width: 4.8rem;
  height: 4.8rem;
  border-radius: 50%;
  border: none;
  background: rgba(255, 255, 255, 0.95);
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.15);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
  color: #333;

  &:hover:not(:disabled) {
    background: #fff;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.2);
    transform: translateY(-50%) scale(1.05);
  }

  &:active:not(:disabled) {
    transform: translateY(-50%) scale(0.95);
  }

  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
    background: rgba(255, 255, 255, 0.7);
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);
    color: #999;
  }

  &.swiper-nav-prev {
    left: 0;

    @media (max-width: 768px) {
      left: -0.5rem;
      width: 4rem;
      height: 4rem;
    }
  }

  &.swiper-nav-next {
    right: 0;

    @media (max-width: 768px) {
      right: -0.5rem;
      width: 4rem;
      height: 4rem;
    }
  }

  svg {
    width: 2.4rem;
    height: 2.4rem;

    @media (max-width: 768px) {
      width: 2rem;
      height: 2rem;
    }
  }
`;
