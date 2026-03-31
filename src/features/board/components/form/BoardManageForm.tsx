import { useMemo, useState } from "react";
import {
  DynamicForm,
  FormFieldConfig,
  FormRadio,
  FormInput,
  FormTextArea,
} from "@sellkit/shared_ui";
// import type { Board } from "@/features/board/queries/board.model";
import styled from "styled-components";
import { Flex, Tooltip, Text } from "@radix-ui/themes";
import { InfoCircledIcon } from "@radix-ui/react-icons";
import {
  PostStatusMiniFormWrapper,
  MemberGroupTransferMiniFormWrapper,
  ConditionalSelectMiniForm,
  // PeriodStatusMiniFormWrapper, // todo 게시물 기간 미니폼 임시 미노출 추 후 추가
} from "@/features/board/components/form/miniForm";
import { ConditionalRender } from "@/shared/components/form/ConditionalRender";
import FormCheckBox from "@/shared/components/form/FormCheckbox";
import { FILE_EXTENSION_OPTIONS } from "@/shared/constants/fileExtensions";

const TABS = [
  { value: "게시판 기본 설정", label: "게시판 기본 설정" },
  { value: "게시물 기능 설정", label: "게시물 기능 설정" },
  { value: "게시물 특수 설정", label: "게시물 특수 설정" },
] as const;

const BoardManageForm = () => {
  const [activeTab, setActiveTab] = useState<string>("게시판 기본 설정");

  const formFields = useMemo((): FormFieldConfig[] => {
    return [
      // 게시판 기본 설정
      {
        formType: "input",
        label: "게시판 이름",
        section: "게시판 기본 설정",
        required: true,
        inputOptions: {
          field: "boardName",
          rules: {
            required: "게시판 이름을 입력해 주세요",
          },
          placeholder: "게시판 이름을 입력해 주세요",
          maxLength: 100,
        },
      },
      {
        formType: "custom",
        label: "게시판 권한 설정",
        section: "게시판 기본 설정",
        required: true,
        customComponent: (
          <Flex direction="column" gap="3">
            {/* 읽기 권한 */}
            <BorderBox>
              <div>읽기 권한</div>
              <Flex direction="column" gap="2">
                <FormRadio
                  style={{
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                    flexDirection: "row",
                    gap: "2rem",
                  }}
                  field="boardAuthConfig.readConfig.postReadPermission"
                  listdata={[
                    { label: "관리자", value: "ADMIN" },
                    { label: "특정 등급 회원", value: "GROUP_MEMBER" },
                    { label: "회원", value: "MEMBER" },
                    { label: "전체", value: "ALL_MEMBER" },
                  ]}
                />
                <div>
                  <Flex align="center" gap="2">
                    <span>적용범위</span>
                    <Tooltip
                      content="체크된 범위에만 위의 읽기 권한이 적용됩니다.&#10;체크하지 않은 범위는 전체 허용으로 적용됩니다."
                    >
                      <StyledInfoIcon />
                    </Tooltip>
                  </Flex>
                  <FormCheckBox
                    field="boardAuthConfig.readConfig.readableScope"
                    type="group"
                    listdata={[
                      { label: "리스트", value: "LIST" },
                      { label: "상세", value: "DETAIL" },
                    ]}
                  />
                </div>
                <div>
                  <Flex align="center" gap="2">
                    <span>추가설정</span>
                    <Tooltip
                      content="설정 적용 시 타인의 게시글은 노출되지 않으며,&#10;본인이 작성한 게시글만 볼 수 있습니다."
                    >
                      <StyledInfoIcon />
                    </Tooltip>
                  </Flex>
                  <FormCheckBox
                    field="boardAuthConfig.readConfig.readOwnPostsOnly"
                    type="single"
                    listdata={[{ label: "내 글만 보기", value: "Y" }]}
                  />
                </div>
                <MemberGroupTransferMiniFormWrapper
                  fieldName="boardAuthConfig.readConfig.postReadMemberGroupNos"
                  watchField="boardAuthConfig.readConfig.postReadPermission"
                  watchValue="GROUP_MEMBER"
                />
              </Flex>
            </BorderBox>

            {/* 쓰기 권한 */}
            <BorderBox>
              <div>쓰기 권한</div>
              <Flex direction="column" gap="2">
                <FormRadio
                  style={{
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                    flexDirection: "row",
                    gap: "2rem",
                  }}
                  field="boardAuthConfig.writeConfig.postWritePermission"
                  listdata={[
                    { label: "관리자", value: "ADMIN" },
                    { label: "특정 등급 회원", value: "GROUP_MEMBER" },
                    { label: "회원", value: "MEMBER" },
                    { label: "전체", value: "ALL_MEMBER" },
                  ]}
                />
                <MemberGroupTransferMiniFormWrapper
                  fieldName="boardAuthConfig.writeConfig.postWriteMemberGroupNos"
                  watchField="boardAuthConfig.writeConfig.postWritePermission"
                  watchValue="GROUP_MEMBER"
                />
              </Flex>
            </BorderBox>

            {/* 댓글 권한 */}
            <BorderBox>
              <div>댓글 권한</div>
              <Flex direction="column" gap="2">
                {/* 1. 댓글 사용 여부 */}
                <FormRadio
                  style={{
                    display: "flex",
                    alignItems: "center",
                    flexDirection: "row",
                    gap: "2rem",
                  }}
                  field="boardAuthConfig.commentConfig.useComment"
                  listdata={[
                    { label: "사용", value: "Y" },
                    { label: "미사용", value: "N" },
                  ]}
                />

                {/* 2. "사용" 선택 시에만 권한 설정 노출 */}
                <ConditionalRender
                  watchField="boardAuthConfig.commentConfig.useComment"
                  watchValue="Y"
                >
                  <div>권한 범위</div>
                  <FormRadio
                    style={{
                      width: "100%",
                      display: "flex",
                      alignItems: "center",
                      flexDirection: "row",
                      gap: "2rem",
                    }}
                    field="boardAuthConfig.commentConfig.commentWritePermission"
                    listdata={[
                      { label: "관리자", value: "ADMIN" },
                      { label: "특정 등급 회원", value: "GROUP_MEMBER" },
                      { label: "회원", value: "MEMBER" },
                      { label: "전체", value: "ALL_MEMBER" },
                    ]}
                  />

                  {/* 3. "특정 등급 회원" 선택 시 회원그룹 Transfer 노출 */}
                  <MemberGroupTransferMiniFormWrapper
                    fieldName="boardAuthConfig.commentConfig.commentWriteMemberGroupNos"
                    watchField="boardAuthConfig.commentConfig.commentWritePermission"
                    watchValue="GROUP_MEMBER"
                  />
                  {/* 4. 파일첨부 사용 체크박스 // todo 추 후 추가 */}
                  {/* <FormCheckBox
                    field="boardAuthConfig.commentConfig.useCommentFileAttachment"
                    type="single"
                    listdata={[{ label: "댓글 파일 첨부 사용", value: "Y" }]}
                  /> */}
                </ConditionalRender>
              </Flex>
            </BorderBox>
          </Flex>
        ),
      },

      // 게시물 기능 설정
      {
        formType: "custom",
        label: "게시물 노출 제어 사용 여부",
        section: "게시물 기능 설정",
        required: true,
        customComponent: (
          <Flex direction="column" gap="3">
            <FormRadio
              style={{
                display: "flex",
                alignItems: "center",
                flexDirection: "row",
                gap: "2rem",
              }}
              field="boardPostDisplayConfig"
              listdata={[
                { label: "사용", value: "Y" },
                { label: "미사용", value: "N" },
              ]}
            />
          </Flex>
        ),
      },
      {
        formType: "custom",
        label: "게시물 제목 사용 여부",
        section: "게시물 기능 설정",
        required: true,
        customComponent: (
          <Flex direction="column" gap="3">
            <FormRadio
              style={{
                display: "flex",
                alignItems: "center",
                flexDirection: "row",
                gap: "2rem",
              }}
              field="useTitle"
              listdata={[
                { label: "사용", value: "Y" },
                { label: "미사용", value: "N" },
              ]}
            />
            <Flex direction="column" gap="2">
              <span
                style={{
                  fontSize: "1.4rem",
                  color: "#222",
                  fontWeight: 600,
                }}
              >
                게시물 부제목 사용 여부
              </span>
              <FormRadio
                style={{
                  display: "flex",
                  alignItems: "center",
                  flexDirection: "row",
                  gap: "2rem",
                }}
                field="useSubtitle"
                listdata={[
                  { label: "사용", value: "Y" },
                  { label: "미사용", value: "N" },
                ]}
              />
            </Flex>
          </Flex>
        ),
      },
      {
        formType: "custom",
        label: "게시물 썸네일 사용 여부",
        section: "게시물 기능 설정",
        required: true,
        customComponent: (
          <Flex gap="3" align="center">
            <FormRadio
              style={{
                display: "flex",
                alignItems: "center",
                flexDirection: "row",
                gap: "2rem",
              }}
              field="boardThumbnailConfig.useThumbnail"
              listdata={[
                { label: "사용", value: "Y" },
                { label: "미사용", value: "N" },
              ]}
            />
            <ConditionalSelectMiniForm
              fieldName="boardThumbnailConfig.requireThumbnail"
              watchField="boardThumbnailConfig.useThumbnail"
              watchValue="Y"
            />
          </Flex>
        ),
      },
      {
        formType: "custom",
        label: "게시물 모바일 썸네일 사용 여부",
        section: "게시물 기능 설정",
        required: true,
        customComponent: (
          <Flex gap="3" align="center">
            <FormRadio
              style={{
                display: "flex",
                alignItems: "center",
                flexDirection: "row",
                gap: "2rem",
              }}
              field="boardMobileThumbnailConfig.useMobileThumbnail"
              listdata={[
                { label: "사용", value: "Y" },
                { label: "미사용", value: "N" },
              ]}
            />
            <ConditionalSelectMiniForm
              fieldName="boardMobileThumbnailConfig.requireMobileThumbnail"
              watchField="boardMobileThumbnailConfig.useMobileThumbnail"
              watchValue="Y"
            />
          </Flex>
        ),
      },
      {
        formType: "custom",
        label: "해시태그 사용 여부",
        section: "게시물 기능 설정",
        required: true,
        customComponent: (
          <Flex gap="3" align="center">
            <FormRadio
              style={{
                display: "flex",
                alignItems: "center",
                flexDirection: "row",
                gap: "2rem",
              }}
              field="boardHashtagConfig.useHashtag"
              listdata={[
                { label: "사용", value: "Y" },
                { label: "미사용", value: "N" },
              ]}
            />
            <ConditionalSelectMiniForm
              fieldName="boardHashtagConfig.requireHashtag"
              watchField="boardHashtagConfig.useHashtag"
              watchValue="Y"
            />
          </Flex>
        ),
      },
      {
        formType: "custom",
        label: "게시물 상단 고정 사용 여부",
        section: "게시물 기능 설정",
        required: true,
        customComponent: (
          <Flex gap="3" align="center">
            <FormRadio
              style={{
                display: "flex",
                alignItems: "center",
                flexDirection: "row",
                gap: "2rem",
              }}
              field="boardPostPinnedConfig.usePinned"
              listdata={[
                { label: "사용", value: "Y" },
                { label: "미사용", value: "N" },
              ]}
            />
            <Text size="2" color="gray">
              (테이블 템플릿에서만 사용 가능, 관리자 전용)
            </Text>
          </Flex>
        ),
      },
      {
        formType: "custom",
        label: "파일첨부 기능 사용 여부",
        section: "게시물 기능 설정",
        required: true,
        customComponent: (
          <BorderBox>
            <Flex direction="column" gap="3">
              {/* 1. 파일첨부 사용 여부 */}
              <FormRadio
                style={{
                  display: "flex",
                  alignItems: "center",
                  flexDirection: "row",
                  gap: "2rem",
                }}
                field="boardFileAttachmentConfig.useFileAttachment"
                listdata={[
                  { label: "사용", value: "Y" },
                  { label: "미사용", value: "N" },
                ]}
              />

              {/* 2. "사용" 선택 시에만 옵션 노출 */}
              <ConditionalRender
                watchField="boardFileAttachmentConfig.useFileAttachment"
                watchValue="Y"
              >
                <Flex gap="2" align="center">
                  <span>첨부파일 용량제한 :</span>
                  <FormInput
                    field="boardFileAttachmentConfig.fileAttachmentMaxSizeMB"
                    placeholder="10"
                    style={{ width: "100px" }}
                    type="number"
                  />
                  <span>MB (최대 : 10MB)</span>
                </Flex>
                <Flex direction="column" gap="2">
                  <span>확장자 설정</span>
                  <FormCheckBox
                    field="boardFileAttachmentConfig.fileAllowedExtensions"
                    type="group"
                    listdata={FILE_EXTENSION_OPTIONS}
                  />
                </Flex>
                <Flex gap="2" align="center">
                  <span>게시물 마다 파일 최대</span>
                  <FormInput
                    field="boardFileAttachmentConfig.fileAttachmentMaxCount"
                    placeholder="5"
                    style={{ width: "100px" }}
                    type="number"
                  />
                  <span>개까지 첨부 가능</span>
                </Flex>
              </ConditionalRender>
            </Flex>
          </BorderBox>
        ),
      },
      {
        formType: "custom",
        label: "",
        section: "게시물 기능 설정",
        customComponent: (
          <Flex gap="3" align="start" direction="column" pb={"20px"}>
            <Flex align="center" gap="2">
              <Subtitle>
                게시물 입력 양식 사용 여부
                <span style={{ color: "var(--pointColor)" }}>*</span>
              </Subtitle>
              <Tooltip
                content="작성자가 글을 작성할 때 제목과 본문에&#10;미리 정의된 양식을 제공합니다."
              >
                <StyledInfoIcon />
              </Tooltip>
            </Flex>
            <BorderBox>
              <Flex direction="column" gap="3">
                {/* 1. 입력양식 사용 여부 */}
                <FormRadio
                  style={{
                    display: "flex",
                    alignItems: "center",
                    flexDirection: "row",
                    gap: "2rem",
                  }}
                  field="boardPostTemplateConfig.usePostTemplate"
                  listdata={[
                    { label: "사용", value: "Y" },
                    { label: "미사용", value: "N" },
                  ]}
                />

                {/* 2. "사용" 선택 시에만 양식 입력 필드 노출 */}
                <ConditionalRender
                  watchField="boardPostTemplateConfig.usePostTemplate"
                  watchValue="Y"
                >
                  <Flex direction="column" gap="2">
                    <span>글제목 양식</span>
                    <FormInput
                      field="boardPostTemplateConfig.postTitleFormat"
                      placeholder="게시판 제목 양식을 입력해 주세요"
                      maxLength={200}
                    />
                  </Flex>
                  <Flex direction="column" gap="2">
                    <span>글본문 양식</span>
                    <FormTextArea
                      field="boardPostTemplateConfig.postBodyFormat"
                      placeholder="게시판 본문 양식을 입력해 주세요"
                      maxLength={500}
                    />
                  </Flex>
                </ConditionalRender>
              </Flex>
            </BorderBox>
          </Flex>
        ),
      },
      {
        formType: "custom",
        label: "게시물 조회수 표시 여부",
        section: "게시물 기능 설정",
        required: true,
        customComponent: (
          <Flex gap="3" align="center">
            <FormRadio
              style={{
                display: "flex",
                alignItems: "center",
                flexDirection: "row",
                gap: "2rem",
              }}
              field="useViewCount"
              listdata={[
                { label: "표시", value: "Y" },
                { label: "미표시", value: "N" },
              ]}
            />
          </Flex>
        ),
      },
      {
        formType: "custom",
        label: "",
        section: "게시물 기능 설정",
        customComponent: (
          <Flex gap="3" align="start" direction="column">
            <Flex align="center" gap="2">
              <Subtitle>
                게시물 기간 사용 여부(시작일 종료일)
                <span style={{ color: "var(--pointColor)" }}>*</span>
              </Subtitle>
              <Tooltip
                content="이벤트나 공지사항 등에&#10;노출 시작일과 종료일을 설정할 수 있습니다."
              >
                <StyledInfoIcon />
              </Tooltip>
            </Flex>
            <BorderBox>
              <Flex direction="column" gap="2" width="100%">
                <Flex gap="3" align="center">
                  <FormRadio
                    style={{
                      display: "flex",
                      alignItems: "center",
                      flexDirection: "row",
                      gap: "2rem",
                    }}
                    field="boardPostPeriodConfig.usePostPeriod"
                    listdata={[
                      { label: "사용", value: "Y" },
                      { label: "미사용", value: "N" },
                    ]}
                  />
                  <ConditionalSelectMiniForm
                    fieldName="boardPostPeriodConfig.requirePostPeriod"
                    watchField="boardPostPeriodConfig.usePostPeriod"
                    watchValue="Y"
                  />
                </Flex>
                {/* // todo 게시물 기간 미니폼 임시 미노출 추 후 추가 */}
                {/* <PeriodStatusMiniFormWrapper
                  fieldName="boardPostPeriodConfig.periodStatusKeywords"
                  watchField="boardPostPeriodConfig.usePostPeriod"
                  watchValue="Y"
                /> */}
              </Flex>
            </BorderBox>
          </Flex>
        ),
      },
      {
        formType: "custom",
        label: "",
        section: "게시물 기능 설정",
        customComponent: (
          <>
            <Flex
              align="center"
              gap="2"
              style={{ padding: "20px 0 var(--space-3)" }}
            >
              <Subtitle>
                게시물 상태값 사용 여부
                <span style={{ color: "var(--pointColor)" }}>*</span>
              </Subtitle>
              <Tooltip
                content="진행중, 완료, 대기 등&#10;커스텀 상태를 정의하여 게시글에 표시할 수 있습니다."
              >
                <StyledInfoIcon />
              </Tooltip>
            </Flex>

            <FormRadio
              style={{
                display: "flex",
                alignItems: "center",
                flexDirection: "row",
                gap: "2rem",
              }}
              field="boardPostStatusConfig.usePostStatus"
              listdata={[
                { label: "사용", value: "Y" },
                { label: "미사용", value: "N" },
              ]}
            />
          </>
        ),
      },

      // 게시물 특수 설정
      {
        formType: "custom",
        label: "게시물 상품 지정 여부",
        section: "게시물 특수 설정",
        required: true,
        customComponent: (
          <BorderBox>
            <Flex direction="column" gap="3">
              <Flex gap="3" align="center">
                <FormRadio
                  style={{
                    display: "flex",
                    alignItems: "center",
                    flexDirection: "row",
                    gap: "2rem",
                  }}
                  field="boardRelationProductConfig.usePostProduct"
                  listdata={[
                    { label: "사용", value: "Y" },
                    { label: "미사용", value: "N" },
                  ]}
                />
                <ConditionalSelectMiniForm
                  fieldName="boardRelationProductConfig.requirePostProduct"
                  watchField="boardRelationProductConfig.usePostProduct"
                  watchValue="Y"
                />
              </Flex>
              <Flex gap="2" align="center">
                <span>게시물 마다 상품 최대</span>
                <FormInput
                  field="boardRelationProductConfig.maxPostProductCount"
                  placeholder="5"
                  style={{ width: "100px" }}
                  type="number"
                />
                <span>개까지 설정 가능</span>
              </Flex>
              <Flex align="center" gap="2">
                <FormCheckBox
                  type="single"
                  field="boardRelationProductConfig.useGroupBasedProductAssignment"
                  listdata={[{ label: "결합(그룹)별 상품 지정", value: "Y" }]}
                />
                <Tooltip
                  content="회원 그룹별로 서로 다른 상품을&#10;지정할 수 있는 기능입니다."
                >
                  <StyledInfoIcon />
                </Tooltip>
              </Flex>
            </Flex>
          </BorderBox>
        ),
      },
      {
        formType: "custom",
        label: "게시물 카테고리 지정 여부",
        section: "게시물 특수 설정",
        required: true,
        customComponent: (
          <BorderBox>
            <Flex direction="column" gap="3">
              <FormRadio
                style={{
                  display: "flex",
                  alignItems: "center",
                  flexDirection: "row",
                  gap: "2rem",
                }}
                field="boardPostCategoryConfig.usePostCategory"
                listdata={[
                  { label: "사용", value: "Y" },
                  { label: "미사용", value: "N" },
                ]}
              />
            </Flex>
            <PostStatusMiniFormWrapper
              fieldName="boardPostCategoryConfig.postCategoryValues"
              watchField="boardPostCategoryConfig.usePostCategory"
              showDefaultPin={false}
            />
          </BorderBox>
        ),
      },
      {
        formType: "custom",
        label: "관리용 상태값 지정 여부",
        section: "게시물 특수 설정",
        required: true,
        customComponent: (
          <BorderBox>
            <Flex direction="column" gap="3">
              <FormRadio
                style={{
                  display: "flex",
                  alignItems: "center",
                  flexDirection: "row",
                  gap: "2rem",
                }}
                field="boardManageStatusConfig.useManageStatus"
                listdata={[
                  { label: "사용", value: "Y" },
                  { label: "미사용", value: "N" },
                ]}
              />
            </Flex>
            <PostStatusMiniFormWrapper
              fieldName="boardManageStatusConfig.manageStatusValues"
              watchField="boardManageStatusConfig.useManageStatus"
              showDefaultPin={false}
            />
          </BorderBox>
        ),
      },
      {
        formType: "custom",
        label: "새글 기능 사용 여부",
        section: "게시물 특수 설정",
        required: true,
        customComponent: (
          <BorderBox>
            <Flex direction="column" gap="3">
              <FormRadio
                style={{
                  display: "flex",
                  alignItems: "center",
                  flexDirection: "row",
                  gap: "2rem",
                }}
                field="boardNewPostConfig.useNewPostFeature"
                listdata={[
                  { label: "사용", value: "Y" },
                  { label: "미사용", value: "N" },
                ]}
              />
              <Flex gap="2" align="center">
                <span>새글 등록 후</span>
                <FormInput
                  field="boardNewPostConfig.newPostDisplayPeriodHours"
                  placeholder="24"
                  style={{ width: "100px" }}
                  type="number"
                />
                <span>시간 이내의 글에 새글(NEW) 태그 노출</span>
              </Flex>
            </Flex>
          </BorderBox>
        ),
      },
      {
        formType: "custom",
        label: "별점 기능 사용 여부",
        section: "게시물 특수 설정",
        required: true,
        customComponent: (
          <BorderBox>
            <Flex gap="3" align="center">
              <FormRadio
                style={{
                  display: "flex",
                  alignItems: "center",
                  flexDirection: "row",
                  gap: "2rem",
                }}
                field="boardRatingConfig.useRatingFeature"
                listdata={[
                  { label: "사용", value: "Y" },
                  { label: "미사용", value: "N" },
                ]}
              />
              <ConditionalSelectMiniForm
                fieldName="boardRatingConfig.requireRating"
                watchField="boardRatingConfig.useRatingFeature"
                watchValue="Y"
              />
            </Flex>
          </BorderBox>
        ),
      },
      {
        formType: "custom",
        label: "좋아요 기능 사용 여부",
        section: "게시물 특수 설정",
        required: false,
        customComponent: (
          <BorderBox>
            <FormRadio
              style={{
                display: "flex",
                alignItems: "center",
                flexDirection: "row",
                gap: "2rem",
              }}
              field="useLikeFeature"
              listdata={[
                { label: "사용", value: "Y" },
                { label: "미사용", value: "N" },
              ]}
            />
          </BorderBox>
        ),
      },
      // {
      //   formType: "custom",
      //   label: "게시물 반응 설정(이모지 반응)",
      //   section: "게시물 특수 설정",
      //   required: true,
      //   customComponent: (
      //     <BorderBox>
      //       <Flex direction="column" gap="3">
      //         {/* 1. 이모지 기능 사용 여부 */}
      //         <FormRadio
      //           style={{
      //             display: "flex",
      //             alignItems: "center",
      //             flexDirection: "row",
      //             gap: "2rem",
      //           }}
      //           field="boardEmojiConfig.usePostEmojiFeature"
      //           listdata={[
      //             { label: "사용", value: "Y" },
      //             { label: "미사용", value: "N" },
      //           ]}
      //         />

      //         {/* 2. "사용" 선택 시에만 권한 설정 노출 */}
      //         <ConditionalRender
      //           watchField="boardEmojiConfig.usePostEmojiFeature"
      //           watchValue="Y"
      //         >
      //           <Flex direction="column" gap="2">
      //             <span>이모지 권한</span>
      //             <FormRadio
      //               style={{
      //                 width: "100%",
      //                 display: "flex",
      //                 alignItems: "center",
      //                 flexDirection: "row",
      //                 gap: "2rem",
      //               }}
      //               field="boardEmojiConfig.postEmojiPermission"
      //               listdata={[
      //                 { label: "관리자", value: "ADMIN" },
      //                 { label: "특정 등급 회원", value: "GROUP_MEMBER" },
      //                 { label: "회원", value: "MEMBER" },
      //                 { label: "전체", value: "NON_MEMBER" },
      //               ]}
      //             />

      //             {/* 3. "특정 회원" 선택 시 회원그룹 Transfer 노출 */}
      //             <MemberGroupTransferMiniFormWrapper
      //               fieldName="boardEmojiConfig.postEmojiMemberGroupNos"
      //               watchField="boardEmojiConfig.postEmojiPermission"
      //               watchValue="GROUP_MEMBER"
      //             />
      //           </Flex>
      //         </ConditionalRender>
      //       </Flex>
      //     </BorderBox>
      //   ),
      // },
      {
        formType: "custom",
        label: "비밀글 기능 사용 여부",
        section: "게시물 특수 설정",
        required: true,
        customComponent: (
          <BorderBox>
            <Flex direction="column" gap="3">
              <Flex direction="column" gap="2">
                <span>제목 양식 설정</span>
                <FormRadio
                  style={{
                    display: "flex",
                    alignItems: "center",
                    flexDirection: "row",
                    gap: "2rem",
                  }}
                  field="boardSecretPostConfig.useSecretPostTitleFormat"
                  listdata={[
                    { label: "사용", value: "Y" },
                    { label: "미사용", value: "N" },
                  ]}
                />
              </Flex>
              <FormInput
                field="boardSecretPostConfig.secretPostTitle"
                placeholder="비밀글 공통 제목을 입력해 주세요"
                maxLength={200}
              />
              <Flex direction="column" gap="2">
                <span>댓글 양식 설정</span>
                <FormRadio
                  style={{
                    display: "flex",
                    alignItems: "center",
                    flexDirection: "row",
                    gap: "2rem",
                  }}
                  field="boardSecretPostConfig.useSecretPostCommentFormat"
                  listdata={[
                    { label: "사용", value: "Y" },
                    { label: "미사용", value: "N" },
                  ]}
                />
              </Flex>
              <FormInput
                field="boardSecretPostConfig.secretPostComment"
                placeholder="비밀글 공통 댓글을 입력해 주세요"
                maxLength={200}
              />
            </Flex>
          </BorderBox>
        ),
      },
      {
        formType: "custom",
        label: "HTML 태그 사용 여부",
        section: "게시물 특수 설정",
        required: true,
        customComponent: (
          <BorderBox>
            <Flex direction="column" gap="3">
              {/* 1. HTML 태그 사용 여부 */}
              <FormRadio
                style={{
                  display: "flex",
                  alignItems: "center",
                  flexDirection: "row",
                  gap: "2rem",
                }}
                field="boardHtmlTagConfig.useHtmlTag"
                listdata={[
                  { label: "사용", value: "Y" },
                  { label: "미사용", value: "N" },
                ]}
              />

              {/* 2. "사용" 선택 시에만 범위 설정 노출 */}
              <ConditionalRender
                watchField="boardHtmlTagConfig.useHtmlTag"
                watchValue="Y"
              >
                <Flex direction="column" gap="2">
                  <span>태그 사용 범위</span>
                  <FormCheckBox
                    field="boardHtmlTagConfig.htmlTagScope"
                    type="group"
                    listdata={[
                      { label: "타이틀", value: "TITLE" },
                      // { label: "서브타이틀", value: "SUBTITLE" },
                      { label: "내용", value: "CONTENT" },
                      // { label: "댓글", value: "COMMENT" },
                    ]}
                  />
                </Flex>
              </ConditionalRender>
            </Flex>
          </BorderBox>
        ),
      },
      {
        formType: "custom",
        label: "제출폼 게시판 사용 여부",
        section: "게시물 특수 설정",
        required: true,
        customComponent: (
          <BorderBox>
            <Flex direction="column" gap="3">
              <FormRadio
                style={{
                  display: "flex",
                  alignItems: "center",
                  flexDirection: "row",
                  gap: "2rem",
                }}
                field="useSubmissionForm"
                listdata={[
                  { label: "사용", value: "Y" },
                  { label: "미사용", value: "N" },
                ]}
              />
              <Text size="2" color="gray">
                사용 시 위젯에서 게시글 리스트 대신 제출 폼만 표시됩니다.
              </Text>
            </Flex>
          </BorderBox>
        ),
      },
      {
        formType: "custom",
        label: "이벤트 게시판 리뷰 사용 여부",
        section: "게시물 특수 설정",
        required: true,
        customComponent: (
          <BorderBox>
            <Flex direction="column" gap="3">
              <FormRadio
                style={{
                  display: "flex",
                  alignItems: "center",
                  flexDirection: "row",
                  gap: "2rem",
                }}
                field="boardEventConfig.useEventReview"
                listdata={[
                  { label: "사용", value: "Y" },
                  { label: "미사용", value: "N" },
                ]}
              />
              <Text size="2" color="gray">
                사용 시 위젯 게시글 상세에서 이벤트 참여 폼이 표시됩니다.
              </Text>
            </Flex>
          </BorderBox>
        ),
      },
    ];
  }, []);

  // & 현재 탭에 해당하는 필드만 필터링하여 전달
  // & validation 문제: 필터링된 필드만 DOM에 있으면 다른 탭의 필수 필드 validation이 작동하지 않음
  // & 해결책: 모든 필드를 렌더링하되, 조건부로 표시/숨김 처리 하지만 DynamicForm이 이를 직접 지원하지 않으므로,
  // & 필드를 필터링하되 validation은 SubmitForm 레벨에서 처리하도록 함
  const visibleFields = useMemo(() => {
    return formFields.filter(field => field.section === activeTab);
  }, [formFields, activeTab]);

  return (
    <FormContainer>
      <TabContainer>
        {TABS.map(tab => (
          <TabButton
            key={tab.value}
            $active={activeTab === tab.value}
            onClick={() => setActiveTab(tab.value)}
          >
            {tab.label}
          </TabButton>
        ))}
      </TabContainer>
      <FormContent>
        <DynamicForm fields={visibleFields} useSectionLabel />
      </FormContent>
    </FormContainer>
  );
};

export default BoardManageForm;

const BorderBox = styled.div`
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 10px;
  border: 1px solid var(--gray-200);
  padding: 1rem 2rem;
  border-radius: 0.5rem;
`;

const StyledInfoIcon = styled(InfoCircledIcon)`
  cursor: pointer;
  color: #000;
`;

const Subtitle = styled.span`
  font-size: 1.4rem;
  line-height: 1.6;
  font-weight: 600;
  color: #222;
`;

const FormContainer = styled.div`
  width: 100%;
`;

const TabContainer = styled.div`
  position: sticky;
  top: 0;
  z-index: 1;
  display: flex;
  gap: 0;
  margin-bottom: 3rem;
  border-bottom: 1px solid #e0e0e0;
  background-color: #fff;
`;

const TabButton = styled.button.attrs<{ $active?: boolean }>(() => ({
  type: "button",
}))<{ $active?: boolean }>`
  padding: 1.6rem 2rem;
  font-size: 1.4rem;
  font-weight: ${props => (props.$active ? "700" : "400")};
  color: ${props => (props.$active ? "#000" : "#999")};
  background: none;
  border: none;
  border-bottom: ${props =>
    props.$active ? "2px solid #000" : "2px solid transparent"};
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    color: #000;
  }
`;

const FormContent = styled.div`
  width: 100%;
`;
