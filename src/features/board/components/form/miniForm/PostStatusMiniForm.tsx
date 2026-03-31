import { useEffect, useRef } from "react";
import { useFieldArray, useFormContext, useWatch } from "react-hook-form";
import { Flex } from "@radix-ui/themes";
import styled from "styled-components";
import toast from "react-hot-toast";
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
import { GripVertical, Plus, Trash2, Pin } from "lucide-react";
import { Button, FormInput } from "@sellkit/shared_ui";

interface StatusItem {
  value: string;
  isDefault?: boolean;
}

interface PostStatusMiniFormProps {
  fieldName: string;
  showDefaultPin?: boolean; // 고정(기본값) 버튼 표시 여부
}

interface PostStatusMiniFormWrapperProps {
  fieldName: string;
  watchField: string; // 감시할 라디오 필드명
  watchValue?: string; // 비교할 값 (기본값: "Y")
  showDefaultPin?: boolean; // 고정(기본값) 버튼 표시 여부
}

const SortableItem = ({
  id,
  index,
  onRemove,
  onSetDefault,
  isDefault,
  fieldName,
  showDefaultPin = true,
}: {
  id: string;
  index: number;
  onRemove: () => void;
  onSetDefault: () => void;
  isDefault: boolean;
  fieldName: string;
  showDefaultPin?: boolean;
}) => {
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

  return (
    <StatusItemContainer ref={setNodeRef} style={style}>
      <DragHandle {...attributes} {...listeners}>
        <GripVertical size={20} />
      </DragHandle>
      <FormInput
        field={`${fieldName}.${index}.value`}
        placeholder="상태값을 입력하세요"
        style={{ flex: 1 }}
      />
      {showDefaultPin && (
        <DefaultButton
          type="button"
          onClick={onSetDefault}
          $isDefault={isDefault}
          title={isDefault ? "기본값으로 설정됨" : "기본값으로 설정"}
        >
          <Pin size={18} />
        </DefaultButton>
      )}
      <DeleteButton type="button" onClick={onRemove}>
        <Trash2 size={18} />
      </DeleteButton>
    </StatusItemContainer>
  );
};

export const PostStatusMiniForm = ({
  fieldName,
  showDefaultPin = true,
}: PostStatusMiniFormProps) => {
  const { control, getValues } = useFormContext();
  const { fields, append, remove, move, update } = useFieldArray({
    control,
    name: fieldName,
  });

  const isInitializedRef = useRef(false);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = fields.findIndex(field => field.id === active.id);
      const newIndex = fields.findIndex(field => field.id === over.id);

      move(oldIndex, newIndex);
    }
  };

  const handleAddStatus = () => {
    append({ value: "", isDefault: false });
  };

  const handleRemove = (index: number) => {
    // 최소 1개는 남아있어야 함
    if (fields.length <= 1) {
      toast("최소 1개의 항목은 있어야 합니다.");
      return;
    }

    const currentValues = getValues(fieldName) as StatusItem[];
    const targetItem = currentValues[index];

    // showDefaultPin이 true일 때만 기본값 체크
    if (showDefaultPin && targetItem?.isDefault) {
      toast("기본값으로 설정된 항목은 삭제할 수 없습니다.");
      return;
    }

    remove(index);
  };

  const handleSetDefault = (index: number) => {
    // 모든 항목의 isDefault를 false로 설정하고, 선택된 항목만 true로 설정
    const currentValues = getValues(fieldName) as StatusItem[];
    currentValues.forEach((_, idx) => {
      update(idx, {
        ...currentValues[idx],
        isDefault: idx === index,
      });
    });
  };

  // 초기 렌더링 시 항목이 없으면 기본 항목 1개 추가
  useEffect(() => {
    if (!isInitializedRef.current && fields.length === 0) {
      append({ value: "", isDefault: showDefaultPin });
      isInitializedRef.current = true;
    }
  }, [fields.length, append, fieldName, showDefaultPin]);

  return (
    <Container direction="column" gap="3">
      <HeaderSection>
        <Button type="button" onClick={handleAddStatus}>
          <Plus size={18} />
          <span>추가</span>
        </Button>
      </HeaderSection>

      <ScrollableArea>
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
              {fields.map((field, index) => (
                <SortableItem
                  key={field.id}
                  id={field.id}
                  index={index}
                  onRemove={() => handleRemove(index)}
                  onSetDefault={() => handleSetDefault(index)}
                  isDefault={!!(field as unknown as StatusItem).isDefault}
                  fieldName={fieldName}
                  showDefaultPin={showDefaultPin}
                />
              ))}
            </Flex>
          </SortableContext>
        </DndContext>
      </ScrollableArea>
    </Container>
  );
};

const Container = styled(Flex)`
  width: 100%;
`;

const HeaderSection = styled.div`
  display: flex;
  justify-content: flex-end;
  width: 100%;
`;

const ScrollableArea = styled.div`
  max-height: 300px;
  overflow-y: auto;
  padding-right: 0.25rem;

  /* 스크롤바 스타일링 */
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

const StatusItemContainer = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem;
  background-color: var(--gray-50);
  border: 1px solid var(--gray-200);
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

const DefaultButton = styled.button<{ $isDefault: boolean }>`
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0.5rem;
  background: transparent;
  border: none;
  color: ${({ $isDefault }) =>
    $isDefault ? "var(--blue-500)" : "var(--gray-400)"};
  cursor: pointer;
  transition: color 0.2s;

  &:hover {
    color: ${({ $isDefault }) =>
      $isDefault ? "var(--blue-600)" : "var(--blue-400)"};
  }

  svg {
    fill: ${({ $isDefault }) => ($isDefault ? "var(--blue-500)" : "none")};
  }
`;

const DeleteButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0.5rem;
  background: transparent;
  border: none;
  color: var(--gray-400);
  cursor: pointer;
  transition: color 0.2s;

  &:hover {
    color: var(--red-500);
  }
`;

// 래퍼 컴포넌트: 조건부 렌더링
export const PostStatusMiniFormWrapper = ({
  fieldName,
  watchField,
  watchValue: expectedValue = "Y",
  showDefaultPin = true,
}: PostStatusMiniFormWrapperProps) => {
  const { control } = useFormContext();
  const currentValue = useWatch({
    control,
    name: watchField,
  });

  // expectedValue와 일치할 때만 PostStatusMiniForm 렌더링
  if (currentValue !== expectedValue) {
    return null;
  }

  return (
    <PostStatusMiniForm fieldName={fieldName} showDefaultPin={showDefaultPin} />
  );
};
