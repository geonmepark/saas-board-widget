import * as Dialog from "@radix-ui/react-dialog";
import { Flex, ScrollArea, Text, Theme } from "@radix-ui/themes";
import styled, { keyframes } from "styled-components";

export interface ModalShellProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  width?: string;
  maxWidth?: string;
  position?: "center" | "right";
  zIndex?: number; // 중첩 모달을 위한 z-index 설정
}

const WidgetModalShell = ({
  open,
  onOpenChange,
  title,
  subtitle,
  children,
  footer,
  width = "90%",
  maxWidth = "40rem",
  position = "center",
  zIndex,
}: ModalShellProps) => {
  const overlayZIndex = zIndex ?? 1000;
  const contentZIndex = zIndex ? zIndex + 1 : 1001;

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Theme>
          <Overlay $zIndex={overlayZIndex} />
          <Content
            $width={width}
            $maxWidth={maxWidth}
            $position={position}
            $zIndex={contentZIndex}
          >
            {title && (
              <Header>
                <TitleBox align={"center"}>
                  <Title>{title}</Title>
                  {subtitle && (
                    <SubTitle size={"2"} weight={"medium"}>
                      {subtitle}
                    </SubTitle>
                  )}
                </TitleBox>
                <Dialog.Close asChild>
                  <CloseButton aria-label="Close">×</CloseButton>
                </Dialog.Close>
              </Header>
            )}
            <Body>{children}</Body>
            {footer && <Footer>{footer}</Footer>}
          </Content>
        </Theme>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

export default WidgetModalShell;

const overlayShow = keyframes`
  from { opacity: 0; }
  to   { opacity: 1; }
`;
const overlayHide = keyframes`
  from { opacity: 1; }
  to   { opacity: 0; }
`;

const contentShow = keyframes`
  from {
    opacity: 0;
    transform: translate(-50%, -48%) scale(0.96);
  }
  to {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1);
  }
`;
const contentHide = keyframes`
  from {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1);
  }
  to {
    opacity: 0;
    transform: translate(-50%, -48%) scale(0.96);
  }
`;

const Overlay = styled(Dialog.Overlay)<{ $zIndex?: number }>`
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: ${({ $zIndex }) => $zIndex ?? 1000};
  &[data-state="open"] {
    animation: ${overlayShow} 200ms ease-out;
  }
  &[data-state="closed"] {
    animation: ${overlayHide} 200ms ease-in;
  }
`;

const Content = styled(Dialog.Content)<{
  $width: string;
  $maxWidth: string;
  $position: string;
  $zIndex?: number;
}>`
  position: fixed;
  top: 50%;
  left: 50%;
  width: ${({ $width }) => $width};
  max-width: ${({ $maxWidth }) => $maxWidth};
  background: #fff;
  border-radius: 8px;
  padding: 2rem;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
  transform: translate(-50%, -50%);
  max-height: calc(100vh - 4rem); /* 뷰포트에서 상하 2rem씩 여유 */
  display: flex;
  flex-direction: column;
  z-index: ${({ $zIndex }) => $zIndex ?? 1001};

  &:focus-visible {
    outline: unset;
  }

  &[data-state="open"] {
    animation: ${contentShow} 200ms ease-out;
  }
  &[data-state="closed"] {
    animation: ${contentHide} 200ms ease-in;
  }

  ${({ $position }) => {
    if ($position === "right") {
      return `
        left: unset;
        transform: unset;
        max-height: unset;
        right: 10px;
        top: 10px;
        bottom: 10px;
          &[data-state="open"] {
            animation: unset;
          }
      `;
    }
    return ``;
  }}
`;

const Header = styled.header`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
`;

const TitleBox = styled(Flex)`
  gap: 1rem;
`;

const Title = styled(Dialog.DialogTitle)`
  margin: 0;
  font-size: 1.4rem;
  font-weight: bold;
`;

const SubTitle = styled(Text)`
  line-height: 1.8rem;
  color: #666;
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  font-size: 2rem;
  cursor: pointer;
`;

const Body = styled(ScrollArea)`
  flex: 1;
  box-sizing: content-box;
  padding-right: 15px;
`;

const Footer = styled.footer`
  padding-top: 2rem;
  text-align: right;
`;
