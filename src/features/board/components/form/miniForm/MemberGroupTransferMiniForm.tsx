import { useState } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { Flex } from "@radix-ui/themes";
import styled from "styled-components";
import { ChevronRight, ChevronLeft } from "lucide-react";
import { useGetCustomerTiers } from "@/features/cafe24";

interface MemberGroup {
  groupNo: number;
  groupName: string;
}

interface MemberGroupTransferMiniFormProps {
  fieldName: string;
}

interface MemberGroupTransferMiniFormWrapperProps {
  fieldName: string;
  watchField: string; // 감시할 라디오 필드명
  watchValue?: string; // 렌더링 조건 값 (기본값: "USE")
}

const MemberGroupTransferMiniForm = ({
  fieldName,
}: MemberGroupTransferMiniFormProps) => {
  const { setValue, getValues } = useFormContext();

  // API 호출: 카페24 회원 등급 조회
  const { data: customerTiersData } = useGetCustomerTiers();

  // API 데이터 또는 빈 배열 사용
  const allMemberGroups: MemberGroup[] = customerTiersData?.data || [];

  // 현재 선택된 그룹 번호들
  const selectedGroupNos: number[] = getValues(fieldName) || [];

  // 좌측 리스트에서 체크된 항목들
  const [leftChecked, setLeftChecked] = useState<number[]>([]);

  // 우측 리스트에서 체크된 항목들
  const [rightChecked, setRightChecked] = useState<number[]>([]);

  // 선택되지 않은 그룹들 (좌측 리스트)
  const availableGroups = allMemberGroups.filter(
    group => !selectedGroupNos.includes(group.groupNo),
  );

  // 선택된 그룹들 (우측 리스트)
  const selectedGroups = allMemberGroups.filter(group =>
    selectedGroupNos.includes(group.groupNo),
  );

  // 좌측 체크박스 토글
  const handleLeftCheck = (groupNo: number) => {
    setLeftChecked(prev =>
      prev.includes(groupNo)
        ? prev.filter(no => no !== groupNo)
        : [...prev, groupNo],
    );
  };

  // 우측 체크박스 토글
  const handleRightCheck = (groupNo: number) => {
    setRightChecked(prev =>
      prev.includes(groupNo)
        ? prev.filter(no => no !== groupNo)
        : [...prev, groupNo],
    );
  };

  // 우측으로 이동 (선택된 항목들을 권한부여 그룹으로)
  const handleMoveToRight = () => {
    if (leftChecked.length === 0) return;

    const newSelectedGroupNos = [...selectedGroupNos, ...leftChecked];
    setValue(fieldName, newSelectedGroupNos, { shouldDirty: true });
    setLeftChecked([]);
  };

  // 좌측으로 이동 (권한 제거)
  const handleMoveToLeft = () => {
    if (rightChecked.length === 0) return;

    const newSelectedGroupNos = selectedGroupNos.filter(
      no => !rightChecked.includes(no),
    );
    setValue(fieldName, newSelectedGroupNos, { shouldDirty: true });
    setRightChecked([]);
  };

  return (
    <Container direction="row" gap="3">
      {/* 좌측: 회원그룹 */}
      <TableContainer>
        <TableHeader>
          <HeaderCell>회원그룹</HeaderCell>
        </TableHeader>
        <TableBody>
          {availableGroups.length === 0 ? (
            <EmptyRow>
              <EmptyMessage>회원 등급이 없습니다</EmptyMessage>
            </EmptyRow>
          ) : (
            availableGroups.map(group => (
              <TableRow key={group.groupNo}>
                <TableCell>
                  <Checkbox
                    type="checkbox"
                    checked={leftChecked.includes(group.groupNo)}
                    onChange={() => handleLeftCheck(group.groupNo)}
                  />
                </TableCell>
                <TableCell>
                  <Label>{group.groupName}</Label>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </TableContainer>

      {/* 중앙: 이동 버튼 */}
      <ButtonGroup direction="column" gap="2">
        <TransferButton
          type="button"
          onClick={handleMoveToRight}
          disabled={leftChecked.length === 0}
        >
          <ChevronRight size={20} />
        </TransferButton>
        <TransferButton
          type="button"
          onClick={handleMoveToLeft}
          disabled={rightChecked.length === 0}
        >
          <ChevronLeft size={20} />
        </TransferButton>
      </ButtonGroup>

      {/* 우측: 권한부여 회원그룹 */}
      <TableContainer>
        <TableHeader>
          <HeaderCell>권한부여 회원그룹</HeaderCell>
        </TableHeader>
        <TableBody>
          {selectedGroups.length === 0 ? (
            <EmptyRow>
              <EmptyMessage>선택된 회원 등급이 없습니다</EmptyMessage>
            </EmptyRow>
          ) : (
            selectedGroups.map(group => (
              <TableRow key={group.groupNo}>
                <TableCell>
                  <Checkbox
                    type="checkbox"
                    checked={rightChecked.includes(group.groupNo)}
                    onChange={() => handleRightCheck(group.groupNo)}
                  />
                </TableCell>
                <TableCell>
                  <Label>{group.groupName}</Label>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </TableContainer>
    </Container>
  );
};

const Container = styled(Flex)`
  width: 100%;
  align-items: stretch;
`;

const TableContainer = styled.div`
  flex: 1;
  border: 1px solid var(--gray-300);
  border-radius: 0.5rem;
  overflow: hidden;
  background-color: white;
`;

const TableHeader = styled.div`
  display: flex;

  border-bottom: 1px solid var(--gray-300);
  font-weight: 600;
  font-size: 0.875rem;
  color: var(--gray-700);
`;

const HeaderCell = styled.div`
  padding: 0.75rem 1rem;
  width: 100%;

  text-align: center;
  font-size: 1.2rem;
`;

const TableBody = styled.div`
  max-height: 250px;
  overflow-y: auto;

  /* 스크롤바 스타일링 */
  &::-webkit-scrollbar {
    width: 6px;
  }

  &::-webkit-scrollbar-track {
    background: var(--gray-100);
  }

  &::-webkit-scrollbar-thumb {
    background: var(--gray-300);
    border-radius: 3px;

    &:hover {
      background: var(--gray-400);
    }
  }
`;

const TableRow = styled.div`
  display: flex;
  border-bottom: 1px solid var(--gray-200);
  transition: background-color 0.15s;

  &:last-child {
    border-bottom: none;
  }

  &:hover {
    background-color: var(--gray-50);
  }
`;

const TableCell = styled.div`
  padding: 0.75rem 1rem;

  display: flex;
  align-items: center;
`;

const EmptyRow = styled.div`
  display: flex;
  flex-direction: column;
  font-size: 1.6rem;
`;

const Checkbox = styled.input`
  width: 1.4rem;
  height: 1.4rem;
  cursor: pointer;
  accent-color: var(--primaryColor);
`;

const Label = styled.span`
  font-size: 1.2rem;
  color: var(--gray-800);
  user-select: none;
`;

const EmptyMessage = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 3rem 1rem;
  color: var(--gray-400);
  font-size: 1.2rem;
  text-align: center;
`;

const ButtonGroup = styled(Flex)`
  justify-content: center;
  align-items: center;
  padding: 0 0.5rem;
`;

const TransferButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2.5rem;
  height: 2.5rem;
  padding: 0;
  background-color: white;
  border: 1px solid var(--gray-300);
  border-radius: 0.375rem;
  color: var(--gray-700);
  cursor: pointer;
  transition: all 0.2s;

  &:hover:not(:disabled) {
    background-color: var(--blue-50);
    border-color: var(--blue-400);
    color: var(--blue-600);
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

// 래퍼 컴포넌트: 조건부 렌더링
export const MemberGroupTransferMiniFormWrapper = ({
  fieldName,
  watchField,
  watchValue = "USE",
}: MemberGroupTransferMiniFormWrapperProps) => {
  const { control } = useFormContext();
  const currentValue = useWatch({
    control,
    name: watchField,
  });

  // watchValue와 일치할 때만 MemberGroupTransferMiniForm 렌더링
  if (currentValue !== watchValue) {
    return null;
  }

  return <MemberGroupTransferMiniForm fieldName={fieldName} />;
};

export default MemberGroupTransferMiniForm;
