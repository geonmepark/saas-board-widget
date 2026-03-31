import { useFormContext, useWatch } from "react-hook-form";
import { useEffect, memo, useMemo } from "react";
import styled from "styled-components";
import {
  FormInput,
  FormCheckbox,
  FormSelect,
  SubmitForm,
} from "@sellkit/shared_ui";
import { type GalleryConfig } from "./gallery.config";

interface GalleryConfigProps {
  config: GalleryConfig;
  onChange: (config: GalleryConfig) => void; // 실시간 프리뷰용
  onSubmit?: (config: GalleryConfig) => void; // 최종 제출용 (서버 통신)
}

interface GalleryConfigFormProps {
  config: GalleryConfig;
  onChange: (config: GalleryConfig) => void;
}

/**
 * 기본 설정 섹션 (제목 표시)
 * - React.memo로 최적화: useTitle, title 필드만 변경 시 리렌더
 */
const BasicConfigSection = memo(() => {
  const { control } = useFormContext<GalleryConfig>();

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
 * 기간 탭 설정 섹션
 * - React.memo로 최적화: usePeriodTabs 관련 필드만 변경 시 리렌더
 */
const PeriodTabConfigSection = memo(() => {
  const { control } = useFormContext<GalleryConfig>();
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
 * 카드 스타일 설정 섹션 (세부 제어)
 * - React.memo로 최적화
 */
const CardStyleConfigSection = memo(() => {
  return (
    <Section>
      <SectionTitle>카드 스타일</SectionTitle>

      <InputRow>
        <InputLabel>텍스트 정렬</InputLabel>
        <FormSelect
          field="textAlign"
          listData={[
            { label: "왼쪽", value: "left" },
            { label: "가운데", value: "center" },
            { label: "오른쪽", value: "right" },
          ]}
          labelKey="label"
          valueKey="value"
          size="FULL"
          placeholder="정렬 선택"
        />
      </InputRow>

      <InputRow>
        <InputLabel>이미지 비율</InputLabel>
        <FormSelect
          field="imageRatio"
          listData={[
            { label: "1:1 (정사각형)", value: "1/1" },
            { label: "4:3 (가로형)", value: "4/3" },
            { label: "3:2 (가로형)", value: "3/2" },
            { label: "16:9 (와이드)", value: "16/9" },
          ]}
          labelKey="label"
          valueKey="value"
          size="FULL"
          placeholder="비율 선택"
        />
      </InputRow>

      <Description>원하는 스타일로 자유롭게 조합하세요</Description>
    </Section>
  );
});

/**
 * 탭 설정 섹션
 * - React.memo로 최적화: useTabs, tabStyle 필드만 변경 시 리렌더
 */
const TabConfigSection = memo(() => {
  const { control } = useFormContext<GalleryConfig>();
  const useTabs = useWatch({ control, name: "useTabs" });

  return (
    <Section>
      <SectionTitle>카테고리 탭 설정</SectionTitle>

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
 * 필터 설정 섹션
 * - React.memo로 최적화: useFilters 관련 필드만 변경 시 리렌더
 */
const FilterConfigSection = memo(() => {
  const { control } = useFormContext<GalleryConfig>();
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
                  label: "기본 검색",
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
 * 표시 요소 제어 섹션
 * - React.memo로 최적화
 */
const DisplayElementsConfigSection = memo(() => {
  return (
    <Section>
      <SectionTitle>표시 요소</SectionTitle>

      <SubCheckboxGroup>
        <FormCheckbox
          field="showImage"
          type="single"
          listdata={[
            {
              label: "이미지 표시",
              value: "showImage",
            },
          ]}
        />

        <FormCheckbox
          field="showBadge"
          type="single"
          listdata={[
            {
              label: "배지 표시 (날짜 범위 등)",
              value: "showBadge",
            },
          ]}
        />

        <FormCheckbox
          field="showRating"
          type="single"
          listdata={[
            {
              label: "별점 표시",
              value: "showRating",
            },
          ]}
        />

        <FormCheckbox
          field="showOverline"
          type="single"
          listdata={[
            {
              label: "상단 라벨 표시 (상품명/설명)",
              value: "showOverline",
            },
          ]}
        />

        <FormCheckbox
          field="showDescription"
          type="single"
          listdata={[
            {
              label: "부제목 표시",
              value: "showDescription",
            },
          ]}
        />

        <FormCheckbox
          field="showAuthor"
          type="single"
          listdata={[
            {
              label: "작성자 표시",
              value: "showAuthor",
            },
          ]}
        />

        <FormCheckbox
          field="showDate"
          type="single"
          listdata={[
            {
              label: "작성일 표시",
              value: "showDate",
            },
          ]}
        />

        <FormCheckbox
          field="showHashtags"
          type="single"
          listdata={[
            {
              label: "해시태그 표시",
              value: "showHashtags",
            },
          ]}
        />
      </SubCheckboxGroup>

      <InputRow>
        <InputLabel>배지 위치</InputLabel>
        <FormSelect
          field="badgePosition"
          listData={[
            { label: "왼쪽 상단", value: "top-left" },
            { label: "오른쪽 상단", value: "top-right" },
          ]}
          labelKey="label"
          valueKey="value"
          size="FULL"
          placeholder="배지 위치 선택"
        />
      </InputRow>

      <Description>표시할 요소를 선택하세요</Description>
    </Section>
  );
});

/**
 * 레이아웃 설정 섹션
 * - React.memo로 최적화: columns, gridGap 필드만 변경 시 리렌더
 */
const LayoutConfigSection = memo(() => {
  return (
    <Section>
      <SectionTitle>레이아웃 설정</SectionTitle>

      <InputRow>
        <InputLabel>PC 컬럼 개수 (1024px 초과)</InputLabel>
        <FormInput
          field="columnsPC"
          type="number"
          placeholder="4"
          min={1}
          max={6}
          rules={{
            min: { value: 1, message: "최소 1열" },
            max: { value: 6, message: "최대 6열" },
          }}
        />
      </InputRow>

      <InputRow>
        <InputLabel>태블릿 컬럼 개수 (769-1024px)</InputLabel>
        <FormInput
          field="columnsTablet"
          type="number"
          placeholder="2"
          min={1}
          max={4}
          rules={{
            min: { value: 1, message: "최소 1열" },
            max: { value: 4, message: "최대 4열" },
          }}
        />
      </InputRow>

      <InputRow>
        <InputLabel>모바일 컬럼 개수 (768px 이하)</InputLabel>
        <FormInput
          field="columnsMobile"
          type="number"
          placeholder="1"
          min={1}
          max={2}
          rules={{
            min: { value: 1, message: "최소 1열" },
            max: { value: 2, message: "최대 2열" },
          }}
        />
      </InputRow>

      <InputRow>
        <InputLabel>카드 간격</InputLabel>
        <FormSelect
          field="gridGap"
          listData={[
            { label: "좁게 (2.4rem)", value: "compact" },
            { label: "보통 (3.0rem)", value: "normal" },
            { label: "넓게 (4.0rem)", value: "spacious" },
          ]}
          labelKey="label"
          valueKey="value"
          size="FULL"
          placeholder="간격 선택"
        />
      </InputRow>

      <Description>각 디바이스에서 표시할 컬럼 개수를 설정하세요</Description>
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
 * Gallery 템플릿 설정 폼 UI
 * - SubmitForm 내부에서 useFormContext로 form context 사용
 * - 실시간 프리뷰를 위한 debounced onChange 호출
 * - React.memo로 최적화된 섹션 컴포넌트 사용
 */
const GalleryConfigForm = ({ config, onChange }: GalleryConfigFormProps) => {
  const {
    control,
    reset,
    formState: { isDirty },
  } = useFormContext<GalleryConfig>();

  // debounced onChange (300ms 지연)
  const debouncedOnChange = useMemo(() => debounce(onChange, 300), [onChange]);

  // 폼 전체 값 감시 (실시간 프리뷰용)
  const formValues = useWatch({ control });

  // 값 변경 시 부모에게 전달 (debounced)
  useEffect(() => {
    if (isDirty && formValues) {
      debouncedOnChange(formValues as GalleryConfig);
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
      <CardStyleConfigSection />
      <DisplayElementsConfigSection />
      <LayoutConfigSection />
      <PaginationConfigSection />
    </Container>
  );
};

/**
 * Gallery 템플릿 설정 UI 패널 (공통 Form 컴포넌트 사용)
 * - 좌측 패널에서 표시될 설정 폼
 * - 실시간 프리뷰: GalleryConfigForm의 useWatch → onChange
 * - 최종 제출: SubmitForm의 submitEvent → onSubmit
 * - @sellkit/shared_ui의 Form 컴포넌트 활용
 */
const GalleryConfigPanel = ({
  config,
  onChange,
  onSubmit,
}: GalleryConfigProps) => {
  const handleSubmit = (formData: { [key: string]: string }) => {
    if (onSubmit) {
      onSubmit(formData as unknown as GalleryConfig);
    }
  };

  return (
    <SubmitForm defaultValues={config} submitEvent={handleSubmit}>
      <GalleryConfigForm config={config} onChange={onChange} />
    </SubmitForm>
  );
};

export default GalleryConfigPanel;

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
