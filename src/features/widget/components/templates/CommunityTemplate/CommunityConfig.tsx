import { useFormContext, useWatch } from "react-hook-form";
import { useEffect, memo, useMemo } from "react";
import styled from "styled-components";
import { FormCheckbox, FormSelect, SubmitForm } from "@sellkit/shared_ui";
import { type CommunityConfig } from "./community.config";

interface CommunityConfigProps {
  config: CommunityConfig;
  onChange: (config: CommunityConfig) => void; // 실시간 프리뷰용
  onSubmit?: (config: CommunityConfig) => void; // 최종 제출용 (서버 통신)
}

interface CommunityConfigFormProps {
  config: CommunityConfig;
  onChange: (config: CommunityConfig) => void;
}

/**
 * 표시 요소 섹션
 */
const DisplayElementsSection = memo(() => {
  return (
    <Section>
      <SectionTitle>표시 요소</SectionTitle>

      <SubCheckboxGroup>
        <FormCheckbox
          field="showBadge"
          type="single"
          listdata={[{ label: "카테고리 뱃지 표시", value: "showBadge" }]}
        />

        <FormCheckbox
          field="showPopularBadge"
          type="single"
          listdata={[
            { label: "트로피 아이콘 표시 (인기글)", value: "showPopularBadge" },
          ]}
        />

        <FormCheckbox
          field="showThumbnail"
          type="single"
          listdata={[{ label: "이미지 표시", value: "showThumbnail" }]}
        />

        <FormCheckbox
          field="showLikeCount"
          type="single"
          listdata={[{ label: "좋아요 수 표시", value: "showLikeCount" }]}
        />

        <FormCheckbox
          field="showViewCount"
          type="single"
          listdata={[{ label: "조회수 표시", value: "showViewCount" }]}
        />

        <FormCheckbox
          field="showTotalCount"
          type="single"
          listdata={[
            {
              label: "전체 게시글 수 표시 (전체 N개)",
              value: "showTotalCount",
            },
          ]}
        />

        <FormCheckbox
          field="showCreateButton"
          type="single"
          listdata={[{ label: "글쓰기 버튼 표시", value: "showCreateButton" }]}
        />
      </SubCheckboxGroup>

      <InputRow>
        <InputLabel>이름 / 날짜 정렬</InputLabel>
        <FormSelect
          field="metaLayout"
          listData={[
            { label: "좌측 정렬", value: "left" },
            { label: "양쪽 정렬 (이름 ↔ 날짜)", value: "space-between" },
          ]}
          labelKey="label"
          valueKey="value"
          size="FULL"
          placeholder="정렬 방식 선택"
        />
      </InputRow>
    </Section>
  );
});

/**
 * 댓글 영역 설정 섹션
 */
const CommentDisplaySection = memo(() => {
  const { control } = useFormContext<CommunityConfig>();
  const commentDisplayMode = useWatch({ control, name: "commentDisplayMode" });

  return (
    <Section>
      <SectionTitle>댓글 영역 설정</SectionTitle>

      <InputRow>
        <InputLabel>표시 방식</InputLabel>
        <FormSelect
          field="commentDisplayMode"
          listData={[
            { label: "없음 (숨김)", value: "none" },
            { label: "댓글/답글 수 표시", value: "count" },
            { label: "답변 상태 표시 (답변완료/미답변)", value: "status" },
          ]}
          labelKey="label"
          valueKey="value"
          size="FULL"
          placeholder="표시 방식 선택"
        />
      </InputRow>

      {commentDisplayMode === "status" && (
        <Description>
          {'카테고리 뱃지 우측에 "답변완료" / "미답변" 뱃지가 표시됩니다.'}
          <br />
          {'댓글이 1개 이상이면 "답변완료", 없으면 "미답변"으로 표시됩니다.'}
        </Description>
      )}

      {commentDisplayMode === "count" && (
        <Description>
          게시글 우측에 댓글/답글 수가 박스 형태로 표시됩니다.
        </Description>
      )}
    </Section>
  );
});

/**
 * debounce 유틸 함수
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
 * Community 템플릿 설정 폼 UI
 */
const CommunityConfigForm = ({
  config,
  onChange,
}: CommunityConfigFormProps) => {
  const {
    control,
    reset,
    formState: { isDirty },
  } = useFormContext<CommunityConfig>();

  const debouncedOnChange = useMemo(() => debounce(onChange, 300), [onChange]);

  const formValues = useWatch({ control });

  useEffect(() => {
    if (isDirty && formValues) {
      debouncedOnChange(formValues as CommunityConfig);
    }
  }, [formValues, isDirty, debouncedOnChange]);

  useEffect(() => {
    reset(config);
  }, [config, reset]);

  return (
    <Container>
      <DisplayElementsSection />
      <CommentDisplaySection />
    </Container>
  );
};

/**
 * 커뮤니티형 템플릿 설정 패널
 */
const CommunityConfigPanel = ({
  config,
  onChange,
  onSubmit,
}: CommunityConfigProps) => {
  const handleSubmit = (formData: { [key: string]: string }) => {
    if (onSubmit) {
      onSubmit(formData as unknown as CommunityConfig);
    }
  };

  return (
    <SubmitForm defaultValues={config} submitEvent={handleSubmit}>
      <CommunityConfigForm config={config} onChange={onChange} />
    </SubmitForm>
  );
};

export default CommunityConfigPanel;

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

const Description = styled.p`
  font-size: 1.2rem;
  color: var(--gray-500);
  margin-top: 8px;
  margin-left: 24px;
  line-height: 1.6;
`;
