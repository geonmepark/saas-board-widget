import { Button } from "@sellkit/shared_ui";
import ModalShell from "@/shared/components/modal/ModalShell";
import SubmitForm from "@/shared/components/form/SubmitForm";
import styled from "styled-components";

import { useFileUpload } from "@/shared/hooks/useFileUpload";
import { useWebPostCreate } from "@/features/post";
import { useAuthStore } from "@/shared/stores/authStore";
import { Board } from "@/features/board";
import { ModalLoadingSkeleton } from "@/shared/components/loading/PageLoadingSkeleton";
import { getStatusFromPostStatusValues } from "@/features/post/utils/postStatus.utils";
import { portalToast } from "@/shared/utils/portalToast";
import PostForm from "../form/PostForm";

interface WebPostCreateModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  boardUID: string;
  boardConfig?: Board;
}

/**
 * 웹용 게시글 생성 모달 (외부 임베드용)
 * - 뷰어 페이지에서 사용
 * - 웹용 API (publicClient) 사용
 */
const WebPostCreateModal = ({
  open,
  onOpenChange,
  boardUID,
  boardConfig,
}: WebPostCreateModalProps) => {
  // authStore 초기화 상태 확인
  const isInitialized = useAuthStore(state => state.isInitialized);

  // 파일 업로드 훅 (shop 타입 사용)
  const { isUploading, uploadAttachments, sanitizeAttachments } =
    useFileUpload("shop");

  const { mutate: createPost } = useWebPostCreate(boardUID, {
    onSuccess: () => {
      // 부모 window에 표시 (iframe 하단에서도 보임)
      portalToast("게시글 등록이 완료되었습니다.");

      // 부모 창(PostListViewer)에 게시글 생성 완료 메시지 전송
      window.parent.postMessage(
        {
          type: "POST_CREATED",
          boardUID,
        },
        "*",
      );

      onOpenChange(false); // 모달 닫기
    },
    onError: (err: any) => {
      // 에러도 부모 window에 표시
      if (err.status === 500) {
        portalToast("서버와의 에러가 발생하였습니다.");
      } else {
        portalToast(err.message || "오류가 발생했습니다.");
      }
    },
  });

  const formSubmit = async (formData: any) => {
    try {
      // 1. 파일 업로드 먼저 수행 (attachments, thumbnail, mobileThumbnail)
      const [uploadedAttachments, uploadedThumbnail, uploadedMobileThumbnail] =
        await Promise.all([
          uploadAttachments(formData.attachments),
          uploadAttachments(formData.thumbnail),
          uploadAttachments(formData.mobileThumbnail),
        ]);

      // 2. File 객체 제거 후 S3 URL만 포함
      const sanitizedAttachments = sanitizeAttachments(uploadedAttachments);
      const sanitizedThumbnail = sanitizeAttachments(uploadedThumbnail);
      const sanitizedMobileThumbnail = sanitizeAttachments(
        uploadedMobileThumbnail,
      );

      // 3. postStatusValues에서 status 추출
      const statusValue = getStatusFromPostStatusValues(
        formData.postStatusValues,
      );

      // 4. 최종 payload 생성
      const payload = {
        ...formData,
        attachments: sanitizedAttachments,
        thumbnail: sanitizedThumbnail,
        mobileThumbnail: sanitizedMobileThumbnail,
        hashtags: formData.hashtags || [],
        pinned: formData.pinned || "N",
        status: statusValue || null,
      };

      // 6. 서버에 submit
      createPost(payload);
    } catch {
      // 파일 업로드 에러는 부모 window에 표시
      portalToast("파일 업로드 중 오류가 발생했습니다.");
    }
  };

  return (
    <ModalShell
      open={open}
      onOpenChange={onOpenChange}
      title="게시글 작성"
      maxWidth="900px"
      footer={
        isInitialized ? (
          <SubmitBtnWrap>
            <Button
              className="btn--secondary"
              onClick={() => onOpenChange(false)}
              disabled={isUploading}
            >
              취소
            </Button>
            <Button
              type="submit"
              form="webPostForm"
              className="btn--primary"
              disabled={isUploading}
            >
              {isUploading ? "업로드 중..." : "등록"}
            </Button>
          </SubmitBtnWrap>
        ) : null
      }
    >
      {!isInitialized ? (
        <ModalLoadingSkeleton />
      ) : (
        <SubmitForm
          submitEvent={formSubmit as any}
          defaultValues={{}}
          formId="webPostForm"
        >
          <CustomContainer>
            <PostForm boardConfig={boardConfig} boardUID={boardUID} />
          </CustomContainer>
        </SubmitForm>
      )}
    </ModalShell>
  );
};

export default WebPostCreateModal;

const SubmitBtnWrap = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  justify-content: flex-end;
  button {
    min-width: 85px;
  }
`;

const CustomContainer = styled.div`
  section {
    > div:first-of-type {
      border-bottom: 1px solid #ddd;
      padding: 0 0 20px;
      margin: 0 20px;
      font-size: 1.7rem;
      @media (max-width: 768px) {
        /* font-size: 1.4rem; */
        padding: 0 0 10px;
        margin: 0 10px;
      }
    }
    > div:last-of-type {
      @media (max-width: 768px) {
        padding: 10px;
      }
    }
  }
`;
