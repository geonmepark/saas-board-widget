import { useWatch } from "react-hook-form";

interface ConditionalRenderProps {
  watchField: string;
  watchValue?: string | string[];
  operator?: "equals" | "notEquals" | "includes";
  children: React.ReactNode;
}

/**
 * 폼 필드의 값을 감시하여 조건부로 children을 렌더링하는 컴포넌트
 *
 * @example
 * // "사용" 선택 시에만 하위 필드 노출
 * <ConditionalRender watchField="useComment" watchValue="Y">
 *   <FormInput field="commentOption" />
 * </ConditionalRender>
 *
 * @example
 * // 여러 값 중 하나라도 일치하면 노출
 * <ConditionalRender
 *   watchField="permission"
 *   watchValue={["ADMIN", "MEMBER"]}
 *   operator="includes"
 * >
 *   <FormInput field="option" />
 * </ConditionalRender>
 */
export const ConditionalRender = ({
  watchField,
  watchValue = "Y",
  operator = "equals",
  children,
}: ConditionalRenderProps) => {
  const currentValue = useWatch({ name: watchField });

  let shouldRender = false;

  switch (operator) {
    case "equals":
      shouldRender = currentValue === watchValue;
      break;
    case "notEquals":
      shouldRender = currentValue !== watchValue;
      break;
    case "includes":
      if (Array.isArray(watchValue)) {
        // watchValue가 배열이면, currentValue가 그 배열에 포함되는지 확인
        shouldRender = watchValue.includes(currentValue);
      } else {
        // watchValue가 문자열이면, currentValue가 그 문자열을 포함하는지 확인
        shouldRender = currentValue?.includes(watchValue);
      }
      break;
  }

  return shouldRender ? <>{children}</> : null;
};
