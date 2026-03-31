import styled, { css } from "styled-components";

interface ButtonProps {
  variant?: "default" | "outline" | "ghost" | "destructive";
  size?: "default" | "sm" | "lg" | "icon";
  disabled?: boolean;
}

const ButtonBase = styled.button<{
  $variant?: ButtonProps["variant"];
  $size?: ButtonProps["size"];
}>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  white-space: nowrap;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.2s ease;
  cursor: pointer;
  outline: none;
  border: none;
  font-family: inherit;

  &:disabled {
    pointer-events: none;
    opacity: 0.5;
  }

  &:focus-visible {
    outline: 2px solid var(--primaryColor);
    outline-offset: 2px;
  }

  /* Variant styles */
  ${props => {
    switch (props.$variant) {
      case "outline":
        return css`
          border: 1px solid var(--gray-300);
          background-color: var(--gray-0);
          color: var(--gray-900);

          &:hover:not(:disabled) {
            background-color: var(--gray-100);
          }
        `;
      case "ghost":
        return css`
          background-color: transparent;
          color: var(--gray-900);

          &:hover:not(:disabled) {
            background-color: var(--gray-100);
          }
        `;
      case "destructive":
        return css`
          background-color: var(--pointColor);
          color: var(--gray-0);

          &:hover:not(:disabled) {
            opacity: 0.9;
          }
        `;
      default: // "default"
        return css`
          background-color: var(--primaryColor);
          color: var(--gray-0);

          &:hover:not(:disabled) {
            opacity: 0.9;
          }
        `;
    }
  }}

  /* Size styles */
  ${props => {
    switch (props.$size) {
      case "sm":
        return css`
          height: 32px;
          padding: 0 12px;
          font-size: 13px;
        `;
      case "lg":
        return css`
          height: 44px;
          padding: 0 24px;
          font-size: 15px;
        `;
      case "icon":
        return css`
          height: 40px;
          width: 40px;
          padding: 0;
        `;
      default:
        return css`
          height: 40px;
          padding: 0 12px;
          margin-left: -12px;
        `;
    }
  }}

  svg {
    width: 16px;
    height: 16px;
    flex-shrink: 0;
  }
`;

interface ButtonComponentProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    ButtonProps {}

export const Button: React.FC<ButtonComponentProps> = ({
  variant = "default",
  size = "default",
  children,
  ...props
}) => {
  return (
    <ButtonBase $variant={variant} $size={size} {...props}>
      {children}
    </ButtonBase>
  );
};
