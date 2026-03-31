import { ModalShell } from "@sellkit/shared_ui";
import { Button } from "@radix-ui/themes";
import styled from "styled-components";

interface DeleteConfirmModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (password?: string) => void;
  isDeleting?: boolean;
  requirePassword?: boolean; // 비밀번호 필요 여부 (비회원 컨텐츠)
  password?: string;
  onPasswordChange?: (password: string) => void;
  title?: string;
  message?: string;
}

/**
 * 삭제 확인 공통 모달
 * - 회원 컨텐츠: 단순 확인
 * - 비회원 컨텐츠: 비밀번호 입력 후 확인
 */
const DeleteConfirmModal = ({
  open,
  onOpenChange,
  onConfirm,
  isDeleting = false,
  requirePassword = false,
  password = "",
  onPasswordChange,
  title = "삭제 확인",
  message = "정말 삭제하시겠습니까?",
}: DeleteConfirmModalProps) => {
  const handleConfirm = () => {
    if (requirePassword && !password.trim()) {
      alert("비밀번호를 입력해주세요.");
      return;
    }
    onConfirm(requirePassword ? password : undefined);
  };

  const handleClose = () => {
    onOpenChange(false);
    if (onPasswordChange) {
      onPasswordChange("");
    }
  };

  return (
    <ModalShell
      open={open}
      onOpenChange={open => {
        onOpenChange(open);
        if (!open && onPasswordChange) {
          onPasswordChange("");
        }
      }}
      title={title}
      maxWidth="400px"
      footer={
        <ButtonsWrapper>
          <Button variant="outline" onClick={handleClose}>
            취소
          </Button>
          <Button color="red" onClick={handleConfirm} disabled={isDeleting}>
            {isDeleting ? "삭제 중..." : "삭제"}
          </Button>
        </ButtonsWrapper>
      }
    >
      <ContentWrapper>
        <Message>{message}</Message>
        {requirePassword && (
          <PasswordInput
            type="password"
            value={password}
            onChange={e => onPasswordChange?.(e.target.value)}
            placeholder="비밀번호를 입력하세요"
          />
        )}
      </ContentWrapper>
    </ModalShell>
  );
};

export default DeleteConfirmModal;

const ButtonsWrapper = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
`;

const ContentWrapper = styled.div`
  padding: 1rem 0;
`;

const Message = styled.p`
  font-size: 1.4rem;
  color: #666;
  margin-bottom: 1.2rem;
`;

const PasswordInput = styled.input`
  width: 100%;
  padding: 1rem;
  font-size: 1.4rem;
  color: #333;
  border: 1px solid #e0e0e0;
  border-radius: 6px;

  &:focus {
    outline: none;
    border-color: var(--primaryColor);
  }

  &::placeholder {
    color: #999;
  }
`;