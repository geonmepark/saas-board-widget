import { useFieldArray, useFormContext, useWatch } from "react-hook-form";
import { Flex } from "@radix-ui/themes";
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
import * as RadixSwitch from "@radix-ui/react-switch";

// =====================
// SortableFieldItem
// =====================

interface SortableFieldItemProps {
  id: string;
  index: number;
  label: string;
  fieldName: string;
}

const SortableFieldItem = ({
  id,
  index,
  label,
  fieldName,
}: SortableFieldItemProps) => {
  const { control, setValue } = useFormContext();
  const enabled = useWatch({
    control,
    name: `${fieldName}.${index}.enabled`,
  });

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const isEnabled = enabled === "Y";

  const handleToggle = (checked: boolean) => {
    setValue(`${fieldName}.${index}.enabled`, checked ? "Y" : "N", {
      shouldDirty: true,
    });
  };

  return (
    <FieldItemContainer ref={setNodeRef} style={style}>
      <DragHandle {...attributes} {...listeners}>
        <GripVertical size={20} />
      </DragHandle>
      <FieldLabel>{label}</FieldLabel>
      <ToggleWrapper>
        <StyledSwitch
          checked={isEnabled}
          onCheckedChange={handleToggle}
          id={`${fieldName}.${index}.enabled`}
        >
          <StyledThumb />
        </StyledSwitch>
      </ToggleWrapper>
    </FieldItemContainer>
  );
};

// =====================
// EventReviewFieldList
// =====================

interface EventReviewFieldListProps {
  fieldName: string;
}

const EventReviewFieldList = ({ fieldName }: EventReviewFieldListProps) => {
  const { control } = useFormContext();
  const { fields, move } = useFieldArray({
    control,
    name: fieldName,
  });

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (active.id !== over?.id) {
      const oldIndex = fields.findIndex(f => f.id === active.id);
      const newIndex = fields.findIndex(f => f.id === over!.id);
      move(oldIndex, newIndex);
      // Update order fields after move
      // Note: move is async in RHF, so we compute the new order based on intended positions
      const newOrder = [...fields];
      const [moved] = newOrder.splice(oldIndex, 1);
      newOrder.splice(newIndex, 0, moved);
      // order 불필요 — 배열 index가 순서를 결정
    }
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
      modifiers={[restrictToVerticalAxis, restrictToParentElement]}
    >
      <SortableContext
        items={fields.map(field => field.id)}
        strategy={verticalListSortingStrategy}
      >
        <Flex direction="column" gap="2">
          {fields.map((field, index) => {
            const typedField = field as typeof field & {
              label?: string;
            };
            return (
              <SortableFieldItem
                key={field.id}
                id={field.id}
                index={index}
                label={typedField.label ?? ""}
                fieldName={fieldName}
              />
            );
          })}
        </Flex>
      </SortableContext>
    </DndContext>
  );
};

// =====================
// EventReviewMiniForm (wrapper with conditional render)
// =====================

interface EventReviewMiniFormProps {
  /** 폼 필드 prefix (기본값: "boardEventConfig") */
  configPrefix?: string;
}

export const EventReviewMiniForm = ({
  configPrefix = "boardEventConfig",
}: EventReviewMiniFormProps = {}) => {
  const { control } = useFormContext();
  const useEventReview = useWatch({
    control,
    name: `${configPrefix}.useEventReview`,
  });

  if (useEventReview !== "Y") {
    return null;
  }

  return (
    <Container direction="column" gap="3">
      <ScrollableArea>
        <EventReviewFieldList fieldName={`${configPrefix}.fields`} />
      </ScrollableArea>
    </Container>
  );
};

// =====================
// Styled Components
// =====================

const Container = styled(Flex)`
  width: 100%;
`;

const ScrollableArea = styled.div`
  max-height: 300px;
  overflow-y: auto;
  padding-right: 0.25rem;

  &::-webkit-scrollbar {
    width: 6px;
  }

  &::-webkit-scrollbar-track {
    background: var(--gray-100);
    border-radius: 3px;
  }

  &::-webkit-scrollbar-thumb {
    background: var(--gray-300);
    border-radius: 3px;

    &:hover {
      background: var(--gray-400);
    }
  }
`;

const FieldItemContainer = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem;
  background-color: var(--gray-50);
  border: 1px solid #ddd;
  border-radius: 0.5rem;
  transition: all 0.2s;

  &:hover {
    background-color: var(--gray-100);
  }
`;

const DragHandle = styled.div`
  display: flex;
  align-items: center;
  cursor: grab;
  color: var(--gray-400);
  transition: color 0.2s;

  &:hover {
    color: var(--gray-600);
  }

  &:active {
    cursor: grabbing;
  }
`;

const FieldLabel = styled.span`
  flex: 1;
  font-size: 0.875rem;
  color: var(--gray-700);
  user-select: none;
`;

const ToggleWrapper = styled.div`
  display: flex;
  align-items: center;
`;

const StyledSwitch = styled(RadixSwitch.Root)`
  all: unset;
  width: 42px;
  height: 24px;
  background-color: var(--gray-300);
  border-radius: 9999px;
  position: relative;
  cursor: pointer;
  transition: background-color 0.2s;

  &[data-state="checked"] {
    background-color: var(--primaryColor, var(--blue-500));
  }

  &:focus-visible {
    outline: 2px solid var(--blue-400);
    outline-offset: 2px;
  }
`;

const StyledThumb = styled(RadixSwitch.Thumb)`
  display: block;
  width: 20px;
  height: 20px;
  background-color: white;
  border-radius: 9999px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
  transition: transform 0.2s;
  transform: translateX(2px);
  will-change: transform;

  &[data-state="checked"] {
    transform: translateX(20px);
  }
`;
