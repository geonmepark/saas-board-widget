import { SubmitForm, ModalShell } from "@sellkit/shared_ui";
import { useBoardDetail, useBoardCreateOrUpdate } from "@/features/board";
import toast from "react-hot-toast";
import styled from "styled-components";
import { Button } from "@radix-ui/themes";
import type { BoardForm } from "@/features/board";
import BoardManageForm from "../form/BoardManageForm";

interface BoardDetailModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  boardUID?: string; // undefined면 생성 모드, 있으면 수정 모드
}

const BoardDetailModal = ({
  open,
  onOpenChange,
  boardUID,
}: BoardDetailModalProps) => {
  const { data, isLoading } = useBoardDetail(boardUID);

  // boardUID가 있으면 수정 모드, 없으면 생성 모드
  const isCreateMode = !boardUID;

  const { mutate: save } = useBoardCreateOrUpdate(boardUID, {
    onSuccess: () => {
      if (isCreateMode) {
        toast("게시판 등록이 완료되었습니다.");
      } else {
        toast("게시판 수정이 완료되었습니다.");
      }
      onOpenChange(false); // 모달 닫기
    },
    onError: (err: any) => {
      if (err.status === 500) {
        toast("서버와의 에러가 발생하였습니다.");
      } else {
        toast(err.message || "오류가 발생했습니다.");
      }
    },
  });

  // Single checkbox 필드 목록 (배열 형식으로 저장되는 필드들)
  const singleCheckboxFields = ["useSecretPostTitleFormat"];

  // 데이터 정규화 함수: true/false를 Y/N 또는 배열로 변환
  const normalizeYNFlag = (value: unknown, fieldName?: string): unknown => {
    // Single checkbox 필드는 배열 형식으로 변환
    if (fieldName && singleCheckboxFields.includes(fieldName)) {
      if (value === true) return ["Y"];
      if (value === false) return [];
      return value;
    }

    // 일반 Y/N 필드는 문자열로 변환
    if (value === true) return "Y";
    if (value === false) return "N";
    return value;
  };

  // 재귀적으로 객체의 모든 boolean 값을 Y/N 또는 배열로 변환
  const normalizeData = (obj: unknown, parentKey?: string): unknown => {
    if (obj === null || obj === undefined) return obj;
    // isDefault 필드는 boolean으로 유지 (normalizeYNFlag로 변환하지 않음)
    if (typeof obj !== "object") {
      if (parentKey === "isDefault") {
        return obj;
      }
      return normalizeYNFlag(obj, parentKey);
    }

    if (Array.isArray(obj)) {
      // readOwnPostsOnly, useGroupBasedProductAssignment, useCommentFileAttachment, requireThumbnail, requireMobileThumbnail, requireHashtag, requirePostPeriod, requirePostProduct, requireRating 필드가 배열로 오는 경우 문자열로 변환 (하위 호환성)
      if (
        parentKey === "readOwnPostsOnly" ||
        parentKey === "useGroupBasedProductAssignment" ||
        parentKey === "useCommentFileAttachment" ||
        parentKey === "requireThumbnail" ||
        parentKey === "requireMobileThumbnail" ||
        parentKey === "requireHashtag" ||
        parentKey === "requirePostPeriod" ||
        parentKey === "requirePostProduct" ||
        parentKey === "requireRating"
      ) {
        if (obj.length > 0 && obj[0] === "Y") return "Y";
        return "N";
      }
      return obj.map(item => normalizeData(item, parentKey));
    }

    const normalized: Record<string, unknown> = {};
    Object.keys(obj).forEach(key => {
      const value = (obj as Record<string, unknown>)[key];

      // isDefault 필드가 "Y"/"N" 문자열이면 boolean으로 변환, 이미 boolean이면 그대로 유지
      if (key === "isDefault") {
        if (typeof value === "string") {
          // 서버에서 "Y"/"N" 문자열로 온 경우 boolean으로 변환
          normalized[key] = value === "Y";
        } else {
          // 이미 boolean이거나 다른 타입인 경우 그대로 유지
          normalized[key] = value;
        }
      } else {
        normalized[key] = normalizeData(value, key);
      }
    });
    return normalized;
  };

  // 폼 제출
  const formSubmit = async (formData: BoardForm) => {
    // 메타데이터 필드들을 제거 (타입 안정성을 위한 처리)
    const { mallId, boardUID, createdAt, updatedAt, ...boardForm } =
      formData as BoardForm & {
        mallId?: number;
        boardUID?: number;
        createdAt?: string;
        updatedAt?: string;
      };

    save(boardForm as BoardForm);
  };

  // 생성 모드 기본값 (수정 모드에서도 fallback으로 활용)
  const createDefaults = {
    // & 게시판 기본 설정
    boardName: "",
    boardAuthConfig: {
      readConfig: {
        postReadPermission: "ADMIN",
        readableScope: [],
        readOwnPostsOnly: "N",
        postReadMemberGroupNos: [],
      },
      writeConfig: {
        postWritePermission: "ADMIN",
        postWriteMemberGroupNos: [],
      },
      commentConfig: {
        useComment: "Y",
        commentWritePermission: "ADMIN",
        commentWriteMemberGroupNos: [],
        useCommentFileAttachment: "N",
      },
    },

    // & 게시물 기능 설정
    boardPostDisplayConfig: "N",
    useTitle: "Y",
    useSubtitle: "Y",
    boardThumbnailConfig: {
      useThumbnail: "Y",
      requireThumbnail: "N",
    },
    boardMobileThumbnailConfig: {
      useMobileThumbnail: "N",
      requireMobileThumbnail: "N",
    },
    boardHashtagConfig: {
      useHashtag: "N",
      requireHashtag: "N",
    },
    boardPostPinnedConfig: {
      usePinned: "N",
    },
    boardFileAttachmentConfig: {
      useFileAttachment: "Y",
      fileAttachmentMaxSizeMB: 10,
      fileAllowedExtensions: ["jpg", "png"],
      fileAttachmentMaxCount: 5,
    },
    boardPostTemplateConfig: {
      usePostTemplate: "N",
      postTitleFormat: "게시판 제목을 입력하세요",
      postBodyFormat: "게시판 본문을 입력하세요",
    },
    useViewCount: "Y",
    boardPostPeriodConfig: {
      usePostPeriod: "Y",
      requirePostPeriod: "N",
    },
    boardPostStatusConfig: {
      usePostStatus: "N",
    },

    // & 게시물 특수 설정
    boardRelationProductConfig: {
      usePostProduct: "N",
      requirePostProduct: "N",
      maxPostProductCount: 5,
      useGroupBasedProductAssignment: "N",
    },
    boardPostCategoryConfig: {
      usePostCategory: "N",
      postCategoryValues: [],
    },
    boardManageStatusConfig: {
      useManageStatus: "N",
      manageStatusValues: [],
    },
    boardNewPostConfig: {
      useNewPostFeature: "Y",
      newPostDisplayPeriodHours: 24,
    },
    boardRatingConfig: {
      useRatingFeature: "Y",
      requireRating: "N",
    },
    useLikeFeature: "N",
    boardEmojiConfig: {
      usePostEmojiFeature: "Y",
      postEmojiPermission: "ALL_MEMBER",
      postEmojiMemberGroupNos: [],
    },
    boardSecretPostConfig: {
      useSecretPostTitleFormat: "N",
      secretPostTitle: "공통 비밀글 제목입니다",
      useSecretPostCommentFormat: "N",
      secretPostComment: "공통 비밀글 댓글입니다",
    },
    boardHtmlTagConfig: {
      useHtmlTag: "N",
      htmlTagScope: [],
    },
    useSubmissionForm: "N",
    boardEventConfig: {
      useEventReview: "N",
    },
  };

  // 기본값 설정: 수정 모드에서는 서버 데이터에 없는 필드를 createDefaults로 채움
  const defaultValues = isCreateMode
    ? createDefaults
    : data?.data
      ? (() => {
          const merged = { ...createDefaults, ...(normalizeData(data.data) as Record<string, unknown>) };
          // boardEventConfig: 서버에서 useEventReview가 null로 오면 기본값 "N" 유지
          const eventConfig = merged.boardEventConfig as { useEventReview?: string | null } | null | undefined;
          if (!eventConfig || !eventConfig.useEventReview) {
            merged.boardEventConfig = { useEventReview: "N" };
          }
          return merged;
        })()
      : { boardName: "" };

  return (
    <ModalShell
      open={open}
      onOpenChange={onOpenChange}
      title={isCreateMode ? "게시판 등록" : "게시판 수정"}
      maxWidth={"1000px"}
      footer={
        <SubmitBtnWrap>
          <Button
            type="submit"
            form="boardForm"
            style={{ backgroundColor: "var(--primaryColor)" }}
          >
            {isCreateMode ? "등록" : "수정"}
          </Button>
        </SubmitBtnWrap>
      }
    >
      {isLoading && !isCreateMode ? (
        <LoadingContainer>로딩 중...</LoadingContainer>
      ) : (
        <SubmitForm
          submitEvent={formSubmit as any}
          defaultValues={defaultValues}
          formId="boardForm"
        >
          <CustomContainer>
            <BoardManageForm />
          </CustomContainer>
        </SubmitForm>
      )}
    </ModalShell>
  );
};

export default BoardDetailModal;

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
  padding: 40px;
  text-align: center;
  font-size: 1.6rem;
  color: var(--gray-500);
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
