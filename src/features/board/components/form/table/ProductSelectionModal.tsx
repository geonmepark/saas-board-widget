import { useState, useMemo, useCallback, useEffect } from "react";
import { Flex } from "@radix-ui/themes";
import { Button, ModalPagination } from "@sellkit/shared_ui";
import ModalShell from "@/shared/components/modal/ModalShell";
import styled from "styled-components";
import toast from "react-hot-toast";
import { useGetProducts } from "@/features/cafe24";
import type { AnyProduct, ProductsSearchParams } from "@/features/cafe24";
import { useAuthStore } from "@/shared/stores/authStore";
import { DataTable } from "@/shared/components/table/DataTable";
import { getProductTableColumns } from "./productTableColumns";
import ProductSearchFilter, {
  type FilterState,
  createDefaultFilterState,
} from "./ProductSearchFilter";

const PAGE_LIMIT = 20;

interface ProductSelectionModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (selectedProducts: AnyProduct[]) => void;
  selectedProducts?: AnyProduct[]; // 이미 선택된 상품 (중복 방지)
  maxSelectionCount?: number; // 최대 선택 가능 개수
}

const ProductSelectionModal = ({
  open,
  onOpenChange,
  onConfirm,
  selectedProducts = [],
  maxSelectionCount = 0,
}: ProductSelectionModalProps) => {
  const clientId = useAuthStore(state => state.clientId);
  const [filters, setFilters] = useState<FilterState>(createDefaultFilterState);
  const [selectedRows, setSelectedRows] = useState<AnyProduct[]>([]);
  const [currentPage, setCurrentPage] = useState(1);

  const queryParams = useMemo(() => {
    const params: ProductsSearchParams = {
      limit: PAGE_LIMIT,
      page: currentPage,
    };

    const trimmedValue = filters.searchValue.trim();
    if (trimmedValue) {
      params.searchType = filters.searchType;
      params.searchValue = trimmedValue;
    }

    return params;
  }, [filters, currentPage]);

  // 상품 조회 API
  const { data, isLoading } = useGetProducts(queryParams);
  const productPayload = data?.data;
  const products = useMemo(() => productPayload?.items ?? [], [productPayload]);

  // 이미 선택된 상품들을 rowSelection 형태로 변환
  const initialRowSelection = useMemo(() => {
    const selection: Record<string, boolean> = {};
    selectedProducts.forEach(product => {
      selection[String(product.productNo)] = true;
    });
    return selection;
  }, [selectedProducts]);

  // DataTable 컬럼 정의
  const columns = useMemo(
    () => [...getProductTableColumns(clientId)],
    [clientId],
  );

  // getRowId 메모이제이션 (무한 루프 방지)
  const getRowIdForProduct = useCallback(
    (row: AnyProduct) => String(row.productNo),
    [],
  );

  const resetModalState = useCallback(() => {
    setSelectedRows([]);
    setFilters(createDefaultFilterState());
    setCurrentPage(1);
  }, []);

  useEffect(() => {
    if (!open) {
      resetModalState();
    }
  }, [open, resetModalState]);

  const handleSearch = useCallback((filterState: FilterState) => {
    setFilters(filterState);
    setCurrentPage(1);
  }, []);

  const handleConfirm = () => {
    // 최대 선택 개수 체크 (0이면 제한 없음)
    if (maxSelectionCount > 0 && selectedRows.length > maxSelectionCount) {
      toast.error(`최대 ${maxSelectionCount}개까지 선택 가능합니다`);
      return;
    }

    onConfirm(selectedRows);
    resetModalState();
    onOpenChange(false);
  };

  const handleCancel = () => {
    resetModalState();
    onOpenChange(false);
  };

  return (
    <ModalShell
      open={open}
      onOpenChange={onOpenChange}
      title="상품 선택"
      maxWidth="900px"
      // footer={
      //   <ButtonSection>
      //     <Button type="button" onClick={handleCancel} variant="outline">
      //       취소
      //     </Button>
      //     <Button
      //       type="button"
      //       onClick={handleConfirm}
      //       disabled={selectedRows.length === 0}
      //     >
      //       선택 완료 (
      //       {maxSelectionCount > 0
      //         ? `${selectedRows.length}/${maxSelectionCount}`
      //         : selectedRows.length}
      //       )
      //     </Button>
      //   </ButtonSection>
      // }
    >
      <ContentContainer>
        <SearchSection>
          <ProductSearchFilter onSearch={handleSearch} clientId={clientId} />
        </SearchSection>
        {/* 상품 리스트 테이블 */}
        <TableSection>
          {isLoading ? (
            <LoadingMessage>상품을 불러오는 중...</LoadingMessage>
          ) : (
            <DataTable
              columns={columns}
              data={products}
              showColumnVisibility={false}
              enableColumnDnd={false}
              enableFullscreen={false}
              enableVirtualization={false}
              // enableScroll
              maxHeight="unset"
              enableRowDnd={false}
              // selected 관련 props
              selectable
              getRowId={getRowIdForProduct}
              initialRowSelection={initialRowSelection}
              onSelectionChange={setSelectedRows}
            />
          )}
        </TableSection>
        <UnderBtnWrap>
          <ModalPagination
            dataList={
              productPayload || {
                totalCount: 0,
                currentPage: 1,
                totalPages: 1,
                items: [],
              }
            }
            onPageChange={setCurrentPage}
          />
          <ButtonSection>
            <Button type="button" onClick={handleCancel} variant="outline">
              취소
            </Button>
            <Button
              type="button"
              onClick={handleConfirm}
              disabled={selectedRows.length === 0}
            >
              선택 완료 (
              {maxSelectionCount > 0
                ? `${selectedRows.length}/${maxSelectionCount}`
                : selectedRows.length}
              )
            </Button>
          </ButtonSection>
        </UnderBtnWrap>
      </ContentContainer>
    </ModalShell>
  );
};

export default ProductSelectionModal;

// Styled Components
const ContentContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-top: 1rem;
  flex: 1;
  overflow: hidden;
  min-height: 0;
`;

const SearchSection = styled.div`
  width: 100%;
  flex-shrink: 0;
`;

const TableSection = styled.div`
  width: 100%;
  flex: 1;
  min-height: 0;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  padding-bottom: 100px;
`;

const LoadingMessage = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 1;
  min-height: 200px;
  color: var(--gray-600);
`;

const ButtonSection = styled(Flex)`
  justify-content: flex-end;
  gap: 0.5rem;
  margin-top: 1rem;
  flex-shrink: 0;
`;

const UnderBtnWrap = styled.div`
  position: fixed;
  inset: 0;
  top: unset;
  padding: 10px 20px;
  background-color: #fff;
  > div:first-of-type {
    padding-top: 0;
  }
`;
