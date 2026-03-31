import { useMemo, useCallback } from "react";
import styled from "styled-components";
import { Button } from "@sellkit/shared_ui";
import type { AnyProduct } from "@/features/cafe24";
import { useAuthStore } from "@/shared/stores/authStore";
import { DataTable } from "@/shared/components/table/DataTable";
import { getProductTableColumns, getDeleteColumn } from "./productTableColumns";

interface GroupProductTableProps {
  groupId: string;
  groupName: string;
  products: AnyProduct[];
  onRemove: (groupId: string, productNo: number) => void;
  onReorder?: (groupId: string, reorderedProducts: AnyProduct[]) => void;
  onAddProducts: (groupId: string) => void;
  onSelectionChange?: (groupId: string, selectedRows: AnyProduct[]) => void;
  onBulkDelete?: (groupId: string) => void;
  selectedCount?: number;
  maxSelectionCount?: number; // 최대 선택 가능 개수
}

const GroupProductTable = ({
  groupId,
  groupName,
  products,
  onRemove,
  onReorder,
  onAddProducts,
  onSelectionChange,
  onBulkDelete,
  selectedCount = 0,
  maxSelectionCount = 0,
}: GroupProductTableProps) => {
  const clientId = useAuthStore(state => state.clientId);
  const columns = useMemo(
    () => [
      ...getProductTableColumns(clientId),
      getDeleteColumn(productNo => onRemove(groupId, productNo)),
    ],
    [clientId, groupId, onRemove],
  );

  // getRowId 메모이제이션 (무한 루프 방지)
  const getRowIdForProduct = useCallback(
    (row: AnyProduct) => String(row.productNo),
    [],
  );

  const handleDataChange = (reorderedData: AnyProduct[]) => {
    onReorder?.(groupId, reorderedData);
  };

  const handleSelectionChange = (selectedRows: AnyProduct[]) => {
    onSelectionChange?.(groupId, selectedRows);
  };

  return (
    <Container>
      <Header>
        <GroupTitle>{groupName}</GroupTitle>
        <ButtonGroup>
          {onBulkDelete && (
            <Button
              type="button"
              onClick={() => onBulkDelete(groupId)}
              variant="outline"
              disabled={selectedCount === 0}
            >
              일괄삭제 ({selectedCount})
            </Button>
          )}
          <Button type="button" onClick={() => onAddProducts(groupId)}>
            상품 추가
          </Button>
        </ButtonGroup>
      </Header>

      {products.length === 0 ? (
        <NoDataContainer>
          <NoDataMessage>
            &quot;{groupName}&quot; 그룹에 등록된 상품이 없습니다.
          </NoDataMessage>
          <NoDataHint>
            상품 추가 버튼을 눌러 상품을 추가하세요.{" "}
            <b style={{ color: "var(--primaryColor)", fontWeight: "bold" }}>
              (최대 {maxSelectionCount}
              개까지 선택 가능)
            </b>
          </NoDataHint>
        </NoDataContainer>
      ) : (
        <TableContainer>
          <DataTable
            key={groupId}
            columns={columns}
            data={products}
            showColumnVisibility={false}
            enableColumnDnd={false}
            enableFullscreen={false}
            enableScroll
            maxHeight="420px"
            // enableVirtualization={false}
            estimateSize={100}
            selectable
            onDataChange={handleDataChange}
            getRowId={getRowIdForProduct}
            onSelectionChange={handleSelectionChange}
          />
        </TableContainer>
      )}
    </Container>
  );
};

export default GroupProductTable;

// Styled Components
const Container = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
  height: 100%;
`;

const Header = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const GroupTitle = styled.h3`
  font-size: 16px;
  font-weight: 600;
  color: var(--gray-800);
  margin: 0;
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 0.5rem;
`;

const TableContainer = styled.div`
  width: 100%;
  flex: 1;
`;

const NoDataContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  /* min-height: 200px; */
  height: 100%;
  padding: 2rem;
  border: 1px solid var(--gray-300);
  border-radius: 8px;
`;

const NoDataMessage = styled.div`
  font-size: 16px;
  color: var(--gray-600);
  margin-bottom: 0.5rem;
`;

const NoDataHint = styled.div`
  font-size: 14px;
  color: var(--gray-500);
`;
