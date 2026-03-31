import { Button, ModalShell } from "@sellkit/shared_ui";
import toast from "react-hot-toast";
import styled from "styled-components";
import CopyIcon from "@/assets/icons/copyIcon.svg?react";

interface PaymentNoticeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const PaymentNoticeModal = ({
  open,
  onOpenChange,
}: PaymentNoticeModalProps) => {
  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      if (text.includes("@")) {
        toast("이메일이 복사되었어요!");
      } else {
        toast("전화번호가 복사되었어요!");
      }
    } catch {
      toast("지원하지 않는 기능이에요!");
    }
  };

  const handleConfirm = () => {
    onOpenChange(false);
  };

  return (
    <ModalShell
      open={open}
      onOpenChange={onOpenChange}
      title="결제 시스템 준비 중 안내"
      maxWidth="520px"
    >
      <ModalContent>
        <ContentText>
          {`현재 결제 시스템(PG) 심사가 진행 중입니다.\n결제 대신 상담을 통해 서비스 신청 및 이용이 가능합니다.\n상담결제 후 곧바로 서비스 이용 가능합니다. 감사합니다.`}
        </ContentText>

        <AdditionalInfo>
          남겨주신 문의는 순차적으로 확인하여 담당자가 직접 안내드릴 예정입니다.
        </AdditionalInfo>

        <ContactSection>
          <ContactItem>
            <ContactField>
              <ContactText>1666-7926</ContactText>
              <CopyButton onClick={() => handleCopy("1666-7926")}>
                <CopyIcon />
              </CopyButton>
            </ContactField>
          </ContactItem>

          <ContactItem>
            <ContactField>
              <ContactText>agency@entwiz.com</ContactText>
              <CopyButton onClick={() => handleCopy("agency@entwiz.com")}>
                <CopyIcon />
              </CopyButton>
            </ContactField>
          </ContactItem>
        </ContactSection>

        <ConfirmButton onClick={handleConfirm}>확인</ConfirmButton>
      </ModalContent>
    </ModalShell>
  );
};

export default PaymentNoticeModal;

const ModalContent = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`;

const ContentText = styled.div`
  font-weight: 400;
  font-size: 14px;
  line-height: 21px;
  text-align: center;
  white-space: pre-line;
  background-color: #f5f5f5;
  border-radius: 10px;
  padding: 30px 0;
  color: #222;
`;

const AdditionalInfo = styled.div`
  font-weight: 400;
  font-size: 14px;
  line-height: 21px;
  letter-spacing: 0;
  text-align: center;
  color: #666;
  text-align: center;
  padding: 5px 0;
`;

const ContactSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const ContactItem = styled.div`
  width: 100%;
`;

const ContactField = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: rgba(91, 147, 255, 0.07);
  border: 1px solid rgba(221, 221, 221, 1);
  border-radius: 0.6rem;
  padding: 8px 0;
  gap: 0.5rem;
`;

const ContactText = styled.span`
  font-size: 1.4rem;
  color: #222;
`;

const CopyButton = styled.button`
  background: none;
  border: none;
  cursor: pointer;
  padding: 0.5rem;
  border-radius: 0.4rem;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.2s;

  &:hover {
    background-color: #e5e7eb;
  }
`;

const ConfirmButton = styled(Button)`
  width: 100%;
  height: 36px;
  font-size: 1.4rem;
  font-weight: 600;
  background-color: var(--primaryColor);
  border: none;
  border-radius: 3px;
  color: white;
  margin-top: 1rem;

  &:hover {
    background-color: #7c3aed;
  }
`;
