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
}

const ModalShell = ({
  open,
  onOpenChange,
  title,
  subtitle,
  children,
  footer,
  width = "90%",
  maxWidth = "40rem",
  position = "center",
}: ModalShellProps) => {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Theme>
          <Overlay />
          <Content $width={width} $maxWidth={maxWidth} $position={position}>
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

export default ModalShell;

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

const Overlay = styled(Dialog.Overlay)`
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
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
  }};
  @media (max-width: 768px) {
    width: 100%;
    height: 100dvh;
    max-height: unset;
    padding: 1rem;
    padding-bottom: calc(1rem + env(safe-area-inset-bottom, 0px));
    inset: 0;
    transform: unset;
    border-radius: 0;
  }
`;

const Header = styled.header`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  flex-shrink: 0;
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
  min-height: 0;
  box-sizing: border-box;
  padding-right: 15px;
`;

const Footer = styled.footer`
  padding-top: 2rem;
  text-align: right;
  flex-shrink: 0;
`;
