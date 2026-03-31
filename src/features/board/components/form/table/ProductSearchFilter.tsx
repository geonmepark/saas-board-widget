import { useState, useCallback, memo } from "react";
import { DefaultSelect, DefaultInput, Button } from "@sellkit/shared_ui";
import styled from "styled-components";
import { Search } from "lucide-react";

const TIREPRO_SEARCH_OPTIONS = [
  { label: "상품명", value: "productName" },
  { label: "상품코드", value: "productCode" },
  { label: "상품번호", value: "productNo" },
] as const;

const KTS_SEARCH_OPTIONS = [
  { label: "라인업", value: "patternCode" },
  { label: "타이어 규격", value: "standard" },
  { label: "상품번호", value: "productNo" },
] as const;

export const getSearchOptions = (clientId?: string | null) => {
  if (clientId === "kts") return KTS_SEARCH_OPTIONS;
  return TIREPRO_SEARCH_OPTIONS;
};

export const SEARCH_OPTIONS = TIREPRO_SEARCH_OPTIONS;

export type SearchType = string;

export interface FilterState {
  searchType: SearchType;
  searchValue: string;
}

export const createDefaultFilterState = (): FilterState => ({
  searchType: SEARCH_OPTIONS[0].value,
  searchValue: "",
});

interface ProductSearchFilterProps {
  onSearch: (filters: FilterState) => void;
  clientId?: string | null;
}

const ProductSearchFilter = memo(
  ({ onSearch, clientId }: ProductSearchFilterProps) => {
    const searchOptions = getSearchOptions(clientId);
    const [searchInput, setSearchInput] = useState<FilterState>({
      searchType: searchOptions[0].value,
      searchValue: "",
    });

    const handleSearchTypeChange = useCallback(
      (e: { value: string } | null) => {
        if (!e) return;
        setSearchInput(prev => ({
          ...prev,
          searchType: e.value as SearchType,
        }));
      },
      [],
    );

    const handleSearchValueChange = useCallback(
      (e: React.ChangeEvent<HTMLInputElement>) => {
        setSearchInput(prev => ({
          ...prev,
          searchValue: e.target.value,
        }));
      },
      [],
    );

    const handleSubmit = useCallback(
      (e: React.FormEvent) => {
        e.preventDefault();
        e.stopPropagation(); // 부모 form으로 이벤트 전파 방지
        onSearch(searchInput);
      },
      [searchInput, onSearch],
    );

    const handleReset = useCallback(() => {
      const defaultFilters = createDefaultFilterState();
      setSearchInput(defaultFilters);
      onSearch(defaultFilters);
    }, [onSearch]);

    return (
      <SearchForm onSubmit={handleSubmit}>
        <DefaultSelect
          listData={
            searchOptions as unknown as { label: string; value: string }[]
          }
          labelKey="label"
          valueKey="value"
          value={searchInput.searchType}
          onChange={handleSearchTypeChange}
          size="S"
        />
        <SearchInputWrapper>
          <DefaultInput
            type="text"
            placeholder="검색어를 입력하세요"
            value={searchInput.searchValue}
            onChange={handleSearchValueChange}
            style={{ minWidth: "250px" }}
          />

          <Button type="submit">
            <Search size={18} />
            검색
          </Button>
          <Button type="button" onClick={handleReset}>
            초기화
          </Button>
        </SearchInputWrapper>
      </SearchForm>
    );
  },
);

ProductSearchFilter.displayName = "ProductSearchFilter";

export default ProductSearchFilter;

// Styled Components
const SearchForm = styled.form`
  display: flex;
  gap: 0.5rem;
  width: 100%;

  @media (max-width: 768px) {
    flex-direction: column;
  }
`;

const SearchInputWrapper = styled.div`
  flex: 1;
  display: flex;
  gap: 0.5rem;
  @media (max-width: 768px) {
    > div:first-of-type {
      width: 100%;
    }
  }
`;
