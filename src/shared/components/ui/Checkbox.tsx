import styled from "styled-components";
import { Check } from "lucide-react";

const CheckboxWrapper = styled.label`
  display: inline-flex;
  align-items: center;
  cursor: pointer;
`;

const HiddenCheckbox = styled.input.attrs({ type: "checkbox" })`
  position: absolute;
  opacity: 0;
  width: 0;
  height: 0;
`;

const StyledCheckbox = styled.div<{ $checked: boolean; $disabled?: boolean }>`
  width: 16px;
  height: 16px;
  border: 2px solid
    ${props => (props.$checked ? "var(--primaryColor)" : "var(--gray-400)")};
  border-radius: 4px;
  background-color: ${props =>
    props.$checked ? "var(--primaryColor)" : "var(--gray-0)"};
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
  cursor: ${props => (props.$disabled ? "not-allowed" : "pointer")};
  opacity: ${props => (props.$disabled ? 0.5 : 1)};

  &:hover {
    border-color: ${props =>
      props.$disabled ? "var(--gray-400)" : "var(--primaryColor)"};
  }

  &:focus-within {
    outline: 2px solid var(--primaryColor-10);
    outline-offset: 2px;
  }

  svg {
    width: 12px;
    height: 12px;
    color: var(--gray-0);
    opacity: ${props => (props.$checked ? 1 : 0)};
    transition: opacity 0.2s ease;
  }
`;

interface CheckboxProps {
  checked?: boolean | "indeterminate";
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
  "aria-label"?: string;
}

export const Checkbox: React.FC<CheckboxProps> = ({
  checked = false,
  onCheckedChange,
  disabled = false,
  "aria-label": ariaLabel,
}) => {
  const isChecked = checked === true || checked === "indeterminate";

  return (
    <CheckboxWrapper>
      <HiddenCheckbox
        checked={isChecked}
        onChange={e => onCheckedChange?.(e.target.checked)}
        disabled={disabled}
        aria-label={ariaLabel}
      />
      <StyledCheckbox $checked={isChecked} $disabled={disabled}>
        <Check />
      </StyledCheckbox>
    </CheckboxWrapper>
  );
};
