import styled from "styled-components";
import { forwardRef } from "react";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: boolean;
}

const StyledInput = styled.input<{ $error?: boolean }>`
  width: 100%;
  padding: 12px 16px;
  font-size: 14px;
  line-height: 1.5;
  color: var(--gray-900);
  background-color: var(--gray-0);
  border: 1px solid
    ${props => (props.$error ? "var(--red-500)" : "var(--gray-300)")};
  border-radius: 8px;
  outline: none;
  transition: all 0.2s ease;

  &::placeholder {
    color: var(--gray-400);
  }

  &:hover:not(:disabled) {
    border-color: ${props =>
      props.$error ? "var(--red-600)" : "var(--gray-400)"};
  }

  &:focus {
    border-color: ${props =>
      props.$error ? "var(--red-600)" : "var(--blue-500)"};
    box-shadow: 0 0 0 3px
      ${props =>
        props.$error ? "rgba(239, 68, 68, 0.1)" : "rgba(59, 130, 246, 0.1)"};
  }

  &:disabled {
    background-color: var(--gray-100);
    cursor: not-allowed;
    opacity: 0.6;
  }
`;

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ error, ...props }, ref) => {
    return <StyledInput ref={ref} $error={error} {...props} />;
  },
);

Input.displayName = "Input";
