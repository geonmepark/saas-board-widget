import { useMemo, useCallback } from "react";
import styled from "styled-components";
import type { AnyProduct } from "@/features/cafe24";
import { useAuthStore } from "@/shared/stores/authStore";
import { DataTable } from "@/shared/components/table/DataTable";
import { getProductTableColumns, getDeleteColumn } from "./productTableColumns";

interface SimpleProductTableProps {
  products: AnyProduct[];
  onRemove: (productNo: number) => void;
  onReorder?: (reorderedProducts: AnyProduct[]) => void;
  onSelectionChange?: (selectedRows: AnyProduct[]) => void;
  maxSelectionCount?: number; // 최대 선택 가능 개수
}

const SimpleProductTable = ({
  products,
  onRemove,
  onReorder,
  onSelectionChange,
  maxSelectionCount = 0,
}: SimpleProductTableProps) => {
  const clientId = useAuthStore(state => state.clientId);
  const columns = useMemo(
    () => [...getProductTableColumns(clientId), getDeleteColumn(onRemove)],
    [clientId, onRemove],
  );

  // getRowId 메모이제이션 (무한 루프 방지)
  const getRowIdForProduct = useCallback(
    (row: AnyProduct) => String(row.productNo),
    [],
  );

  if (products.length === 0) {
    return (
      <NoDataContainer>
        <NoDataMessage>등록된 관련 제품이 없습니다.</NoDataMessage>
        <NoDataHint>
          상품 선택 버튼을 눌러 상품을 추가하세요.
          <b style={{ color: "var(--primaryColor)", fontWeight: "bold" }}>
            (최대 {maxSelectionCount}
            개까지 선택 가능)
          </b>
        </NoDataHint>
      </NoDataContainer>
    );
  }

  return (
    <TableContainer>
      <DataTable
        columns={columns}
        data={products}
        selectable
        getRowId={getRowIdForProduct}
        enableColumnDnd={false}
        showColumnVisibility={false}
        enableFullscreen={false}
        enableScroll
        maxHeight="400px"
        onDataChange={onReorder}
        onSelectionChange={onSelectionChange}
        // enableVirtualization={false}
      />
    </TableContainer>
  );
};

export default SimpleProductTable;

// Styled Components
const TableContainer = styled.div`
  width: 100%;
`;

const NoDataContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 200px;
  padding: 2rem;
  border: 1px solid var(--gray-300);
  border-radius: 8px;
  /* background-color: var(--gray-50); */
`;

const NoDataMessage = styled.div`
  font-size: 16px;
  color: var(--gray-600);
  margin-bottom: 0.5rem;
`;

const NoDataHint = styled.div`
  font-size: 14px;
  color: var(--gray-500);
  text-align: center;
  word-break: keep-all;
`;
