import { useFormContext, useWatch } from "react-hook-form";
import { useEffect, memo, useMemo } from "react";
import styled from "styled-components";
import {
  FormInput,
  FormCheckbox,
  FormSelect,
  SubmitForm,
} from "@sellkit/shared_ui";
import { type TableConfig } from "./table.config";

interface TableConfigProps {
  config: TableConfig;
  onChange: (config: TableConfig) => void; // 실시간 프리뷰용
  onSubmit?: (config: TableConfig) => void; // 최종 제출용 (서버 통신)
}

interface TableConfigFormProps {
  config: TableConfig;
  onChange: (config: TableConfig) => void;
}

// ========================================
// Column/Sorting Metadata Configuration
// ========================================

/**
 * 컬럼 필드 메타데이터
 *
 * @property key - React key용 고유 식별자
 * @property label - 표시 레이블 (예: "번호", "카테고리")
 * @property columnField - 가시성 토글 필드 경로 (예: "columns.showNumber")
 * @property sortingField - 정렬 토글 필드 경로 (예: "sorting.enableSortByNumber")
 * @property hasVisibility - 가시성 체크박스 표시 여부
 * @property hasSorting - 정렬 체크박스 표시 여부
 */
interface ColumnFieldMetadata {
  key: string;
  label: string;
  columnField?: string;
  sortingField?: string;
  hasVisibility: boolean;
  hasSorting: boolean;
}

/**
 * 컬럼 및 정렬 메타데이터 설정
 *
 * 이 배열은 모든 테이블 컬럼과 그 기능을 정의합니다:
 * - hasVisibility: true → "컬럼 표시 설정" 섹션에 표시
 * - hasSorting: true → "컬럼별 정렬 기능" 섹션에 표시
 *
 * 특수 케이스:
 * - title: 항상 표시되므로 가시성 토글 없음 (hasVisibility: false, hasSorting: true)
 * - status/rating/commentCount: 정렬 기능 없음 (hasVisibility: true, hasSorting: false)
 *
 * 새 컬럼 추가 방법:
 * 1. 이 배열에 항목 추가
 * 2. table.config.ts의 TableColumnConfig/TableSortingConfig에 필드 추가
 * 3. TableTemplate.tsx의 컬럼 생성 로직 추가
 * 4. table.config.ts의 Zod 스키마 업데이트
 */
const COLUMN_METADATA: readonly ColumnFieldMetadata[] = [
  {
    key: "number",
    label: "번호",
    columnField: "columns.showNumber",
    sortingField: "sorting.enableSortByNumber",
    hasVisibility: true,
    hasSorting: true,
  },
  {
    key: "category",
    label: "카테고리",
    columnField: "columns.showCategory",
    sortingField: "sorting.enableSortByCategory",
    hasVisibility: true,
    hasSorting: true,
  },
  {
    key: "author",
    label: "작성자",
    columnField: "columns.showAuthor",
    sortingField: "sorting.enableSortByAuthor",
    hasVisibility: true,
    hasSorting: true,
  },
  {
    key: "date",
    label: "작성일",
    columnField: "columns.showDate",
    sortingField: "sorting.enableSortByDate",
    hasVisibility: true,
    hasSorting: true,
  },
  {
    key: "views",
    label: "조회수",
    columnField: "columns.showViews",
    sortingField: "sorting.enableSortByViews",
    hasVisibility: true,
    hasSorting: true,
  },
  {
    key: "status",
    label: "상태",
    columnField: "columns.showStatus",
    sortingField: undefined,
    hasVisibility: true,
    hasSorting: false,
  },
  {
    key: "rating",
    label: "평점",
    columnField: "columns.showRating",
    sortingField: undefined,
    hasVisibility: true,
    hasSorting: false,
  },
  {
    key: "commentCount",
    label: "댓글수",
    columnField: "columns.showCommentCount",
    sortingField: undefined,
    hasVisibility: true,
    hasSorting: false,
  },
  {
    key: "inquiryStatus",
    label: "문의상태",
    columnField: "columns.showInquiryStatus",
    sortingField: undefined,
    hasVisibility: true,
    hasSorting: false,
  },
  {
    key: "title",
    label: "제목",
    columnField: undefined,
    sortingField: "sorting.enableSortByTitle",
    hasVisibility: false,
    hasSorting: true,
  },
] as const;

/**
 * 기본 설정 섹션 (제목 표시)
 * - React.memo로 최적화: useTitle, title 필드만 변경 시 리렌더
 */
const BasicConfigSection = memo(() => {
  const { control } = useFormContext<TableConfig>();
  const useTitle = useWatch({ control, name: "useTitle" });

  return (
    <Section>
      <SectionTitle>기본 설정</SectionTitle>

      <FormCheckbox
        field="useTitle"
        type="single"
        listdata={[
          {
            label: "제목 표시",
            value: "useTitle",
          },
        ]}
      />

      {useTitle && (
        <InputRow>
          <InputLabel>제목 텍스트</InputLabel>
          <FormInput
            field="title"
            placeholder="제목을 입력"
            // rules={{
            //   required: "제목을 입력하세요",
            //   minLength: { value: 1, message: "제목을 입력하세요" },
            //   maxLength: {
            //     value: 50,
            //     message: "제목은 50자 이하여야 합니다",
            //   },
            // }}
          />
        </InputRow>
      )}
    </Section>
  );
});

/**
 * 탭 설정 섹션
 * - React.memo로 최적화: useTabs 필드만 변경 시 리렌더
 */
const TabConfigSection = memo(() => {
  const { control } = useFormContext<TableConfig>();
  const useTabs = useWatch({ control, name: "useTabs" });

  return (
    <Section>
      <SectionTitle>탭 설정</SectionTitle>

      <FormCheckbox
        field="useTabs"
        type="single"
        listdata={[
          {
            label: "탭 형식 사용",
            value: "useTabs",
          },
        ]}
      />

      {useTabs && (
        <InputRow>
          <InputLabel>탭 스타일</InputLabel>
          <FormSelect
            field="tabStyle"
            listData={[
              { label: "기본 (언더라인)", value: "default" },
              { label: "버튼형", value: "button" },
            ]}
            labelKey="label"
            valueKey="value"
            size="FULL"
            placeholder="탭 스타일 선택"
          />
        </InputRow>
      )}

      <Description>
        {useTabs
          ? "게시판에 카테고리가 있으면 자동으로 탭으로 표시됩니다"
          : "풀어진 버튼 리스트로 표시됩니다"}
      </Description>
    </Section>
  );
});

/**
 * 기간 탭 설정 섹션
 * - React.memo로 최적화: usePeriodTabs 관련 필드만 변경 시 리렌더
 */
const PeriodTabConfigSection = memo(() => {
  const { control } = useFormContext<TableConfig>();
  const usePeriodTabs = useWatch({ control, name: "usePeriodTabs" });

  return (
    <Section>
      <SectionTitle>기간 탭 설정</SectionTitle>

      <FormCheckbox
        field="usePeriodTabs"
        type="single"
        listdata={[
          {
            label: "기간 탭 사용",
            value: "usePeriodTabs",
          },
        ]}
      />

      {usePeriodTabs && (
        <>
          {/* 진행전 - 주석 처리 */}
          {/* <InputRow>
            <InputLabel>진행전 탭명</InputLabel>
            <FormInput
              field="periodTabUpcomingLabel"
              placeholder="진행전"
            />
          </InputRow> */}

          <InputRow>
            <InputLabel>진행중 탭명</InputLabel>
            <FormInput field="periodTabOngoingLabel" placeholder="진행중" />
          </InputRow>

          <InputRow>
            <InputLabel>종료 탭명</InputLabel>
            <FormInput field="periodTabEndedLabel" placeholder="종료" />
          </InputRow>

          <InputRow>
            <InputLabel>탭 스타일</InputLabel>
            <FormSelect
              field="periodTabStyle"
              listData={[
                { label: "기본 (언더라인)", value: "default" },
                { label: "버튼형", value: "button" },
              ]}
              labelKey="label"
              valueKey="value"
              size="FULL"
              placeholder="탭 스타일 선택"
            />
          </InputRow>
        </>
      )}
    </Section>
  );
});

/**
 * 필터 설정 섹션
 * - React.memo로 최적화: useFilters 관련 필드만 변경 시 리렌더
 */
const FilterConfigSection = memo(() => {
  const { control } = useFormContext<TableConfig>();
  const useFilters = useWatch({ control, name: "useFilters" });

  return (
    <Section>
      <SectionTitle>필터 설정</SectionTitle>

      <FormCheckbox
        field="useFilters"
        type="single"
        listdata={[
          {
            label: "필터 영역 사용",
            value: "useFilters",
          },
        ]}
      />

      {useFilters && (
        <>
          <SubCheckboxGroup>
            <FormCheckbox
              field="useDateFilter"
              type="single"
              listdata={[
                {
                  label: "기간 필터",
                  value: "useDateFilter",
                },
              ]}
            />

            <FormCheckbox
              field="useSortFilter"
              type="single"
              listdata={[
                {
                  label: "정렬 필터",
                  value: "useSortFilter",
                },
              ]}
            />

            {/* <FormCheckbox
            field="useCategoryFilter"
            type="single"
            listdata={[
              {
                label: "카테고리 필터",
                value: "useCategoryFilter",
              },
            ]}
          /> */}

            <FormCheckbox
              field="useSearchButton"
              type="single"
              listdata={[
                {
                  label: "검색 버튼",
                  value: "useSearchButton",
                },
              ]}
            />
          </SubCheckboxGroup>

          <InputRow>
            <InputLabel>필터바 위치</InputLabel>
            <FormSelect
              field="filterBarPosition"
              listData={[
                { label: "상단 (탭 아래)", value: "top" },
                { label: "하단 (컨텐츠 아래)", value: "bottom" },
              ]}
              labelKey="label"
              valueKey="value"
              size="FULL"
              placeholder="필터바 위치 선택"
            />
          </InputRow>
        </>
      )}
    </Section>
  );
});

/**
 * 테이블 형식 설정 섹션
 * - React.memo로 최적화
 */
const TableTypeSection = memo(() => {
  const { control } = useFormContext<TableConfig>();
  const tableType = useWatch({
    control,
    name: "tableFeatures.tableType",
  });

  return (
    <Section>
      <SectionTitle>테이블 형식</SectionTitle>

      <InputRow>
        <InputLabel>테이블 형식 선택</InputLabel>
        <FormSelect
          field="tableFeatures.tableType"
          listData={[
            { label: "기본형 (상세페이지)", value: "default" },
            { label: "드롭다운형", value: "dropdown" },
          ]}
          labelKey="label"
          valueKey="value"
        />
      </InputRow>

      {tableType === "dropdown" && (
        <>
          <Description>
            행 클릭 시 드롭다운으로 컨텐츠가 표시됩니다.
          </Description>
          <InputRow>
            <InputLabel>드롭다운 컬럼</InputLabel>
            <FormSelect
              field="tableFeatures.dropdownColumn"
              listData={[
                { label: "본문 (content)", value: "content" },
                { label: "제목", value: "title" },
                { label: "카테고리", value: "category" },
                { label: "작성자", value: "author" },
                { label: "작성일", value: "date" },
                { label: "조회수", value: "views" },
              ]}
              labelKey="label"
              valueKey="value"
            />
          </InputRow>
        </>
      )}
    </Section>
  );
});

/**
 * 컬럼 표시 설정 섹션
 * - React.memo로 최적화
 * - COLUMN_METADATA를 기반으로 동적 렌더링
 */
const ColumnConfigSection = memo(() => {
  const visibilityColumns = COLUMN_METADATA.filter(meta => meta.hasVisibility);

  return (
    <Section>
      <SectionTitle>컬럼 표시 설정</SectionTitle>

      <SubCheckboxGroup>
        {visibilityColumns.map(meta => (
          <FormCheckbox
            key={meta.key}
            field={meta.columnField!}
            type="single"
            listdata={[
              {
                label: `${meta.label} 컬럼`,
                value: meta.columnField!,
              },
            ]}
          />
        ))}
      </SubCheckboxGroup>

      <Description>제목 컬럼은 항상 표시됩니다</Description>
    </Section>
  );
});

/**
 * 정렬 기능 설정 섹션
 * - React.memo로 최적화
 * - COLUMN_METADATA를 기반으로 동적 렌더링
 */
const SortingConfigSection = memo(() => {
  const sortableColumns = COLUMN_METADATA.filter(meta => meta.hasSorting);

  return (
    <Section>
      <SectionTitle>컬럼별 정렬 기능</SectionTitle>

      <SubCheckboxGroup>
        {sortableColumns.map(meta => (
          <FormCheckbox
            key={meta.key}
            field={meta.sortingField!}
            type="single"
            listdata={[
              {
                label: `${meta.label} 정렬`,
                value: meta.sortingField!,
              },
            ]}
          />
        ))}
      </SubCheckboxGroup>
    </Section>
  );
});

/**
 * 테이블 고급 기능 설정 섹션
 * - React.memo로 최적화
 */
const TableFeaturesSection = memo(() => {
  const { control } = useFormContext<TableConfig>();
  const enableScroll = useWatch({
    control,
    name: "tableFeatures.enableScroll",
  });

  return (
    <Section>
      <SectionTitle>테이블 고급 기능</SectionTitle>

      <SubCheckboxGroup>
        {/* //! 행 선택 기능 임시 비활성화 */}
        {/* <FormCheckbox
          field="tableFeatures.enableRowSelection"
          type="single"
          listdata={[
            {
              label: "행 선택 (체크박스)",
              value: "tableFeatures.enableRowSelection",
            },
          ]}
        /> */}

        <FormCheckbox
          field="tableFeatures.enableColumnVisibilityToggle"
          type="single"
          listdata={[
            {
              label: "컬럼 표시/숨김 버튼",
              value: "tableFeatures.enableColumnVisibilityToggle",
            },
          ]}
        />

        <FormCheckbox
          field="tableFeatures.enableColumnReorder"
          type="single"
          listdata={[
            {
              label: "컬럼 드래그앤드롭 순서 변경",
              value: "tableFeatures.enableColumnReorder",
            },
          ]}
        />
        {/* //! 풀스크린 기능 임시 비활성화 */}
        {/* <FormCheckbox
          field="tableFeatures.enableFullscreen"
          type="single"
          listdata={[
            {
              label: "풀스크린 모드",
              value: "tableFeatures.enableFullscreen",
            },
          ]}
        /> */}

        <FormCheckbox
          field="tableFeatures.enableVirtualization"
          type="single"
          listdata={[
            {
              label: "가상화 모드 (대용량 데이터)",
              value: "tableFeatures.enableVirtualization",
            },
          ]}
        />

        {/* //! 행 클릭 기능 임시 비활성화 */}
        {/* <FormCheckbox
          field="tableFeatures.enableRowClick"
          type="single"
          listdata={[
            {
              label: "행 클릭 활성화",
              value: "tableFeatures.enableRowClick",
            },
          ]}
        /> */}
        <FormCheckbox
          field="tableFeatures.enableScroll"
          type="single"
          listdata={[
            {
              label: "스크롤 모드",
              value: "tableFeatures.enableScroll",
            },
          ]}
        />
      </SubCheckboxGroup>

      <InputRow>
        <InputLabel>최대 높이 (스크롤 모드 활성화 시 적용)</InputLabel>
        <FormInput
          field="tableFeatures.maxHeight"
          type="number"
          placeholder="600"
          disabled={!enableScroll}
          rules={{
            min: { value: 200, message: "최소 200px" },
            max: { value: 2000, message: "최대 2000px" },
          }}
          suffixIcon={
            <span style={{ fontSize: "1.3rem", color: "var(--gray-500)" }}>
              px
            </span>
          }
        />
      </InputRow>
    </Section>
  );
});

/**
 * 페이지네이션 설정 섹션
 * - React.memo로 최적화: usePagination, itemsPerPage 필드만 변경 시 리렌더
 */
const PaginationConfigSection = memo(() => {
  return (
    <Section>
      <SectionTitle>페이지네이션</SectionTitle>

      <FormCheckbox
        field="usePagination"
        type="single"
        listdata={[
          {
            label: "페이지네이션 사용",
            value: "usePagination",
          },
        ]}
      />
    </Section>
  );
});

/**
 * debounce 유틸 함수
 * - onChange 호출을 지연시켜 불필요한 렌더링 방지
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function debounce<T extends (...args: any[]) => any>(
  func: T,
  delay: number,
): (...args: Parameters<T>) => void {
  let timeoutId: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), delay);
  };
}

/**
 * Table 템플릿 설정 폼 UI
 * - SubmitForm 내부에서 useFormContext로 form context 사용
 * - 실시간 프리뷰를 위한 debounced onChange 호출
 * - React.memo로 최적화된 섹션 컴포넌트 사용
 */
const TableConfigForm = ({ config, onChange }: TableConfigFormProps) => {
  const {
    control,
    reset,
    formState: { isDirty },
  } = useFormContext<TableConfig>();

  // debounced onChange (300ms 지연)
  const debouncedOnChange = useMemo(() => debounce(onChange, 300), [onChange]);

  // 폼 전체 값 감시 (실시간 프리뷰용)
  const formValues = useWatch({ control });

  // 값 변경 시 부모에게 전달 (debounced)
  useEffect(() => {
    if (isDirty && formValues) {
      debouncedOnChange(formValues as TableConfig);
    }
  }, [formValues, isDirty, debouncedOnChange]);

  // config prop 변경 시 폼 리셋 (템플릿 변경 등)
  useEffect(() => {
    reset(config);
  }, [config, reset]);

  return (
    <Container>
      <BasicConfigSection />
      <PeriodTabConfigSection />
      <TabConfigSection />
      <FilterConfigSection />
      <TableTypeSection />
      <ColumnConfigSection />
      <SortingConfigSection />
      <TableFeaturesSection />
      <PaginationConfigSection />
    </Container>
  );
};

/**
 * Table 템플릿 설정 UI 패널 (공통 Form 컴포넌트 사용)
 * - 좌측 패널에서 표시될 설정 폼
 * - 실시간 프리뷰: TableConfigForm의 useWatch → onChange
 * - 최종 제출: SubmitForm의 submitEvent → onSubmit
 * - @sellkit/shared_ui의 Form 컴포넌트 활용
 */
const TableConfigPanel = ({ config, onChange, onSubmit }: TableConfigProps) => {
  const handleSubmit = (formData: { [key: string]: string }) => {
    if (onSubmit) {
      onSubmit(formData as unknown as TableConfig);
    }
  };

  return (
    <SubmitForm defaultValues={config} submitEvent={handleSubmit}>
      <TableConfigForm config={config} onChange={onChange} />
    </SubmitForm>
  );
};

export default TableConfigPanel;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

const Section = styled.div`
  padding-bottom: 20px;
  border-bottom: 1px solid var(--gray-200);

  &:last-child {
    border-bottom: none;
  }
`;

const SectionTitle = styled.h4`
  font-size: 1.5rem;
  font-weight: 600;
  margin-bottom: 12px;
  color: var(--gray-800);
`;

const Description = styled.p`
  font-size: 1.2rem;
  color: var(--gray-500);
  margin-top: 8px;
  margin-left: 24px;
`;

const SubCheckboxGroup = styled.div`
  margin-left: 24px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 8px;
`;

const InputRow = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-top: 8px;
  margin-left: 24px;
`;

const InputLabel = styled.label`
  font-size: 1.3rem;
  font-weight: 500;
  color: var(--gray-600);
`;
