import toast from "react-hot-toast";
import styled from "styled-components";
import { Button } from "@radix-ui/themes";
import ModalShell from "@/shared/components/modal/ModalShell";
import SubmitForm from "@/shared/components/form/SubmitForm";
import {
  useFileUpload,
  type AttachmentItem,
} from "@/shared/hooks/useFileUpload";
import { usePostDetail, usePostCreateOrUpdate } from "@/features/post";
import type { PostForm as PostFormType } from "@/features/post";
import { ModalLoadingSkeleton } from "@/shared/components/loading/PageLoadingSkeleton";
import {
  getStatusFromPostStatusValues,
  normalizePostStatusValues,
} from "@/features/post/utils/postStatus.utils";
import PostForm from "../form/PostForm";

interface PostDetailModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  boardUID: string;
  postUID?: string; // undefined면 생성 모드, 있으면 수정 모드
}

const PostDetailModal = ({
  open,
  onOpenChange,
  boardUID,
  postUID,
}: PostDetailModalProps) => {
  const { data, isLoading } = usePostDetail(boardUID, postUID);

  // postUID가 있으면 수정 모드, 없으면 생성 모드
  const isCreateMode = !postUID;

  // 파일 업로드 훅 (admin 타입 사용)
  const { isUploading, uploadAttachments, sanitizeAttachments } =
    useFileUpload("admin");

  const { mutate: save } = usePostCreateOrUpdate(boardUID, postUID, {
    onSuccess: () => {
      if (isCreateMode) {
        toast("게시글 등록이 완료되었습니다.");
      } else {
        toast("게시글 수정이 완료되었습니다.");
      }
      onOpenChange(false); // 모달 닫기
    },
    onError: (err: unknown) => {
      const status =
        typeof err === "object" && err !== null && "status" in err
          ? (err as { status?: number }).status
          : undefined;
      const message =
        typeof err === "object" && err !== null && "message" in err
          ? String((err as { message?: string }).message ?? "")
          : undefined;

      if (status === 500) {
        toast("서버와의 에러가 발생하였습니다.");
        return;
      }
      toast(message || "오류가 발생했습니다.");
    },
  });

  const formSubmit = async (formData: PostFormType) => {
    // 이벤트 리뷰 사용 시 최소 1개 필드 활성화 확인
    const erConfig = (formData as any).eventReviewConfig;
    if (erConfig?.useEventReview === "Y") {
      const enabledFields = erConfig.fields?.filter(
        (f: any) => f.enabled === "Y",
      );
      if (!enabledFields || enabledFields.length === 0) {
        toast("이벤트 리뷰 필드를 최소 1개 이상 선택해 주세요.");
        return;
      }
    }

    try {
      // 1. 파일 업로드 먼저 수행 (attachments, thumbnail, mobileThumbnail)
      const [uploadedAttachments, uploadedThumbnail, uploadedMobileThumbnail] =
        await Promise.all([
          uploadAttachments(formData.attachments as AttachmentItem[]),
          uploadAttachments(formData.thumbnail as AttachmentItem[]),
          uploadAttachments(formData.mobileThumbnail as AttachmentItem[]),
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
      const payload: PostFormType = {
        ...formData,
        attachments: sanitizedAttachments,
        thumbnail: sanitizedThumbnail,
        mobileThumbnail: sanitizedMobileThumbnail,
        hashtags: formData.hashtags || [],
        pinned: formData.pinned || "N",
        status: statusValue || "",
      };

      // 6. 서버에 submit
      save(payload);
    } catch {
      toast("파일 업로드 중 오류가 발생했습니다.");
    }
  };

  // 기본값 설정 (생성 모드일 때는 빈 객체, 수정 모드일 때는 기존 데이터)
  // API 응답의 필드명을 폼 필드명으로 매핑
  const defaultValues = isCreateMode
    ? {
        boardPostDisplay: "Y",
        eventReviewConfig: {
          useEventReview: "N",
          fields: [
            { key: "name", label: "이름", enabled: "N" },
            { key: "phoneNumber", label: "연락처", enabled: "N" },
            {
              key: "couponOrWarrantyCode",
              label: "쿠폰번호/보증번호",
              enabled: "N",
            },
            { key: "url", label: "리뷰 URL", enabled: "N" },
          ],
        },
      }
    : data?.data
      ? {
          ...data.data,
          eventReviewConfig: (data.data as any).eventReviewConfig ?? {
            useEventReview: "N",
            fields: [
              { key: "name", label: "이름", enabled: "N" },
              { key: "phoneNumber", label: "연락처", enabled: "N" },
              {
                key: "couponOrWarrantyCode",
                label: "쿠폰번호/보증번호",
                enabled: "N",
              },
              { key: "url", label: "리뷰 URL", enabled: "N" },
            ],
          },
          subTitle: data.data.subTitle ?? "",
          startDate: data.data.startDate ?? undefined,
          endDate: data.data.endDate ?? undefined,
          // pinned: data.data.pinned || "N",
          hashtags: data.data.hashtags || [],

          // postStatusValues의 isDefault를 문자열에서 boolean으로 변환
          postStatusValues: normalizePostStatusValues(
            data.data.postStatusValues as Array<{
              value?: string | null;
              isDefault?: boolean | string | null;
            }>,
          ),
          // postStatusValues에서 status 추출 (post.status는 사용하지 않음)
          status:
            getStatusFromPostStatusValues(
              normalizePostStatusValues(
                data.data.postStatusValues as Array<{
                  value?: string | null;
                  isDefault?: boolean | string | null;
                }>,
              ),
            ) || "",
        }
      : {};

  const isGuestPost =
    !isCreateMode &&
    !!(data?.data && data.data.memberId === null && data.data.writerName);
  const guestFieldOverride = isCreateMode ? false : isGuestPost;

  const submitLabel = isUploading
    ? "업로드 중..."
    : isCreateMode
      ? "등록"
      : "수정";

  return (
    <ModalShell
      open={open}
      onOpenChange={onOpenChange}
      title={isCreateMode ? "게시글 작성" : "게시글 수정"}
      maxWidth={"900px"}
      footer={
        <SubmitBtnWrap>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            취소
          </Button>
          <Button
            type="submit"
            form="postForm"
            style={{ backgroundColor: "var(--primaryColor)" }}
            disabled={isUploading}
          >
            {submitLabel}
          </Button>
        </SubmitBtnWrap>
      }
      width="100%"
    >
      {isLoading && !isCreateMode ? (
        <ModalLoadingSkeleton />
      ) : (
        <SubmitForm
          submitEvent={values => formSubmit(values as PostFormType)}
          defaultValues={defaultValues}
          formId="postForm"
        >
          <CustomContainer>
            <PostForm
              boardUID={boardUID}
              isAdminMode
              showGuestFieldsOverride={guestFieldOverride}
            />
          </CustomContainer>
        </SubmitForm>
      )}
    </ModalShell>
  );
};

export default PostDetailModal;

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
    }
  }
`;
