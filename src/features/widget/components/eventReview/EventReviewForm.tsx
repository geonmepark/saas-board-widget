import { useState, useMemo } from "react";
import styled from "styled-components";
import { postApi } from "@/features/post";
import { portalToast } from "@/shared/utils/portalToast";
import type { BoardEventReviewField } from "@/features/board";

interface EventReviewFormProps {
  postUID: string;
  fields: BoardEventReviewField[];
}

// 서버 키 → API 키 정규화 맵 (구 키 호환)
const FIELD_KEY_MAP: Record<string, string> = {
  contactNumber: "phoneNumber",
  warrantyCode: "couponOrWarrantyCode",
  reviewUrl: "url",
};

const normalizeFieldKey = (key: string): string => FIELD_KEY_MAP[key] || key;

const EventReviewForm = ({ postUID, fields }: EventReviewFormProps) => {
  // 활성화된 필드만 순서대로 필터링 + 키 정규화
  const enabledFields = fields
    .filter(f => f.enabled === "Y")
    .map(f => ({ ...f, key: normalizeFieldKey(f.key) }));
  // 폼 값 상태
  const [formValues, setFormValues] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    enabledFields.forEach(f => {
      initial[f.key] = "";
    });
    return initial;
  });

  // 유효성 에러 상태
  const [errors, setErrors] = useState<Record<string, string>>({});

  // 제출 중 상태
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 통합 전화번호 유효성 (하이픈 포함 형태)
  const phoneRegex =
    /^(01[0-9]-\d{3,4}-\d{4}|02-\d{3,4}-\d{4}|0[3-9][0-9]-\d{3,4}-\d{4}|1[5678]\d{2}-\d{4})$/;

  // 숫자만 추출 후 자동 하이픈 포맷팅
  const formatPhone = (value: string): string => {
    const digits = value.replace(/\D/g, "");

    // 대표번호 (15xx, 16xx, 17xx, 18xx)
    if (/^1[5678]/.test(digits)) {
      const d = digits.slice(0, 8);
      if (d.length <= 4) return d;
      return `${d.slice(0, 4)}-${d.slice(4)}`;
    }

    // 서울 (02)
    if (digits.startsWith("02")) {
      const d = digits.slice(0, 10);
      if (d.length <= 2) return d;
      // 02-xxxx-xxxx (8자리) 또는 02-xxx-xxxx (7자리)
      if (d.length <= 6) return `${d.slice(0, 2)}-${d.slice(2)}`;
      if (d.length <= 9)
        return `${d.slice(0, 2)}-${d.slice(2, 5)}-${d.slice(5)}`;
      return `${d.slice(0, 2)}-${d.slice(2, 6)}-${d.slice(6)}`;
    }

    // 휴대폰 (01x): 항상 3-4-4 (11자리)
    if (/^01/.test(digits)) {
      const d = digits.slice(0, 11);
      if (d.length <= 3) return d;
      if (d.length <= 7) return `${d.slice(0, 3)}-${d.slice(3)}`;
      return `${d.slice(0, 3)}-${d.slice(3, 7)}-${d.slice(7)}`;
    }

    // 지역번호 (0xx, 02 제외): 총 10자리→3-3-4, 11자리→3-4-4
    const d = digits.slice(0, 11);
    if (d.length <= 3) return d;
    if (d.length <= 10) {
      // 10자리 이하: 3자리 국번 (0xx-xxx-xxxx)
      if (d.length <= 6) return `${d.slice(0, 3)}-${d.slice(3)}`;
      return `${d.slice(0, 3)}-${d.slice(3, 6)}-${d.slice(6)}`;
    }
    // 11자리: 4자리 국번 (0xx-xxxx-xxxx)
    return `${d.slice(0, 3)}-${d.slice(3, 7)}-${d.slice(7)}`;
  };

  const validatePhone = (value: string): string | null => {
    if (!value.trim()) return null;
    if (!phoneRegex.test(value))
      return "올바른 연락처 형식이 아닙니다. (예: 010-1234-5678, 02-123-4567)";
    return null;
  };

  const handleChange = (key: string, value: string) => {
    // 연락처: 자동 하이픈 포맷팅
    if (key === "phoneNumber") {
      const formatted = formatPhone(value);
      setFormValues(prev => ({ ...prev, [key]: formatted }));
      // 입력 중에는 에러만 해제 (에러 표시는 blur에서)
      if (errors[key] && !validatePhone(formatted)) {
        setErrors(prev => {
          const next = { ...prev };
          delete next[key];
          return next;
        });
      }
      return;
    }

    setFormValues(prev => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors(prev => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const handleBlur = (key: string) => {
    const value = formValues[key] || "";
    const field = enabledFields.find(f => f.key === key);

    // 빈 값 체크
    if (!value.trim()) {
      if (field) {
        setErrors(prev => ({
          ...prev,
          [key]: `${field.label}을(를) 입력해 주세요.`,
        }));
      }
      return;
    }

    // 연락처 형식 체크
    if (key === "phoneNumber") {
      const err = validatePhone(value);
      if (err) {
        setErrors(prev => ({ ...prev, [key]: err }));
        return;
      }
    }

    // 에러 해제
    if (errors[key]) {
      setErrors(prev => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  // 모든 필드가 유효한지 실시간 체크 (버튼 활성화용)
  const isFormValid = useMemo(() => {
    return enabledFields.every(f => {
      const value = formValues[f.key]?.trim();
      if (!value) return false;
      if (f.key === "phoneNumber" && !phoneRegex.test(value)) return false;
      return true;
    });
  }, [formValues, enabledFields]);

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    enabledFields.forEach(f => {
      const value = formValues[f.key]?.trim();
      if (!value) {
        newErrors[f.key] = `${f.label}을(를) 입력해 주세요.`;
      } else if (f.key === "phoneNumber" && !phoneRegex.test(value)) {
        newErrors[f.key] = "올바른 연락처 형식이 아닙니다. (예: 010-1234-5678)";
      }
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    const confirmed = window.confirm("이벤트 참여 정보를 제출하시겠습니까?");
    if (!confirmed) return;

    setIsSubmitting(true);
    try {
      await postApi.webSubmitEventReview({
        postUID: Number(postUID),
        name: formValues.name || "",
        phoneNumber: formValues.phoneNumber || undefined,
        couponOrWarrantyCode: formValues.couponOrWarrantyCode || undefined,
        url: formValues.url || undefined,
      });
      portalToast("이벤트 참여가 완료되었습니다.");
      // 성공 시 폼 초기화
      setFormValues(prev => {
        const reset: Record<string, string> = {};
        Object.keys(prev).forEach(k => {
          reset[k] = "";
        });
        return reset;
      });
    } catch {
      portalToast("제출 중 오류가 발생했습니다. 다시 시도해 주세요.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // 필드 key에 따른 input type / placeholder 매핑
  const fieldMeta: Record<
    string,
    { type: string; placeholder: string; maxLength?: number }
  > = {
    name: { type: "text", placeholder: "이름을 입력해 주세요", maxLength: 15 },
    phoneNumber: { type: "tel", placeholder: "010-1234-5678" },
    couponOrWarrantyCode: {
      type: "text",
      placeholder: "보증번호 또는 쿠폰번호를 입력해 주세요",
      maxLength: 200,
    },
    url: { type: "url", placeholder: "https://example.com", maxLength: 1000 },
  };

  if (enabledFields.length === 0) return null;

  return (
    <FormContainer>
      <FormTitle>이벤트 참여</FormTitle>
      <FormFields>
        {enabledFields.map(field => {
          const meta = fieldMeta[field.key] || {
            type: "text",
            placeholder: `${field.label}을(를) 입력해 주세요`,
          };
          return (
            <FieldGroup key={field.key}>
              <FieldLabel>
                {field.label} <RequiredMark>*</RequiredMark>
              </FieldLabel>
              <FieldInput
                type={meta.type}
                inputMode={field.key === "phoneNumber" ? "numeric" : undefined}
                maxLength={meta.maxLength}
                value={formValues[field.key] || ""}
                onChange={e => handleChange(field.key, e.target.value)}
                onCompositionEnd={
                  field.key === "phoneNumber"
                    ? (e: React.CompositionEvent<HTMLInputElement>) => {
                        const cleaned = e.currentTarget.value.replace(
                          /[^0-9-]/g,
                          "",
                        );
                        handleChange(field.key, cleaned);
                      }
                    : undefined
                }
                onBlur={() => handleBlur(field.key)}
                placeholder={meta.placeholder}
                $hasError={!!errors[field.key]}
              />
              {errors[field.key] && (
                <ErrorMessage>{errors[field.key]}</ErrorMessage>
              )}
            </FieldGroup>
          );
        })}
      </FormFields>
      <SubmitButton
        type="button"
        onClick={handleSubmit}
        disabled={!isFormValid || isSubmitting}
      >
        {isSubmitting ? "제출 중..." : "참여하기"}
      </SubmitButton>
    </FormContainer>
  );
};

export default EventReviewForm;

// =====================
// Styled Components
// =====================

const FormContainer = styled.div`
  margin-top: 3rem;
  padding: 2.4rem 0;
  border-top: 1px solid #e0e0e0;
  border-bottom: 1px solid #e0e0e0;
`;

const FormTitle = styled.h3`
  font-size: 1.8rem;
  font-weight: 700;
  color: #333;
  margin-bottom: 2rem;
`;

const FormFields = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.6rem;
`;

const FieldGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
`;

const FieldLabel = styled.label`
  font-size: 1.4rem;
  font-weight: 600;
  color: #333;
`;

const RequiredMark = styled.span`
  color: #e53e3e;
`;

const FieldInput = styled.input<{ $hasError?: boolean }>`
  padding: 1rem 1.2rem;
  font-size: 1.4rem;
  border: 1px solid ${props => (props.$hasError ? "#e53e3e" : "#d0d0d0")};
  border-radius: 6px;
  outline: none;
  transition: border-color 0.2s;

  &:focus {
    border-color: ${props =>
      props.$hasError ? "#e53e3e" : "var(--primaryColor, #007bff)"};
  }

  &::placeholder {
    color: #aaa;
  }
`;

const ErrorMessage = styled.span`
  font-size: 1.2rem;
  color: #e53e3e;
`;

const SubmitButton = styled.button`
  margin-top: 2rem;
  width: 100%;
  padding: 1.2rem;
  font-size: 1.5rem;
  font-weight: 600;
  color: #fff;
  background-color: var(--primaryColor, #007bff);
  border: none;
  border-radius: 6px;
  cursor: default;
  transition:
    opacity 0.2s,
    cursor 0s;

  &:not(:disabled) {
    cursor: pointer;
  }

  &:hover:not(:disabled) {
    opacity: 0.9;
  }

  &:disabled {
    opacity: 0.6;
  }
`;
