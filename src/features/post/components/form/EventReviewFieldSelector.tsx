import { useState } from "react";
import { useFormContext, useWatch, useFieldArray } from "react-hook-form";
import styled from "styled-components";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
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
import { GripVertical } from "lucide-react";

// =====================
// Types
// =====================

type ReviewField = {
  key: string;
  label: string;
  enabled: string;
};

// =====================
// SortableRow
// =====================

const SortableRow = ({
  field,
  index,
  id,
  onToggle,
  disabled,
}: {
  field: ReviewField;
  index: number;
  id: string;
  onToggle: (index: number, checked: boolean) => void;
  disabled?: boolean;
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id, disabled });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : disabled ? 0.5 : 1,
  };

  return (
    <FieldRow ref={setNodeRef} style={style}>
      <DragHandleCell
        {...attributes}
        {...listeners}
        style={{ cursor: disabled ? "default" : "grab" }}
      >
        <GripVertical size={16} />
      </DragHandleCell>
      <FieldLabelCell>{field.label}</FieldLabelCell>
      <FieldCheckCell>
        <input
          type="checkbox"
          checked={field.enabled === "Y"}
          onChange={e => onToggle(index, e.target.checked)}
          disabled={disabled}
        />
      </FieldCheckCell>
    </FieldRow>
  );
};

// =====================
// EventReviewFieldSelector
// =====================

interface EventReviewFieldSelectorProps {
  configPrefix: string;
}

const EventReviewFieldSelector = ({
  configPrefix,
}: EventReviewFieldSelectorProps) => {
  const { control, setValue, watch } = useFormContext();
  const { fields: rhfFields, move } = useFieldArray({
    control,
    name: `${configPrefix}.fields`,
  });
  const useEventReview = useWatch({
    control,
    name: `${configPrefix}.useEventReview`,
  });
  const watchedFields = watch(`${configPrefix}.fields`) as
    | ReviewField[]
    | undefined;

  const isEnabled = useEventReview === "Y";
  const enabledCount =
    watchedFields?.filter(f => f.enabled === "Y").length ?? 0;
  const totalCount = watchedFields?.length ?? 0;

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const [minFieldError, setMinFieldError] = useState(false);

  const handleMasterToggle = (checked: boolean) => {
    setValue(`${configPrefix}.useEventReview`, checked ? "Y" : "N", {
      shouldDirty: true,
    });
    if (checked) {
      watchedFields?.forEach((_, idx) => {
        setValue(`${configPrefix}.fields.${idx}.enabled`, "Y", {
          shouldDirty: true,
        });
      });
      setMinFieldError(false);
    } else {
      setMinFieldError(false);
    }
  };

  const handleFieldToggle = (index: number, checked: boolean) => {
    if (!checked && enabledCount <= 1) {
      setMinFieldError(true);
      return;
    }
    setValue(`${configPrefix}.fields.${index}.enabled`, checked ? "Y" : "N", {
      shouldDirty: true,
    });
    if (checked) setMinFieldError(false);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (active.id !== over?.id) {
      const oldIndex = rhfFields.findIndex(f => f.id === active.id);
      const newIndex = rhfFields.findIndex(f => f.id === over!.id);
      move(oldIndex, newIndex);
    }
  };

  return (
    <SelectorContainer>
      <SelectorHeader>
        <MasterCheckboxLabel>
          <input
            type="checkbox"
            checked={isEnabled}
            onChange={e => handleMasterToggle(e.target.checked)}
          />
          <span>참여자 리뷰 활성화</span>
        </MasterCheckboxLabel>
        <SelectionCount $hasError={minFieldError}>
          {isEnabled ? `${enabledCount}/${totalCount}개 선택` : "미사용"}
          {minFieldError && " (최소 1개 선택 필요)"}
        </SelectionCount>
      </SelectorHeader>
      {watchedFields && (
        <FieldListArea $disabled={!isEnabled}>
          <FieldListHeader>
            <FieldListHeaderCell style={{ width: 40 }} />
            <FieldListHeaderCell style={{ flex: 1, textAlign: "left" }}>
              필드명
            </FieldListHeaderCell>
            <FieldListHeaderCell style={{ width: 60 }}>
              사용
            </FieldListHeaderCell>
          </FieldListHeader>
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={isEnabled ? handleDragEnd : undefined}
            modifiers={[restrictToVerticalAxis, restrictToParentElement]}
          >
            <SortableContext
              items={rhfFields.map(f => f.id)}
              strategy={verticalListSortingStrategy}
            >
              {rhfFields.map((rhfField, index) => {
                const field = watchedFields[index];
                if (!field) return null;
                return (
                  <SortableRow
                    key={rhfField.id}
                    id={rhfField.id}
                    field={field}
                    index={index}
                    onToggle={handleFieldToggle}
                    disabled={!isEnabled}
                  />
                );
              })}
            </SortableContext>
          </DndContext>
        </FieldListArea>
      )}
    </SelectorContainer>
  );
};

export default EventReviewFieldSelector;

// =====================
// Styled Components
// =====================

const SelectorContainer = styled.div`
  border: 1px solid #ddd;
  border-radius: 0.4rem;
  overflow: hidden;
  background-color: #fff;
`;

const SelectorHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 20px;
`;

const MasterCheckboxLabel = styled.label`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  font-size: 1.4rem;
  font-weight: 500;
  color: var(--gray-800, #1f2937);

  input[type="checkbox"] {
    width: 18px;
    height: 18px;
    accent-color: var(--primaryColor, #e91e63);
    cursor: pointer;
  }
`;

const SelectionCount = styled.span<{ $hasError?: boolean }>`
  font-size: 1.3rem;
  color: ${props => (props.$hasError ? "#e53e3e" : "var(--gray-500, #6b7280)")};
  font-weight: ${props => (props.$hasError ? "600" : "400")};
`;

const FieldListArea = styled.div<{ $disabled?: boolean }>`
  border-top: 1px solid #ddd;
  ${props =>
    props.$disabled &&
    `
    opacity: 0.45;
    pointer-events: none;
    user-select: none;
  `}
`;

const FieldListHeader = styled.div`
  display: flex;
  align-items: center;
  padding: 8px 20px;
  background-color: #fafafa;
  border-bottom: 1px solid #ddd;
`;

const FieldListHeaderCell = styled.span`
  font-size: 1.2rem;
  font-weight: 500;
  color: var(--gray-500, #6b7280);
  text-align: center;
`;

const FieldRow = styled.div`
  display: flex;
  align-items: center;
  padding: 0 20px;
  min-height: 48px;
  background-color: #fff;
  transition: background-color 0.15s;

  &:not(:last-child) {
    border-bottom: 1px solid var(--gray-100, #f3f4f6);
  }

  &:hover {
    background-color: var(--gray-50, #f9fafb);
  }
`;

const DragHandleCell = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  color: var(--gray-300, #d1d5db);
  cursor: grab;
  flex-shrink: 0;

  &:hover {
    color: var(--gray-500, #6b7280);
  }

  &:active {
    cursor: grabbing;
  }
`;

const FieldLabelCell = styled.div`
  flex: 1;
  font-size: 1.4rem;
  color: var(--gray-700, #374151);
  user-select: none;
`;

const FieldCheckCell = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 60px;
  flex-shrink: 0;

  input[type="checkbox"] {
    width: 18px;
    height: 18px;
    accent-color: var(--primaryColor, #e91e63);
    cursor: pointer;
  }
`;
