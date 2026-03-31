import { useState, useEffect } from "react";
import styled from "styled-components";
import { DefaultSelect, DefaultInput, Button } from "@sellkit/shared_ui";
import { Search, RotateCcw, Plus } from "lucide-react";
import DateRangePicker from "@/shared/components/form/DateRangePicker";

interface FilterOption {
  label: string;
  value: string;
}

interface TemplateFilterBarProps {
  // Config 옵션
  useFilters?: boolean;
  useSearchButton?: boolean;
  useSortFilter?: boolean;
  useDateFilter?: boolean;

  // 필터 옵션
  searchTypeOptions?: FilterOption[];
  periodOptions?: FilterOption[];
  usePeriodFilter?: boolean;

  // 필터 값
  searchType?: string;
  searchValue?: string;
  sortBy?: string;
  periodStatus?: string;
  startDate?: string;
  endDate?: string;

  // Setter 함수
  setSearchType?: (value: string) => void;
  setSearchValue?: (value: string) => void;
  setSortBy?: (value: string) => void;
  setPeriodStatus?: (value: string) => void;
  setStartDate?: (value: string) => void;
  setEndDate?: (value: string) => void;

  // 핸들러
  handleSearch?: () => void;
  handleReset?: () => void;

  // 글쓰기 버튼 (runtime props)
  useCreateButton?: boolean;
  createButtonText?: string;
  onCreatePost?: () => void;
}

/**
 * 템플릿 공통 필터바 컴포넌트
 * - 탭을 제외한 하단 필터 영역 (상태, 기간, 검색, 정렬)
 * - 각 템플릿의 config에 따라 조건부 렌더링
 * - 1줄 수평 레이아웃 (모바일: 2줄로 wrap)
 */
const TemplateFilterBar = ({
  useFilters = false,
  useSearchButton = false,
  useSortFilter = false,
  useDateFilter = false,
  searchTypeOptions,
  periodOptions = [],
  usePeriodFilter = false,
  searchType = "title",
  searchValue = "",
  sortBy = "DESC",
  periodStatus,
  startDate = "",
  endDate = "",
  setSearchType,
  setSearchValue,
  setSortBy,
  setPeriodStatus,
  setStartDate,
  setEndDate,
  handleSearch,
  handleReset,
  useCreateButton = false,
  createButtonText = "글쓰기",
  onCreatePost,
}: TemplateFilterBarProps) => {
  // 내부 검색어 상태 (입력 중인 값)
  const [internalSearchValue, setInternalSearchValue] = useState(searchValue);

  // 외부 searchValue가 변경되면 내부 상태도 동기화 (초기화 등)
  useEffect(() => {
    setInternalSearchValue(searchValue);
  }, [searchValue]);

  // 검색 버튼 클릭 핸들러
  const handleSearchClick = () => {
    setSearchValue?.(internalSearchValue);
    handleSearch?.();
  };

  // 초기화 버튼 클릭 핸들러
  const handleResetClick = () => {
    setInternalSearchValue("");
    handleReset?.();
  };

  // useFilters가 false면 아무것도 렌더링하지 않음
  if (!useFilters) {
    return null;
  }

  return (
    <FilterContainer>
      {/* 기간 필터 (Date Picker) - 전체 width 사용 */}
      {useDateFilter && (
        <DateFilterWrapper>
          <DateRangePicker
            startDate={startDate}
            endDate={endDate}
            onStartDateChange={date => setStartDate?.(date)}
            onEndDateChange={date => setEndDate?.(date)}
            usePeriodButton
          />
        </DateFilterWrapper>
      )}

      {/* 나머지 필터들 (정렬, 검색 등) */}
      <FilterRow>
        {/* 정렬 필터 */}
        {useSortFilter && (
          <FilterSelectWrapper>
            <DefaultSelect
              listData={[
                { label: "최신순", value: "DESC" },
                { label: "오래된순", value: "ASC" },
              ]}
              labelKey="label"
              valueKey="value"
              value={sortBy}
              onChange={(option: any) => setSortBy?.(option?.value || "DESC")}
              size="S"
              placeholder="최신순"
              usePortal
            />
          </FilterSelectWrapper>
        )}

        {/* 기간 필터 */}
        {usePeriodFilter && periodOptions.length > 0 && (
          <FilterSelectWrapper>
            <DefaultSelect
              listData={periodOptions}
              labelKey="label"
              valueKey="value"
              value={periodStatus}
              onChange={(option: any) => {
                setPeriodStatus?.(option?.value);
              }}
              size="S"
              placeholder="기간 상태 선택"
              usePortal
            />
          </FilterSelectWrapper>
        )}

        {/* 검색 타입 */}
        {useSearchButton && (
          <FilterSelectWrapper>
            <DefaultSelect
              listData={
                searchTypeOptions || [
                  { label: "제목", value: "title" },
                  { label: "작성자", value: "memberId" },
                ]
              }
              labelKey="label"
              valueKey="value"
              value={searchType}
              onChange={(option: any) =>
                setSearchType?.(option?.value || "title")
              }
              size="S"
              placeholder="검색 타입"
              usePortal
            />
          </FilterSelectWrapper>
        )}

        {/* 검색어 입력 */}
        {useSearchButton && (
          <InputWrapper>
            <StyledDefaultInput
              value={internalSearchValue}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setInternalSearchValue(e.target.value)
              }
              placeholder="검색어를 입력하세요"
              onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
                if (e.key === "Enter") {
                  handleSearchClick();
                }
              }}
            />
          </InputWrapper>
        )}

        {/* 검색/초기화 버튼 */}
        {useSearchButton && (
          <ButtonGroup>
            <Button className="btn--primary" onClick={handleSearchClick}>
              <Search size={16} />
              검색
            </Button>
            <Button className="btn--default" onClick={handleResetClick}>
              <RotateCcw size={16} />
              초기화
            </Button>
          </ButtonGroup>
        )}

        {/* 글쓰기 버튼 */}
        {useCreateButton && (
          <CreateButtonWrapper>
            <Button className="btn--primary" onClick={onCreatePost}>
              <Plus size={16} />
              {createButtonText}
            </Button>
          </CreateButtonWrapper>
        )}
      </FilterRow>
    </FilterContainer>
  );
};

export default TemplateFilterBar;

// ===== Styled Components =====

// 전체 필터 컨테이너 (세로 배치)
const FilterContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.6rem;
  margin: 2rem 0;

  @container (max-width: 768px) {
    gap: 1.2rem;
  }
`;

// 날짜 필터 wrapper (전체 width 사용)
const DateFilterWrapper = styled.div`
  width: 100%;
  display: flex;
  align-items: flex-start;
`;

// 필터 행 (정렬, 검색 등)
const FilterRow = styled.div`
  display: flex;
  flex-direction: row;
  justify-content: flex-start;
  align-items: center;
  gap: 1.2rem;
  flex-wrap: wrap;

  @container (max-width: 768px) {
    gap: 0.8rem;
  }
`;

// 필터 셀렉트들 (최신순, 기간 등)
const FilterSelectWrapper = styled.div`
  /* width: 100%; */
  @container (max-width: 768px) {
    flex: 1 1 calc(50% - 0.4rem);
    min-width: 0;
    > div {
      width: 100%;
    }
  }
`;

// 검색 타입 셀렉트 (제목, 작성자 등)
// const SearchTypeWrapper = styled.div`
//   /* min-width: 120px; */

//   @container (max-width: 768px) {
//     flex: 1 1 calc(50% - 0.4rem);
//     min-width: 0;
//   }
// `;

const InputWrapper = styled.div`
  flex: 1;
  min-width: 240px;

  @container (max-width: 768px) {
    flex: 0 0 100%;
    min-width: 0;
  }
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 1rem;
  [data-client="kts"] & {
    > button:first-child {
      background-color: #4a4a49;
    }
  }

  @container (max-width: 768px) {
    flex: 0 1 auto;
    gap: 0.8rem;

    button {
      flex: 1;
      white-space: nowrap;
    }
  }
`;

const CreateButtonWrapper = styled.div`
  margin-left: auto;

  @container (max-width: 768px) {
    margin-left: auto;
    flex: 0 1 auto;

    button {
      white-space: nowrap;
    }
  }
`;

const StyledDefaultInput = styled(DefaultInput)`
  width: 100%;
  padding: 1rem 1.4rem;
  font-size: 1.4rem;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  outline: none;
  transition: border-color 0.2s;

  &:focus {
    border-color: var(--primaryColor);
  }

  &::placeholder {
    color: #999;
  }

  @container (max-width: 768px) {
    min-width: 0;
    font-size: 1.3rem;
    padding: 0.9rem 1.2rem;
  }
`;
