import { memo, useCallback, useEffect, useRef } from "react";
import { useFieldArray, useFormContext, useWatch } from "react-hook-form";
import { Flex } from "@radix-ui/themes";
import styled from "styled-components";
import toast from "react-hot-toast";
import { Plus, Trash2, Pin } from "lucide-react";
import { Button, FormInput } from "@sellkit/shared_ui";

interface PeriodKeyword {
  value: string;
  isDefault?: boolean;
  isInitialDefault?: boolean; // 초기 생성된 기본값인지 추적
}

interface PeriodStatusMiniFormProps {
  fieldName: string;
}

interface PeriodStatusMiniFormWrapperProps {
  fieldName: string;
  watchField: string;
  watchValue?: string;
}

type PeriodType = "beforeStart" | "inProgress" | "ended";

const MAX_KEYWORDS_PER_PERIOD = 3;
const MIN_KEYWORDS_PER_PERIOD = 1;

const PERIOD_LABELS: Record<PeriodType, string> = {
  beforeStart: "시작전",
  inProgress: "진행중",
  ended: "종료",
};

const PERIOD_DEFAULT_VALUES: Record<PeriodType, string> = {
  beforeStart: "시작전",
  inProgress: "진행중",
  ended: "종료",
};

const PeriodSection = memo(
  ({
    periodType,
    fieldName,
  }: {
    periodType: PeriodType;
    fieldName: string;
  }) => {
    const { control } = useFormContext();
    const fullFieldName = `${fieldName}.${periodType}`;
    const isInitializedRef = useRef(false);

    const { fields, append, remove, update } = useFieldArray({
      control,
      name: fullFieldName,
    });

    // 현재 필드 값들을 watch로 감시
    const currentValues = useWatch({
      control,
      name: fullFieldName,
    }) as PeriodKeyword[] | undefined;

    // 초기 렌더링 시 기본값 자동 생성
    useEffect(() => {
      if (!isInitializedRef.current && fields.length === 0) {
        append({
          value: PERIOD_DEFAULT_VALUES[periodType],
          isDefault: true,
          isInitialDefault: true, // 초기 생성된 기본값으로 표시
        });
        isInitializedRef.current = true;
      }
    }, [fields.length, append, periodType]);

    const handleAdd = useCallback(() => {
      if (fields.length >= MAX_KEYWORDS_PER_PERIOD) {
        toast(`최대 ${MAX_KEYWORDS_PER_PERIOD}개까지만 추가할 수 있습니다.`);
        return;
      }
      append({ value: "", isDefault: false });
    }, [fields.length, append]);

    const handleRemove = useCallback(
      (index: number) => {
        const targetItem = currentValues?.[index];

        if (!targetItem) return;

        // 초기 생성된 기본값("시작전", "진행중", "종료")은 삭제 불가
        if (targetItem.isInitialDefault) {
          toast("기본 상태값은 삭제할 수 없습니다.");
          return;
        }

        // 최소 1개는 남아있어야 함
        if (fields.length <= MIN_KEYWORDS_PER_PERIOD) {
          toast(`최소 ${MIN_KEYWORDS_PER_PERIOD}개의 항목은 있어야 합니다.`);
          return;
        }

        // 기본값으로 설정된 항목은 삭제 불가
        if (targetItem.isDefault) {
          toast("기본값으로 설정된 항목은 삭제할 수 없습니다.");
          return;
        }

        remove(index);
      },
      [currentValues, fields.length, remove],
    );

    const handleSetDefault = useCallback(
      (index: number) => {
        const targetItem = currentValues?.[index];

        if (!targetItem) return;

        // 빈 값을 기본값으로 설정할 수 없음
        if (!targetItem.value?.trim()) {
          toast("빈 값은 기본값으로 설정할 수 없습니다.");
          return;
        }

        // 이미 기본값이면 무시
        if (targetItem.isDefault) {
          return;
        }

        // 선택된 항목만 기본값으로 설정하고, 나머지는 기본값 해제
        currentValues.forEach((item, idx) => {
          const shouldBeDefault = idx === index;
          // 변경이 필요한 경우만 업데이트
          if (item.isDefault !== shouldBeDefault) {
            update(idx, {
              ...item,
              isDefault: shouldBeDefault,
            });
          }
        });

        toast("기본값으로 설정되었습니다.");
      },
      [currentValues, update],
    );

    return (
      <SectionContainer direction="column" gap="2">
        <SectionHeader>
          <SectionTitle>{PERIOD_LABELS[periodType]}</SectionTitle>
          <Button
            type="button"
            onClick={handleAdd}
            disabled={fields.length >= MAX_KEYWORDS_PER_PERIOD}
          >
            <Plus size={18} />
            <span>추가</span>
          </Button>
        </SectionHeader>

        <KeywordList direction="column" gap="2">
          {fields.map((field, index) => {
            const item = currentValues?.[index];
            // 초기 생성된 기본값인지 확인
            const isFixedDefault = item?.isInitialDefault || false;

            return (
              <KeywordItem key={field.id}>
                <FormInput
                  field={`${fullFieldName}.${index}.value`}
                  placeholder="새 상태값을 입력하세요"
                  style={{ flex: 1 }}
                  disabled={isFixedDefault}
                />
                <IconGroup>
                  <DefaultButton
                    type="button"
                    onClick={() => handleSetDefault(index)}
                    $isDefault={!!item?.isDefault}
                    disabled={!item?.value?.trim()}
                    title={
                      item?.isDefault ? "기본값으로 설정됨" : "기본값으로 설정"
                    }
                  >
                    <Pin size={18} />
                  </DefaultButton>
                  {isFixedDefault ? (
                    <IconPlaceholder />
                  ) : (
                    <DeleteButton
                      type="button"
                      onClick={() => handleRemove(index)}
                    >
                      <Trash2 size={18} />
                    </DeleteButton>
                  )}
                </IconGroup>
              </KeywordItem>
            );
          })}
        </KeywordList>
      </SectionContainer>
    );
  },
);

PeriodSection.displayName = "PeriodSection";

const PeriodStatusMiniForm = memo(
  ({ fieldName }: PeriodStatusMiniFormProps) => {
    return (
      <Container direction="column" gap="3">
        <PeriodSection periodType="beforeStart" fieldName={fieldName} />
        <PeriodSection periodType="inProgress" fieldName={fieldName} />
        <PeriodSection periodType="ended" fieldName={fieldName} />
      </Container>
    );
  },
);

PeriodStatusMiniForm.displayName = "PeriodStatusMiniForm";

const Container = styled(Flex)`
  width: 100%;
  padding: 1rem;
  background-color: var(--gray-50);
  border: 1px solid var(--gray-200);
  border-radius: 0.5rem;
`;

const SectionContainer = styled(Flex)`
  padding: 0.75rem;
  background-color: white;
  border: 1px solid var(--gray-200);
  border-radius: 0.5rem;
`;

const SectionHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
`;

const SectionTitle = styled.span`
  font-size: 1.4rem;
  font-weight: 600;
  color: #222;
`;

const KeywordList = styled(Flex)`
  padding-left: 0.5rem;
`;

const KeywordItem = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem;
  background-color: var(--gray-50);
  border: 1px solid var(--gray-200);
  border-radius: 0.375rem;
  transition: all 0.2s;

  &:hover {
    background-color: var(--gray-100);
  }
`;

const IconGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 0;
  min-width: 70px;
`;

const IconPlaceholder = styled.div`
  width: 34px;
  height: 34px;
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

  &:hover:not(:disabled) {
    color: ${({ $isDefault }) =>
      $isDefault ? "var(--blue-600)" : "var(--blue-400)"};
  }

  &:disabled {
    opacity: 0.3;
    cursor: not-allowed;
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
export const PeriodStatusMiniFormWrapper = memo(
  ({
    fieldName,
    watchField,
    watchValue: expectedValue = "Y",
  }: PeriodStatusMiniFormWrapperProps) => {
    const { control } = useFormContext();
    const currentValue = useWatch({
      control,
      name: watchField,
    });

    if (currentValue !== expectedValue) {
      return null;
    }

    return <PeriodStatusMiniForm fieldName={fieldName} />;
  },
);

// PeriodStatusMiniFormWrapper.displayName = "PeriodStatusMiniFormWrapper";

export default PeriodStatusMiniForm;
