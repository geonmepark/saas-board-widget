import { useState } from "react";
import { Plus, Trash2, Edit2, Check, X, GripVertical } from "lucide-react";
import styled, { css } from "styled-components";
import { Button, FormInput } from "@sellkit/shared_ui";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  restrictToVerticalAxis,
  restrictToParentElement,
} from "@dnd-kit/modifiers";
import type { AnyProductGroup } from "@/features/cafe24";

interface GroupListProps {
  groups: AnyProductGroup[];
  selectedGroupId: string | null;
  onSelectGroup: (groupId: string) => void;
  onAddGroup: (groupName: string) => void;
  onRenameGroup: (groupId: string, newName: string) => void;
  onDeleteGroup: (groupId: string) => void;
  onReorderGroups?: (reorderedGroups: AnyProductGroup[]) => void;
}

// 드래그 가능한 그룹 아이템 컴포넌트
interface SortableGroupItemProps {
  group: AnyProductGroup;
  isSelected: boolean;
  isEditing: boolean;
  editingName: string;
  onSelectGroup: (groupId: string) => void;
  onStartEdit: (group: AnyProductGroup) => void;
  onConfirmEdit: () => void;
  onCancelEdit: () => void;
  onDeleteGroup: (groupId: string) => void;
  onEditingNameChange: (name: string) => void;
  onKeyDown: (e: React.KeyboardEvent, action: "edit") => void;
}

// 드래그 가능한 그룹 아이템
const SortableGroupItem = ({
  group,
  isSelected,
  isEditing,
  editingName,
  onSelectGroup,
  onStartEdit,
  onConfirmEdit,
  onCancelEdit,
  onDeleteGroup,
  onEditingNameChange,
  onKeyDown,
}: SortableGroupItemProps) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: group.groupId,
    disabled: isEditing, // 편집 중일 때는 드래그 비활성화
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <GroupItem
      ref={setNodeRef}
      style={style}
      $isSelected={isSelected}
      $isDragging={isDragging}
      onClick={() => !isEditing && onSelectGroup(group.groupId)}
    >
      {isEditing ? (
        <EditSection>
          <EditInput
            type="text"
            value={editingName}
            onChange={e => onEditingNameChange(e.target.value)}
            onKeyDown={e => onKeyDown(e, "edit")}
            autoFocus
            onClick={e => e.stopPropagation()}
          />
          <EditActions>
            <IconButton
              type="button"
              onClick={e => {
                e.stopPropagation();
                onConfirmEdit();
              }}
              title="확인"
            >
              <Check size={14} />
            </IconButton>
            <IconButton
              type="button"
              onClick={e => {
                e.stopPropagation();
                onCancelEdit();
              }}
              title="취소"
            >
              <X size={14} />
            </IconButton>
          </EditActions>
        </EditSection>
      ) : (
        <>
          <GroupContent>
            <DragHandle {...attributes} {...listeners}>
              <GripVertical size={16} />
            </DragHandle>
            <GroupInfo>
              <GroupName>{group.groupName}</GroupName>
              <ProductCount>{group.products.length}개 상품</ProductCount>
            </GroupInfo>
          </GroupContent>
          <GroupActions>
            <IconButton
              type="button"
              onClick={e => {
                e.stopPropagation();
                onStartEdit(group);
              }}
              title="이름 변경"
            >
              <Edit2 size={14} />
            </IconButton>
            <IconButton
              type="button"
              onClick={e => {
                e.stopPropagation();
                onDeleteGroup(group.groupId);
              }}
              title="그룹 삭제"
              $danger
            >
              <Trash2 size={14} />
            </IconButton>
          </GroupActions>
        </>
      )}
    </GroupItem>
  );
};

const GroupList = ({
  groups,
  selectedGroupId,
  onSelectGroup,
  onAddGroup,
  onRenameGroup,
  onDeleteGroup,
  onReorderGroups,
}: GroupListProps) => {
  // null 필터링을 위한 safeGroups 변수 추가
  const safeGroups: AnyProductGroup[] = Array.isArray(groups)
    ? groups.filter((g) => g != null && g.groupId != null)
    : [];

  const [newGroupName, setNewGroupName] = useState("");
  const [editingGroupId, setEditingGroupId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");
  const [isDuplicateName, setIsDuplicateName] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const handleAddGroup = () => {
    const trimmedName = newGroupName.trim();

    if (!trimmedName) return;

    // 중복 그룹명 체크
    const isDuplicate = safeGroups.some(
      group => group.groupName.trim() === trimmedName,
    );

    if (isDuplicate) {
      setIsDuplicateName(true);
      return;
    }

    onAddGroup(trimmedName);
    setNewGroupName("");
    setIsDuplicateName(false);
  };

  const handleStartEdit = (group: AnyProductGroup) => {
    setEditingGroupId(group.groupId);
    setEditingName(group.groupName);
  };

  const handleConfirmEdit = () => {
    if (editingGroupId && editingName.trim()) {
      onRenameGroup(editingGroupId, editingName.trim());
      setEditingGroupId(null);
      setEditingName("");
    }
  };

  const handleCancelEdit = () => {
    setEditingGroupId(null);
    setEditingName("");
  };

  const handleKeyDown = (e: React.KeyboardEvent, action: "add" | "edit") => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (action === "add") {
        handleAddGroup();
      } else {
        handleConfirmEdit();
      }
    } else if (e.key === "Escape" && action === "edit") {
      handleCancelEdit();
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over || active.id === over.id || !onReorderGroups) return;

    const oldIndex = safeGroups.findIndex(g => g.groupId === active.id);
    const newIndex = safeGroups.findIndex(g => g.groupId === over.id);

    if (oldIndex !== -1 && newIndex !== -1 && oldIndex !== newIndex) {
      const reorderedGroups = [...safeGroups];
      const [movedGroup] = reorderedGroups.splice(oldIndex, 1);
      reorderedGroups.splice(newIndex, 0, movedGroup);
      onReorderGroups(reorderedGroups);
    }
  };

  return (
    <Container>
      <Header>상품 그룹</Header>

      {/* 그룹 추가 입력 */}
      <AddGroupSection>
        <StyledFormInput
          field="newGroup"
          placeholder="그룹명 입력..."
          value={newGroupName}
          onChange={e => {
            setNewGroupName(e.target.value);
            setIsDuplicateName(false);
          }}
          onKeyDown={e => handleKeyDown(e, "add")}
          $hasError={isDuplicateName}
        />
        <AddButton
          type="button"
          onClick={handleAddGroup}
          disabled={!newGroupName.trim()}
        >
          <Plus size={16} />
        </AddButton>
      </AddGroupSection>

      {/* 그룹 목록 */}
      {safeGroups.length === 0 ? (
        <NoGroupMessage>그룹을 추가하여 시작하세요.</NoGroupMessage>
      ) : (
        <GroupListContainer>
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
            modifiers={[restrictToVerticalAxis, restrictToParentElement]}
          >
            <SortableContext
              items={safeGroups.map(g => g.groupId)}
              strategy={verticalListSortingStrategy}
            >
              {safeGroups.map(group => {
                const isSelected = group.groupId === selectedGroupId;
                const isEditing = group.groupId === editingGroupId;

                return (
                  <SortableGroupItem
                    key={group.groupId}
                    group={group}
                    isSelected={isSelected}
                    isEditing={isEditing}
                    editingName={editingName}
                    onSelectGroup={onSelectGroup}
                    onStartEdit={handleStartEdit}
                    onConfirmEdit={handleConfirmEdit}
                    onCancelEdit={handleCancelEdit}
                    onDeleteGroup={onDeleteGroup}
                    onEditingNameChange={setEditingName}
                    onKeyDown={handleKeyDown}
                  />
                );
              })}
            </SortableContext>
          </DndContext>
        </GroupListContainer>
      )}
    </Container>
  );
};

export default GroupList;

// Styled Components
const Container = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
  height: 100%;
`;

const Header = styled.h3`
  font-size: 16px;
  font-weight: 600;
  color: var(--gray-800);
  margin: 0;
`;

const AddGroupSection = styled.div`
  display: flex;
  gap: 0.5rem;
  align-items: center;
`;

const AddButton = styled(Button)`
  flex-shrink: 0;
  padding: 0.5rem;
  aspect-ratio: 1;
`;

const NoGroupMessage = styled.div`
  text-align: center;
  padding: 2rem 1rem;
  color: var(--gray-500);
  font-size: 14px;
`;

const GroupListContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  overflow-y: auto;
  height: 300px;
  flex: 1;
`;

const GroupItem = styled.div<{ $isSelected: boolean; $isDragging?: boolean }>`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.75rem;
  border: 1px solid
    ${props => (props.$isSelected ? "var(--primaryColor)" : "var(--gray-300)")};
  border-radius: 6px;

  cursor: ${props => (props.$isDragging ? "grabbing" : "pointer")};
  transition: all 0.1s;

  &:hover {
    border-color: ${props =>
      props.$isSelected ? "var(--primaryColor)" : "var(--gray-400)"};
  }
`;

const GroupContent = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex: 1;
  min-width: 0;
`;

const DragHandle = styled.div`
  display: flex;
  align-items: center;
  cursor: grab;
  color: var(--gray-400);
  transition: color 0.2s;
  flex-shrink: 0;

  &:hover {
    color: var(--gray-600);
  }

  &:active {
    cursor: grabbing;
  }
`;

const GroupInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  flex: 1;
  min-width: 0;
`;

const GroupName = styled.div`
  font-size: 14px;
  font-weight: 500;
  color: var(--gray-800);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const ProductCount = styled.div`
  font-size: 12px;
  color: var(--gray-600);
`;

const GroupActions = styled.div`
  display: flex;
  gap: 0.25rem;
  opacity: 0;
  transition: opacity 0.2s;

  ${GroupItem}:hover & {
    opacity: 1;
  }
`;

const IconButton = styled.button<{ $danger?: boolean }>`
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0.25rem;
  background: transparent;
  border: none;
  color: ${props => (props.$danger ? "var(--gray-400)" : "var(--gray-400)")};
  cursor: pointer;
  border-radius: 4px;
  transition: all 0.2s;

  &:hover {
    background-color: ${props =>
      props.$danger ? "var(--red-50)" : "var(--gray-200)"};
    color: ${props => (props.$danger ? "var(--red-600)" : "var(--gray-700)")};
  }
`;

const EditSection = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  width: 100%;
`;

const EditInput = styled.input`
  flex: 1;
  width: inherit;
  padding: 0.375rem 0.5rem;
  border: 1px solid var(--primaryColor);
  border-radius: 4px;
  font-size: 14px;
  outline: none;

  &:focus {
    border-color: var(--primaryColor);
    box-shadow: 0 0 0 2px var(--blue-100);
  }
`;

const EditActions = styled.div`
  display: flex;
  gap: 0.25rem;
`;

const StyledFormInput = styled(FormInput)<{ $hasError?: boolean }>`
  ${props =>
    props.$hasError &&
    css`
      &:focus {
        border-color: var(--red-500);
        box-shadow: 0 0 0 2px rgba(239, 68, 68, 0.1);
      }
    `}
`;
