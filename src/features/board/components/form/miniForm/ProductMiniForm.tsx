import { useState } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { Button } from "@sellkit/shared_ui";
import styled from "styled-components";
import type { AnyProduct } from "@/features/cafe24";
import type { Board } from "@/features/board";
import GroupedProductPanel from "@/features/board/components/form/table/GroupedProductPanel";
import ProductSelectionModal from "../table/ProductSelectionModal";
import SimpleProductTable from "../table/SimpleProductTable";

interface ProductMiniFormProps {
  boardConfig?: Board;
}

/**
 * 상품 선택 미니폼
 * - 일반 모드: 단순 상품 목록 (products: Product[])
 * - 그룹별 모드: 그룹별 상품 관리 (products: ProductGroup[])
 */
const ProductMiniForm = ({ boardConfig }: ProductMiniFormProps) => {
  const { setValue } = useFormContext();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTableRows, setSelectedTableRows] = useState<AnyProduct[]>([]);

  // 그룹별 상품 지정 여부
  const useGroupMode =
    boardConfig?.boardRelationProductConfig?.useGroupBasedProductAssignment ===
    "Y";

  // 모드에 따라 필드명 결정
  const fieldName = useGroupMode ? "groupRelationProducts" : "relationProducts";

  // useWatch로 성능 최적화 (해당 필드 변경 시에만 리렌더)
  const relationProducts = useWatch({ name: fieldName }) || [];

  // 일반 모드: 상품 추가 (Replace 방식)
  const handleAddProducts = (selectedProducts: AnyProduct[]) => {
    if (useGroupMode) return; // 그룹 모드에서는 사용 안 함

    // Replace 방식: 모달에서 선택한 상품 = 최종 결과
    setValue(fieldName, selectedProducts, {
      shouldDirty: true,
    });
  };

  // 일반 모드: 일괄삭제
  const handleBulkDelete = () => {
    if (useGroupMode) return; // 그룹 모드에서는 사용 안 함

    if (selectedTableRows.length === 0) return;

    // 선택된 상품의 productNo들을 Set으로 변환
    const selectedProductNos = new Set(selectedTableRows.map(p => p.productNo));

    // 선택되지 않은 상품들만 유지
    const remainingProducts = relationProducts.filter(
      (p: AnyProduct) => !selectedProductNos.has(p.productNo),
    );

    setValue(fieldName, remainingProducts, {
      shouldDirty: true,
    });

    // 선택 상태 초기화
    setSelectedTableRows([]);
  };

  // 일반 모드: 상품 삭제
  const handleRemoveProduct = (productNo: number) => {
    if (useGroupMode) return; // 그룹 모드에서는 사용 안 함

    const updatedProducts = relationProducts.filter(
      (p: AnyProduct) => p.productNo !== productNo,
    );
    setValue(fieldName, updatedProducts, { shouldDirty: true });
  };

  // 일반 모드: 상품 순서 변경
  const handleReorderProducts = (reorderedProducts: AnyProduct[]) => {
    if (useGroupMode) return; // 그룹 모드에서는 사용 안 함

    setValue(fieldName, reorderedProducts, { shouldDirty: true });
  };

  return (
    <Container>
      <Header>
        <Title>관련 제품 설정</Title>
        {!useGroupMode && (
          <ButtonGroup>
            <Button
              type="button"
              onClick={handleBulkDelete}
              variant="outline"
              disabled={selectedTableRows.length === 0}
            >
              일괄삭제 ({selectedTableRows.length})
            </Button>
            <Button type="button" onClick={() => setIsModalOpen(true)}>
              상품 선택
            </Button>
          </ButtonGroup>
        )}
      </Header>

      {useGroupMode ? (
        // 그룹별 모드
        <GroupedProductPanel fieldName={fieldName} boardConfig={boardConfig} />
      ) : (
        // 일반 모드
        <>
          <SimpleProductTable
            products={relationProducts}
            onRemove={handleRemoveProduct}
            onReorder={handleReorderProducts}
            onSelectionChange={setSelectedTableRows}
            maxSelectionCount={
              boardConfig?.boardRelationProductConfig?.maxPostProductCount ?? 0
            }
          />

          {/* 상품 선택 모달 */}
          <ProductSelectionModal
            open={isModalOpen}
            onOpenChange={setIsModalOpen}
            onConfirm={handleAddProducts}
            selectedProducts={relationProducts}
            maxSelectionCount={
              boardConfig?.boardRelationProductConfig?.maxPostProductCount ?? 0
            }
          />
        </>
      )}
    </Container>
  );
};

export default ProductMiniForm;

// Styled Components
const Container = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const Header = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const Title = styled.h3`
  font-size: 16px;
  font-weight: 600;
  color: var(--gray-800);
  margin: 0;
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 0.5rem;
`;
