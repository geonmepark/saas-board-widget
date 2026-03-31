import { useState, useMemo, useRef, useEffect } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import styled from "styled-components";
import { v4 as uuidv4 } from "uuid";
import type {
  AnyProduct,
  AnyProductGroup,
} from "@/features/cafe24";
import type { Board } from "@/features/board";
import GroupList from "./GroupList";
import GroupProductTable from "./GroupProductTable";
import ProductSelectionModal from "./ProductSelectionModal";

interface GroupedProductPanelProps {
  fieldName: string; // react-hook-form field name (e.g., "products")
  boardConfig?: Board;
}

const GroupedProductPanel = ({
  fieldName,
  boardConfig,
}: GroupedProductPanelProps) => {
  const { setValue } = useFormContext();
  // useWatch로 성능 최적화 (해당 필드 변경 시에만 리렌더)
  const groups: AnyProductGroup[] = useWatch({ name: fieldName }) || [];

  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [targetGroupId, setTargetGroupId] = useState<string | null>(null);
  const [leftWidth, setLeftWidth] = useState(200); // 좌측 패널 너비
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // 그룹별 선택된 상품 관리 (groupId -> selectedProducts[])
  const [selectedProductsByGroup, setSelectedProductsByGroup] = useState<
    Record<string, AnyProduct[]>
  >({});

  // 드래그 시작
  const handleMouseDown = () => {
    setIsDragging(true);
  };

  // 드래그 중
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging || !containerRef.current) return;

      const containerRect = containerRef.current.getBoundingClientRect();
      const newWidth = e.clientX - containerRect.left;

      // 최소/최대 너비 제한
      const minWidth = 150;
      const maxWidth = containerRect.width * 0.5; // 전체 너비의 50%까지

      if (newWidth >= minWidth && newWidth <= maxWidth) {
        setLeftWidth(newWidth);
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    if (isDragging) {
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
    }

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isDragging]);

  // 선택된 그룹 정보
  const selectedGroup = useMemo(
    () => groups.find(g => g.groupId === selectedGroupId) || null,
    [groups, selectedGroupId],
  );

  // 타겟 그룹의 상품 목록 (모달에서 초기 선택 표시용)
  const targetGroupProducts = useMemo(() => {
    if (!targetGroupId) return [];
    const targetGroup = groups.find(g => g.groupId === targetGroupId);
    return targetGroup?.products || [];
  }, [groups, targetGroupId]);

  // 그룹 추가
  const handleAddGroup = (groupName: string) => {
    const newGroup: AnyProductGroup = {
      groupId: uuidv4(),
      groupName,
      products: [],
    };
    setValue(fieldName, [...groups, newGroup], { shouldDirty: true });
    setSelectedGroupId(newGroup.groupId);
  };

  // 그룹 이름 변경
  const handleRenameGroup = (groupId: string, newName: string) => {
    const updatedGroups = groups.map(group =>
      group.groupId === groupId ? { ...group, groupName: newName } : group,
    );
    setValue(fieldName, updatedGroups, { shouldDirty: true });
  };

  // 그룹 삭제
  const handleDeleteGroup = (groupId: string) => {
    const updatedGroups = groups.filter(group => group.groupId !== groupId);
    setValue(fieldName, updatedGroups, { shouldDirty: true });

    // 삭제된 그룹이 선택되어 있었다면 선택 해제
    if (selectedGroupId === groupId) {
      setSelectedGroupId(
        updatedGroups.length > 0 ? updatedGroups[0].groupId : null,
      );
    }
  };

  // 상품 추가 모달 열기
  const handleOpenProductModal = (groupId: string) => {
    setTargetGroupId(groupId);
    setIsModalOpen(true);
  };

  // 상품 선택 완료 (Replace 방식)
  const handleConfirmProducts = (selectedProducts: AnyProduct[]) => {
    if (!targetGroupId) return;

    const updatedGroups = groups.map(group => {
      if (group.groupId === targetGroupId) {
        // Replace 방식: 모달에서 선택한 상품 = 최종 결과
        return {
          ...group,
          products: selectedProducts,
        };
      }
      return group;
    });

    setValue(fieldName, updatedGroups, { shouldDirty: true });
    setTargetGroupId(null);
  };

  // 상품 삭제
  const handleRemoveProduct = (groupId: string, productNo: number) => {
    const updatedGroups = groups.map(group => {
      if (group.groupId === groupId) {
        return {
          ...group,
          products: group.products.filter(p => p.productNo !== productNo),
        };
      }
      return group;
    });
    setValue(fieldName, updatedGroups, { shouldDirty: true });
  };

  // 상품 순서 변경
  const handleReorderProducts = (
    groupId: string,
    reorderedProducts: AnyProduct[],
  ) => {
    const updatedGroups = groups.map(group => {
      if (group.groupId === groupId) {
        return {
          ...group,
          products: reorderedProducts,
        };
      }
      return group;
    });
    setValue(fieldName, updatedGroups, { shouldDirty: true });
  };

  // 그룹 순서 변경
  const handleReorderGroups = (reorderedGroups: AnyProductGroup[]) => {
    setValue(fieldName, reorderedGroups, { shouldDirty: true });
  };

  // 선택된 상품 변경
  const handleSelectionChange = (groupId: string, selectedRows: AnyProduct[]) => {
    setSelectedProductsByGroup(prev => ({
      ...prev,
      [groupId]: selectedRows,
    }));
  };

  // 일괄삭제
  const handleBulkDelete = (groupId: string) => {
    const selectedProducts = selectedProductsByGroup[groupId] || [];
    if (selectedProducts.length === 0) return;

    const selectedProductNos = new Set(selectedProducts.map(p => p.productNo));

    const updatedGroups = groups.map(group => {
      if (group.groupId === groupId) {
        return {
          ...group,
          products: group.products.filter(
            p => !selectedProductNos.has(p.productNo),
          ),
        };
      }
      return group;
    });

    setValue(fieldName, updatedGroups, { shouldDirty: true });

    // 선택 상태 초기화
    setSelectedProductsByGroup(prev => ({
      ...prev,
      [groupId]: [],
    }));
  };

  return (
    <>
      <Container ref={containerRef}>
        {/* 좌측: 그룹 목록 */}
        <LeftPanel style={{ width: `${leftWidth}px` }}>
          <GroupList
            groups={groups}
            selectedGroupId={selectedGroupId}
            onSelectGroup={setSelectedGroupId}
            onAddGroup={handleAddGroup}
            onRenameGroup={handleRenameGroup}
            onDeleteGroup={handleDeleteGroup}
            onReorderGroups={handleReorderGroups}
          />
        </LeftPanel>

        {/* 드래그 핸들 */}
        <ResizeHandle onMouseDown={handleMouseDown} $isDragging={isDragging} />

        {/* 우측: 선택된 그룹의 상품 테이블 */}
        <RightPanel>
          {selectedGroup ? (
            <GroupProductTable
              groupId={selectedGroup.groupId}
              groupName={selectedGroup.groupName}
              products={selectedGroup.products}
              onRemove={handleRemoveProduct}
              onReorder={handleReorderProducts}
              onAddProducts={handleOpenProductModal}
              onSelectionChange={handleSelectionChange}
              onBulkDelete={handleBulkDelete}
              selectedCount={
                selectedProductsByGroup[selectedGroup.groupId]?.length || 0
              }
              maxSelectionCount={
                boardConfig?.boardRelationProductConfig?.maxPostProductCount ??
                0
              }
            />
          ) : (
            <PlaceholderMessage>
              좌측에서 그룹을 선택하거나 새로 추가하세요.
            </PlaceholderMessage>
          )}
        </RightPanel>
      </Container>

      {/* 상품 선택 모달 */}
      <ProductSelectionModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        onConfirm={handleConfirmProducts}
        selectedProducts={targetGroupProducts}
        maxSelectionCount={
          boardConfig?.boardRelationProductConfig?.maxPostProductCount ?? 0
        }
      />
    </>
  );
};

export default GroupedProductPanel;

// Styled Components
const Container = styled.div`
  display: flex;
  gap: 0;
  width: 100%;
  height: 500px;
  border: 1px solid var(--gray-300);
  border-radius: 8px;
  padding: 1.5rem;
  background-color: var(--white);
  position: relative;
`;

const LeftPanel = styled.div`
  flex-shrink: 0;
  overflow-y: auto;
  padding-right: 1rem;
`;

const ResizeHandle = styled.div<{ $isDragging: boolean }>`
  /* width: 8px; */
  width: ${props => (props.$isDragging ? "2px" : "8px")};
  cursor: col-resize;
  background-color: ${props =>
    props.$isDragging ? "var(--gray-400)" : "transparent"};
  /* transition: background-color 0.2s; */
  position: relative;
  flex-shrink: 0;

  /* &:hover {
    background-color: var(--gray-300);
  } */

  &::before {
    content: "";
    position: absolute;
    left: 50%;
    top: 50%;
    transform: translate(-50%, -50%);
    width: 1px;
    height: 100%;
    background-color: var(--gray-300);
    border-radius: 2px;
  }

  &::after {
    content: "";
    position: absolute;
    left: 50%;
    top: 50%;
    transform: translate(-50%, -50%);
    width: 16px;
    height: 32px;
    border-radius: 6px;

    border: 2px solid var(--gray-300);
    background-color: #fff;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.08);
  }
`;

const RightPanel = styled.div`
  flex: 1;
  min-width: 0;
  padding-left: 1rem;
`;

const PlaceholderMessage = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: var(--gray-500);
  font-size: 14px;
`;
