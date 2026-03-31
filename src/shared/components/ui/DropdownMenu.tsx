import styled from "styled-components";
import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { Check } from "lucide-react";

const DropdownContainer = styled.div`
  position: relative;
  display: inline-block;
`;

const DropdownContent = styled.div<{
  $isOpen: boolean;
  $top: number;
  $left: number;
  $align: "start" | "end";
}>`
  position: fixed;
  top: ${props => props.$top}px;
  left: ${props => props.$left}px;
  min-width: 200px;
  background-color: var(--gray-0);
  border: 1px solid var(--gray-300);
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  padding: 4px;
  z-index: 9999;
  display: ${props => (props.$isOpen ? "block" : "none")};
  animation: fadeIn 0.15s ease-out;

  @keyframes fadeIn {
    from {
      opacity: 0;
      transform: translateY(-8px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
`;

const DropdownItem = styled.div<{ $checked?: boolean }>`
  display: flex;
  align-items: center;
  padding: 8px 32px 8px 8px;
  font-size: 14px;
  color: var(--gray-900);
  cursor: pointer;
  border-radius: 4px;
  position: relative;
  transition: background-color 0.15s ease;
  text-transform: capitalize;

  &:hover {
    background-color: var(--gray-100);
  }

  svg {
    position: absolute;
    left: 8px;
    width: 16px;
    height: 16px;
    opacity: ${props => (props.$checked ? 1 : 0)};
  }

  ${props =>
    props.$checked &&
    `
    padding-left: 32px;
  `}
`;

interface DropdownMenuProps {
  children: React.ReactNode;
}

interface DropdownMenuTriggerProps {
  asChild?: boolean;
  children: React.ReactNode;
}

interface DropdownMenuContentProps {
  align?: "start" | "end";
  children: React.ReactNode;
}

interface DropdownMenuCheckboxItemProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  children: React.ReactNode;
  className?: string;
}

export const DropdownMenu: React.FC<DropdownMenuProps> = ({ children }) => {
  return <>{children}</>;
};

export const DropdownMenuTrigger: React.FC<DropdownMenuTriggerProps> = ({
  children,
}) => {
  return <>{children}</>;
};

export const DropdownMenuContent: React.FC<DropdownMenuContentProps> = ({
  children,
}) => {
  return <>{children}</>;
};

export const DropdownMenuCheckboxItem: React.FC<
  DropdownMenuCheckboxItemProps
> = ({ checked, onCheckedChange, children, className }) => {
  return (
    <DropdownItem
      $checked={checked}
      onClick={() => onCheckedChange(!checked)}
      className={className}
    >
      <Check />
      {children}
    </DropdownItem>
  );
};

// Wrapper 컴포넌트 (실제 동작)
interface DropdownWrapperProps {
  trigger: React.ReactNode;
  children: React.ReactNode;
  align?: "start" | "end";
}

export const DropdownWrapper: React.FC<DropdownWrapperProps> = ({
  trigger,
  children,
  align = "end",
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  const updatePosition = () => {
    if (containerRef.current && isOpen) {
      const rect = containerRef.current.getBoundingClientRect();
      const contentWidth = contentRef.current?.offsetWidth || 200;

      let { left } = rect;
      if (align === "end") {
        left = rect.right - contentWidth;
      }

      // 화면 밖으로 나가는 것을 방지
      const rightEdge = left + contentWidth;
      if (rightEdge > window.innerWidth) {
        left = window.innerWidth - contentWidth - 8;
      }
      if (left < 8) {
        left = 8;
      }

      setPosition({
        top: rect.bottom + 4,
        left: Math.max(8, left),
      });
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node) &&
        contentRef.current &&
        !contentRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      updatePosition();
      document.addEventListener("mousedown", handleClickOutside);
      window.addEventListener("scroll", updatePosition, true);
      window.addEventListener("resize", updatePosition);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("scroll", updatePosition, true);
      window.removeEventListener("resize", updatePosition);
    };
  }, [isOpen, align]);

  const handleToggle = () => {
    setIsOpen(!isOpen);
  };

  return (
    <>
      <DropdownContainer ref={containerRef}>
        <div onClick={handleToggle}>{trigger}</div>
      </DropdownContainer>
      {createPortal(
        <DropdownContent
          ref={contentRef}
          $isOpen={isOpen}
          $top={position.top}
          $left={position.left}
          $align={align}
        >
          {children}
        </DropdownContent>,
        document.body,
      )}
    </>
  );
};
