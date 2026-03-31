import { Button } from "@sellkit/shared_ui";
import ModalShell from "@/shared/components/modal/ModalShell";
import SubmitForm from "@/shared/components/form/SubmitForm";
import styled from "styled-components";

import { useFileUpload } from "@/shared/hooks/useFileUpload";
import { useWebPostUpdate } from "@/features/post";
import { Board } from "@/features/board";
import { useAuthStore } from "@/shared/stores/authStore";
import {
  getStatusFromPostStatusValues,
  normalizePostStatusValues,
} from "@/features/post/utils/postStatus.utils";
import { portalToast } from "@/shared/utils/portalToast";
import PostForm from "../form/PostForm";

interface WebPostUpdateModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  boardUID: string;
  postUID: string;
  postData: any; // 기존 게시글 데이터
  boardConfig?: Board;
}

/**
 * 웹용 게시글 수정 모달 (외부 임베드용)
 * - 뷰어 페이지에서 사용
 * - 웹용 API (publicClient) 사용
 * - 비회원 게시글의 경우 작성자/이메일 수정 불가
 */
const WebPostUpdateModal = ({
  open,
  onOpenChange,
  boardUID,
  postUID,
  postData,
  boardConfig,
}: WebPostUpdateModalProps) => {
  // authStore 초기화 상태 확인
  const isInitialized = useAuthStore(state => state.isInitialized);

  // 파일 업로드 훅 (shop 타입 사용)
  const { isUploading, uploadAttachments, sanitizeAttachments } =
    useFileUpload("shop");

  const { mutate: updatePost } = useWebPostUpdate(boardUID, {
    onSuccess: () => {
      // 부모 window에 표시 (iframe 하단에서도 보임)
      portalToast("게시글 수정이 완료되었습니다.");

      // 부모 창에 게시글 수정 완료 메시지 전송
      window.parent.postMessage(
        {
          type: "POST_UPDATED",
          boardUID,
          postUID,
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
      updatePost({
        postUID,
        postData: payload,
      });
    } catch {
      // 파일 업로드 에러는 부모 window에 표시
      portalToast("파일 업로드 중 오류가 발생했습니다.");
    }
  };

  // 기본값 설정 (PostDetailModal과 동일한 방식)
  // API 응답의 필드명을 폼 필드명으로 매핑
  const defaultValues = postData
    ? {
        ...postData,
        subTitle: postData.subTitle ?? "",
        content: postData.content ?? "",
        startDate: postData.startDate ?? undefined,
        endDate: postData.endDate ?? undefined,
        isSecret: postData.isSecret === "Y" ? "Y" : "N",
        pinned: postData.pinned === "Y" ? "Y" : "N",
        hashtags: postData.hashtags || [],

        // 비회원 게시글인 경우 작성자/이메일 정보 (읽기전용)
        writerName: postData.writerName || postData.user?.name || "",
        email: postData.email || postData.user?.email || "",
        // 비밀번호는 빈값으로 (사용자가 다시 입력해야 함)
        password: "",
        // postStatusValues의 isDefault를 문자열에서 boolean으로 변환
        postStatusValues: normalizePostStatusValues(
          postData.postStatusValues as Array<{
            value?: string | null;
            isDefault?: boolean | string | null;
          }>,
        ),
        // postStatusValues에서 status 추출 (post.status는 사용하지 않음)
        status:
          getStatusFromPostStatusValues(
            normalizePostStatusValues(
              postData.postStatusValues as Array<{
                value?: string | null;
                isDefault?: boolean | string | null;
              }>,
            ),
          ) || null,
      }
    : {};

  return (
    <ModalShell
      open={open}
      onOpenChange={onOpenChange}
      title="게시글 수정"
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
              form="webPostUpdateForm"
              disabled={isUploading}
              className="btn--primary"
            >
              {isUploading ? "업로드 중..." : "수정"}
            </Button>
          </SubmitBtnWrap>
        ) : null
      }
    >
      {!isInitialized ? (
        <LoadingContainer>
          <p>인증 정보를 확인하는 중...</p>
        </LoadingContainer>
      ) : !postData ? (
        <LoadingContainer>
          <p>게시글 정보를 불러오는 중...</p>
        </LoadingContainer>
      ) : (
        <SubmitForm
          submitEvent={formSubmit as any}
          defaultValues={defaultValues}
          formId="webPostUpdateForm"
        >
          <CustomContainer>
            <PostForm
              boardConfig={boardConfig}
              boardUID={boardUID}
              isEditMode
            />
          </CustomContainer>
        </SubmitForm>
      )}
    </ModalShell>
  );
};

export default WebPostUpdateModal;

const SubmitBtnWrap = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  justify-content: flex-end;
  button {
    min-width: 85px;
  }
`;

const LoadingContainer = styled.div`
  padding: 60px 20px;
  text-align: center;
  font-size: 1.4rem;
  color: var(--gray-500);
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
