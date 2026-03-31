import styled from "styled-components";
import FallbackImg from "@/shared/components/img/FallbackImg";
import type { AnyProduct } from "@/features/cafe24";
import { isKtsProduct } from "@/features/cafe24";

interface ProductCardProps {
  product: AnyProduct;
  onClick?: () => void;
}

const ProductCard = ({ product, onClick }: ProductCardProps) => {
  // 이미지 우선순위: listImage → smallImage → detailImage → tinyImage
  const imageUrl = isKtsProduct(product)
    ? product.listImage || product.detailImage
    : product.listImage ||
      product.smallImage ||
      product.detailImage ||
      product.tinyImage;

  // 표시 이름 우선순위: productName → patternCode → 미노출
  const displayName = isKtsProduct(product)
    ? product.patternCode || ""
    : product.productName || "";

  return (
    <CardContainer onClick={onClick}>
      <ImageWrapper>
        <FallbackImg
          src={imageUrl || ""}
          alt={displayName || "상품 이미지"}
          style={{ objectFit: "cover" }}
        />
      </ImageWrapper>
      {displayName && (
        <InfoSection>
          <ProductName>{displayName}</ProductName>
        </InfoSection>
      )}
    </CardContainer>
  );
};

export default ProductCard;

const CardContainer = styled.div`
  display: flex;
  flex-direction: column;
  background: #ffffff;
  border: 1px solid #e5e5e5;
  border-radius: 8px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.2s ease;
  height: 100%;

  &:hover {
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    transform: translateY(-2px);
  }
`;

const ImageWrapper = styled.div`
  width: 100%;
  aspect-ratio: 1;
  overflow: hidden;
  background: #f5f5f5;

  img,
  svg {
    width: 100%;
    height: 100%;
    display: block;
  }
`;

const InfoSection = styled.div`
  padding: 1.2rem;
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
`;

const ProductName = styled.h4`
  font-size: 1.4rem;
  font-weight: 500;
  color: #333;
  margin: 0;
  line-height: 1.4;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
`;
