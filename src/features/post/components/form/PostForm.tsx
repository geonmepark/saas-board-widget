import { useMemo } from "react";
import {
  DynamicForm,
  emailPattern,
  FormFieldConfig,
  FormSelect,
} from "@sellkit/shared_ui";
import FormDatepicker from "@/shared/components/form/FormDatepicker";
import FormTags from "@/shared/components/form/FormTags";
import { useBoardDetail, Board } from "@/features/board";
import { useAuthStore } from "@/shared/stores/authStore";
import styled from "styled-components";
import { Controller } from "react-hook-form";
import Editor from "@/shared/components/form/editor/Editor";
import FormFileUpload from "@/shared/components/form/fileUpload/FormFileUpload";
import StarRatingInput from "@/features/widget/components/presets/inputs/StarRatingInput";
import { convertExtensionsToAccept } from "@/shared/constants/fileExtensions";
import FormCheckBox from "@/shared/components/form/FormCheckbox";
import {
  ProductMiniForm,
  PostStatusMiniForm,
} from "@/features/board/components/form/miniForm";
import EventReviewFieldSelector from "./EventReviewFieldSelector";

interface PostFormProps {
  boardConfig?: Board; // Board Config 직접 전달 (우선순위 1)
  boardUID?: string; // 레거시 지원 (우선순위 2)
  isEditMode?: boolean; // 수정 모드 여부 (비회원 게시글 수정 시 작성자/이메일 읽기전용)
  showGuestFieldsOverride?: boolean; // CMS 등에서 강제 제어용
  isAdminMode?: boolean; // 관리자 모드(CMS) 여부
}

const PostForm = ({
  boardConfig,
  boardUID,
  isEditMode = false,
  showGuestFieldsOverride,
  isAdminMode = false,
}: PostFormProps) => {
  // 게시판 설정 조회 (boardConfig가 없을 때만)
  const { data: boardData, isLoading } = useBoardDetail(boardUID, {
    enabled: !!boardUID && !boardConfig,
  });

  const board = boardConfig || boardData?.data;

  // 회원 정보 조회
  const memberID = useAuthStore(state => state.memberID);
  const isGuest = memberID === null;
  const shouldRenderGuestFields =
    typeof showGuestFieldsOverride === "boolean"
      ? showGuestFieldsOverride
      : isGuest;

  const formFields = useMemo((): FormFieldConfig[] => {
    if (!board) return [];

    const fields: FormFieldConfig[] = [];

    // 게시판 이름을 타이틀로 표시 (섹션 헤더 역할)
    // DynamicForm은 자동으로 section을 그룹화하므로,
    // 게시판 이름을 section으로 사용

    // Pinned 필드 (관리자 모드 또는 관리자 전용, 최상단 배치)
    const pinnedConfig = board.boardPostPinnedConfig;
    const { isAdmin } = useAuthStore.getState();
    const canUsePinned = isAdminMode || isAdmin;

    if (pinnedConfig?.usePinned === "Y" && canUsePinned) {
      fields.push({
        formType: "custom",
        label: "게시글 상단 고정 여부",
        section: board.boardName,
        required: false,
        customComponent: (
          <FormCheckBox
            field="pinned"
            type="single"
            listdata={[{ label: "상단에 고정", value: "Y" }]}
          />
        ),
      });
    }

    // 비회원 정보 필드 (최상단 배치)
    if (shouldRenderGuestFields) {
      fields.push({
        formType: "input",
        label: "작성자",
        section: "비회원 정보",
        required: !isEditMode, // 수정 모드에서는 필수 아님 (읽기전용)
        inputOptions: {
          field: "writerName",
          rules: isEditMode
            ? undefined
            : {
                required: "작성자를 입력해 주세요",
              },
          placeholder: "작성자를 입력해 주세요",
          maxLength: 50,
          disabled: isEditMode, // 수정 모드에서는 비활성화
        },
      });

      fields.push({
        formType: "input",
        label: "이메일",
        section: "비회원 정보",
        required: !isEditMode, // 수정 모드에서는 필수 아님 (읽기전용)
        inputOptions: {
          field: "email",
          type: "email",
          rules: isEditMode
            ? undefined
            : {
                required: "이메일을 입력해 주세요",
                pattern: {
                  value: emailPattern,
                  message: "올바른 이메일 형식이 아닙니다",
                },
              },
          placeholder: "example@email.com",
          maxLength: 100,
          disabled: isEditMode, // 수정 모드에서는 비활성화
        },
      });

      fields.push({
        formType: "input",
        label: "비밀번호",
        section: "비회원 정보",
        required: true,
        inputOptions: {
          field: "password",
          type: "password",
          rules: {
            required: "비밀번호를 입력해 주세요",
          },
          placeholder: isEditMode
            ? "게시글 수정을 위해 비밀번호를 입력해 주세요"
            : "게시글 수정/삭제 시 사용됩니다",
          maxLength: 20,
        },
      });
    }

    // 게시물 노출 제어 사용 여부
    if (board.boardPostDisplayConfig === "Y") {
      fields.push({
        formType: "custom",
        label: "게시물 노출 여부",
        section: board.boardName,
        required: false,
        customComponent: (
          <FormCheckBox
            field={"boardPostDisplay"}
            type="single"
            listdata={[{ label: "노출", value: "Y" }]}
          />
        ),
      });
    }

    // 비밀글 체크박스 (회원만 사용 가능)
    const secretConfig = board.boardSecretPostConfig;
    if (secretConfig?.useSecretPostFeature === "Y" && !isGuest) {
      fields.push({
        formType: "custom",
        label: "비밀글",
        section: board.boardName,
        required: false,
        customComponent: (
          <FormCheckBox
            field="isSecret"
            type="group"
            listdata={[{ label: "비밀글로 설정", value: "Y" }]}
          />
        ),
      });
    }

    // 카테고리 필드
    const categoryConfig = board.boardPostCategoryConfig;
    if (
      categoryConfig?.usePostCategory === "Y" &&
      Array.isArray(categoryConfig?.postCategoryValues) &&
      categoryConfig.postCategoryValues.length > 0
    ) {
      // 안전하게 배열 변환
      const categoryOptions =
        categoryConfig.postCategoryValues
          ?.filter((cat: any) => cat && cat.value)
          .map((cat: any) => ({
            label: cat.value,
            value: cat.value,
          })) || [];

      if (categoryOptions.length > 0) {
        fields.push({
          formType: "custom",
          label: "유형",
          section: board.boardName,
          required: false,
          customComponent: (
            <FormSelect
              field="category"
              listData={categoryOptions}
              labelKey="label"
              valueKey="value"
              usePortal
              placeholder="유형을 선택해 주세요"
            />
          ),
        });
      }
    }

    // 관리 상태 필드
    const manageStatusConfig = board.boardManageStatusConfig;
    if (
      manageStatusConfig?.useManageStatus === "Y" &&
      canUsePinned &&
      Array.isArray(manageStatusConfig?.manageStatusValues) &&
      manageStatusConfig.manageStatusValues.length > 0
    ) {
      const manageStatusOptions =
        manageStatusConfig.manageStatusValues
          ?.filter((status: any) => status && status.value)
          .map((status: any) => ({
            label: status.value,
            value: status.value,
          })) || [];

      if (manageStatusOptions.length > 0) {
        fields.push({
          formType: "custom",
          label: "관리 상태",
          section: board.boardName,
          required: false,
          customComponent: (
            <FormSelect
              field="manageStatus"
              listData={manageStatusOptions}
              labelKey="label"
              valueKey="value"
              usePortal
              placeholder="관리 상태를 선택해 주세요"
            />
          ),
        });
      }
    }

    // 게시 기간 필드
    const periodConfig = board.boardPostPeriodConfig;
    if (periodConfig?.usePostPeriod === "Y") {
      fields.push({
        formType: "custom",
        label: "게시 기간",
        section: board.boardName,
        required: periodConfig?.requirePostPeriod === "Y",
        customComponent: (
          <FormDatepicker
            field="startDate"
            field2="endDate"
            isSingle={false}
            useTimeOption
            placeholder="게시 시작일"
            placeholder2="게시 종료일"
            rules={
              periodConfig?.requirePostPeriod === "Y"
                ? {
                    required: "게시 시작일을 입력해 주세요",
                  }
                : undefined
            }
          />
        ),
      });
    }

    // 상품 연결 (boardRelationProductConfig.usePostProduct === "Y")
    if (board.boardRelationProductConfig?.usePostProduct === "Y") {
      fields.push({
        formType: "custom",
        label: "상품 연결",
        section: board.boardName,
        required: board.boardRelationProductConfig.requirePostProduct === "Y",
        customComponent: <ProductMiniForm boardConfig={board} />,
      });
    }

    // 상태 필드 - 미니폼으로 직접 입력
    const statusConfig = board.boardPostStatusConfig;
    if (statusConfig?.usePostStatus === "Y") {
      fields.push({
        formType: "custom",
        label: "상태",
        section: board.boardName,
        required: false,
        customComponent: <PostStatusMiniForm fieldName="postStatusValues" />,
      });
    }
    // 별점 필드
    const ratingConfig = board.boardRatingConfig;
    if (ratingConfig?.useRatingFeature === "Y") {
      const ratingRules =
        ratingConfig?.requireRating === "Y"
          ? {
              required: "별점을 선택해 주세요",
            }
          : undefined;

      fields.push({
        formType: "custom",
        label: "별점",
        section: board.boardName,
        required: ratingConfig?.requireRating === "Y",
        customComponent: (
          <Controller
            name="rating"
            rules={ratingRules}
            render={({ field }) => (
              <StarRatingInput
                value={Number(field.value) || 0}
                maxStars={5}
                onChange={ratingValue =>
                  field.onChange(ratingValue || undefined)
                }
              />
            )}
          />
        ),
      });
    }

    // 제목 필드 (useTitle이 "Y"인 경우에만 표시)
    if (board.useTitle === "Y") {
      fields.push({
        formType: "input",
        label: "제목",
        section: board.boardName,
        required: true,
        inputOptions: {
          field: "title",
          rules: {
            required: "제목을 입력해 주세요",
          },
          placeholder: "제목을 입력해 주세요",
          maxLength: 200,
        },
      });
    }

    // 부제목 필드 (useSubtitle이 "Y"인 경우에만 표시)
    if (board.useSubtitle === "Y") {
      fields.push({
        formType: "input",
        label: "부제목",
        section: board.boardName,
        required: false,
        inputOptions: {
          field: "subTitle",
          placeholder: "부제목을 입력해 주세요",
          maxLength: 200,
        },
      });
    }
    // 해시태그 필드
    const hashtagConfig = board.boardHashtagConfig;
    if (hashtagConfig?.useHashtag === "Y") {
      fields.push({
        formType: "custom",
        label: "해시태그",
        section: board.boardName,
        required: hashtagConfig?.requireHashtag === "Y",
        customComponent: (
          <FormTags
            field="hashtags"
            placeholder="해시태그를 입력 후 Enter를 눌러주세요"
            rules={
              hashtagConfig?.requireHashtag === "Y"
                ? {
                    required: "해시태그를 1개 이상 입력해 주세요",
                    validate: (value: any) =>
                      !value || value.length === 0
                        ? "해시태그를 1개 이상 입력해 주세요"
                        : true,
                  }
                : undefined
            }
          />
        ),
      });
    }

    // 썸네일 필드 (boardThumbnailConfig.useThumbnail === "Y"일 때만 표시)
    const thumbnailConfig = board.boardThumbnailConfig;
    if (thumbnailConfig?.useThumbnail === "Y") {
      fields.push({
        formType: "custom",
        label: "썸네일 등록",
        section: board.boardName,
        required: thumbnailConfig?.requireThumbnail === "Y",
        customComponent: (
          <FormFileUpload
            field="thumbnail"
            useMultiple={false}
            maxFiles={1}
            accept={{
              "image/jpeg": [".jpg", ".jpeg"],
              "image/png": [".png"],
              "image/gif": [".gif"],
              "image/webp": [".webp"],
            }}
            helperText="썸네일 이미지를 1장 업로드해 주세요"
            rules={
              thumbnailConfig?.requireThumbnail === "Y"
                ? {
                    required: "썸네일 이미지를 업로드해 주세요",
                  }
                : undefined
            }
          />
        ),
      });
    }

    // 모바일 썸네일 필드
    const mobileThumbnailConfig = board.boardMobileThumbnailConfig;
    if (mobileThumbnailConfig?.useMobileThumbnail === "Y") {
      fields.push({
        formType: "custom",
        label: "모바일 썸네일 등록",
        section: board.boardName,
        required: mobileThumbnailConfig?.requireMobileThumbnail === "Y",
        customComponent: (
          <FormFileUpload
            field="mobileThumbnail"
            useMultiple={false}
            maxFiles={1}
            accept={{
              "image/jpeg": [".jpg", ".jpeg"],
              "image/png": [".png"],
              "image/gif": [".gif"],
              "image/webp": [".webp"],
            }}
            helperText="모바일용 썸네일 이미지를 1장 업로드해 주세요"
            rules={
              mobileThumbnailConfig?.requireMobileThumbnail === "Y"
                ? {
                    required: "모바일 썸네일 이미지를 업로드해 주세요",
                  }
                : undefined
            }
          />
        ),
      });
    }

    // 내용 필드 (항상 표시)
    // HTML 태그 사용 여부에 따라 textarea 또는 editor 표시
    const htmlTagConfig = board.boardHtmlTagConfig;
    const useHtmlTag = htmlTagConfig?.useHtmlTag === "Y";

    if (useHtmlTag) {
      // HTML 에디터 사용
      fields.push({
        formType: "custom",
        label: "내용",
        section: board.boardName,
        required: true,
        customComponent: (
          <Controller
            name="content"
            rules={{
              required: "내용을 입력해 주세요",
            }}
            render={({ field }) => (
              <Editor content={field.value || ""} onChange={field.onChange} />
            )}
          />
        ),
      });
    } else {
      // 일반 textarea 사용
      fields.push({
        formType: "textarea",
        label: "내용",
        section: board.boardName,
        required: true,
        textAreaOptions: {
          field: "content",
          rules: {
            required: "내용을 입력해 주세요",
          },
          placeholder: "내용을 입력해 주세요",
          rows: 10,
        },
      });
    }

    // 이벤트 리뷰 설정 (게시판에서 이벤트 리뷰 활성화 시)
    if (board.boardEventConfig?.useEventReview === "Y") {
      fields.push({
        formType: "custom",
        label: "이벤트 리뷰 사용 여부",
        section: board.boardName,
        required: false,
        customComponent: (
          <EventReviewFieldSelector configPrefix="eventReviewConfig" />
        ),
      });
    }

    // 파일 첨부 필드 (내용 필드 이후)
    const fileAttachmentConfig = board.boardFileAttachmentConfig;
    if (fileAttachmentConfig?.useFileAttachment === "Y") {
      const maxFileCount =
        typeof fileAttachmentConfig?.fileAttachmentMaxCount === "number"
          ? fileAttachmentConfig.fileAttachmentMaxCount
          : 1;
      const useMultiple = maxFileCount > 1;

      // 확장자 설정을 Accept 형식으로 변환
      const acceptExtensions = convertExtensionsToAccept(
        fileAttachmentConfig?.fileAllowedExtensions || undefined,
      );

      // 파일 크기 제한 (MB -> 바이트 변환)
      const maxSizeInBytes =
        typeof fileAttachmentConfig?.fileAttachmentMaxSizeMB === "number"
          ? fileAttachmentConfig.fileAttachmentMaxSizeMB * 1024 * 1024
          : undefined;

      const helperMessage = `파일은 최대 ${maxFileCount}개까지 첨부할 수 있습니다.${
        fileAttachmentConfig?.fileAttachmentMaxSizeMB
          ? ` (최대: ${fileAttachmentConfig.fileAttachmentMaxSizeMB}MB)`
          : ""
      }`;

      fields.push({
        formType: "custom",
        label: "파일 첨부",
        section: board.boardName,
        required: false,
        customComponent: (
          <FormFileUpload
            field="attachments"
            useMultiple={useMultiple}
            maxFiles={maxFileCount}
            maxSize={maxSizeInBytes}
            accept={acceptExtensions}
            helperText={helperMessage}
          />
        ),
      });
    }

    return fields;
  }, [board, isGuest, isEditMode, shouldRenderGuestFields, isAdminMode]);

  if (isLoading) {
    return (
      <LoadingContainer>
        <p>게시판 설정을 불러오는 중...</p>
      </LoadingContainer>
    );
  }

  // if (!board) {
  //   return (
  //     <ErrorContainer>
  //       <p>게시판 정보를 불러올 수 없습니다.</p>
  //     </ErrorContainer>
  //   );
  // }

  return (
    <FormContainer>
      <DynamicForm fields={formFields} useSectionLabel />
    </FormContainer>
  );
};

export default PostForm;

const FormContainer = styled.div`
  width: 100%;
`;

const LoadingContainer = styled.div`
  padding: 40px;
  text-align: center;
  font-size: 1.4rem;
  color: var(--gray-500);
`;
