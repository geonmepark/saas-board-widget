import { Button, SubmitForm } from "@sellkit/shared_ui";
import styled from "styled-components";
import { useRef, useState } from "react";

import { useFileUpload } from "@/shared/hooks/useFileUpload";
import { useWebPostCreate } from "@/features/post";
import { useAuthStore } from "@/shared/stores/authStore";
import { Board } from "@/features/board";
import { ModalLoadingSkeleton } from "@/shared/components/loading/PageLoadingSkeleton";
import { getStatusFromPostStatusValues } from "@/features/post/utils/postStatus.utils";
import PostForm from "@/features/post/components/form/PostForm";
import { useIframeHeight } from "@/features/widget/hooks/useIframeHeight";
import { portalToast } from "@/shared/utils/portalToast";

interface PostSubmissionFormViewerProps {
  boardUID: string;
  boardConfig?: Board;
}

/**
 * 제출폼 게시판 뷰어 (페이지 형식)
 * - useSubmissionForm이 "Y"일 때 표시
 * - 모달이 아닌 페이지로 PostForm 표시
 * - 제출 후 완료 메시지 및 폼 리셋
 */
const PostSubmissionFormViewer = ({
  boardUID,
  boardConfig,
}: PostSubmissionFormViewerProps) => {
  // authStore 초기화 상태 확인
  const isInitialized = useAuthStore(state => state.isInitialized);

  // 파일 업로드 훅 (shop 타입 사용)
  const { isUploading, uploadAttachments, sanitizeAttachments } =
    useFileUpload("shop");

  // 폼 리셋을 위한 key 상태 (key 변경 시 컴포넌트 리마운트)
  const [formKey, setFormKey] = useState(0);

  const { mutate: createPost } = useWebPostCreate(boardUID, {
    onSuccess: () => {
      // 부모 window에 표시 (iframe 하단에서도 보임)
      portalToast("제출이 완료되었습니다.");

      // 폼 리셋 (key 변경으로 컴포넌트 리마운트)
      setFormKey(prev => prev + 1);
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

      // 5. 서버에 submit
      createPost(payload);
    } catch (error) {
      console.error("파일 업로드 실패", error);
      // 파일 업로드 에러는 부모 window에 표시
      portalToast("파일 업로드 중 오류가 발생했습니다.");
    }
  };

  // Container 요소 참조 (높이 측정용)
  const containerRef = useRef<HTMLDivElement>(null);

  // iframe 높이 자동 조절
  useIframeHeight(containerRef);

  if (!isInitialized) {
    return <ModalLoadingSkeleton />;
  }

  return (
    <Container ref={containerRef}>
      <FormWrapper>
        <SubmitForm
          key={formKey}
          submitEvent={formSubmit as any}
          defaultValues={{}}
          formId="postSubmissionForm"
        >
          <CustomContainer>
            <PostForm boardConfig={boardConfig} boardUID={boardUID} />
          </CustomContainer>
          <SubmitButtonWrapper>
            <Button
              type="submit"
              form="postSubmissionForm"
              className="btn--primary"
              disabled={isUploading}
            >
              {isUploading ? "업로드 중..." : "제출"}
            </Button>
          </SubmitButtonWrapper>
        </SubmitForm>
      </FormWrapper>
    </Container>
  );
};

export default PostSubmissionFormViewer;

const Container = styled.div`
  width: 100%;
  min-height: 0;
  background-color: #fff;
  padding: 0;
  margin: 0;
`;

const FormWrapper = styled.div`
  width: 100%;
  max-width: 900px;
  margin: 0 auto;
  padding: 2rem;
`;

const CustomContainer = styled.div`
  section {
    > div:first-of-type {
      border-bottom: 1px solid #ddd;
      padding: 0 0 20px;
      margin: 0 20px;
      font-size: 1.7rem;
    }
  }
`;

const SubmitButtonWrapper = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 2rem;
  padding-top: 2rem;
  border-top: 1px solid #e0e0e0;

  button {
    min-width: 120px;
  }
`;
