import { z } from "zod";

// =====================
// Enum 타입 정의
// =====================

// 권한 관련 Enum
export const PermissionTypeSchema = z.enum([
  "ADMIN",
  "GROUP_MEMBER",
  "MEMBER",
  "ALL_MEMBER",
]);
export type PermissionType = z.infer<typeof PermissionTypeSchema>;

// 파일 확장자 Enum (소문자)
export const FileExtensionSchema = z.enum([
  "jpg",
  "jpeg",
  "png",
  "gif",
  "pdf",
  "docx",
  "xlsx",
  "hwp",
  "zip",
  "txt",
]);
export type FileExtension = z.infer<typeof FileExtensionSchema>;

// 사용 여부 Enum
export const YNFlagSchema = z.enum(["Y", "N"]);
export type YNFlag = z.infer<typeof YNFlagSchema>;

// =====================
// 하위 설정 객체 스키마
// =====================

// 읽기 권한 설정
export const ReadConfigSchema = z.object({
  postReadPermission: PermissionTypeSchema,
  readableScope: z.array(z.string()).nullable().optional(),
  readOwnPostsOnly: YNFlagSchema.nullable().optional(),
  postReadMemberGroupNos: z.array(z.number()).nullable().optional(),
});
export type ReadConfig = z.infer<typeof ReadConfigSchema>;

// 쓰기 권한 설정
export const WriteConfigSchema = z.object({
  postWritePermission: PermissionTypeSchema,
  postWriteMemberGroupNos: z.array(z.number()).nullable().optional(),
});
export type WriteConfig = z.infer<typeof WriteConfigSchema>;

// 댓글 권한 설정
export const CommentConfigSchema = z.object({
  useComment: YNFlagSchema.nullable().optional(), // 댓글 사용 여부
  commentWritePermission: PermissionTypeSchema.nullable().optional(),
  commentWriteMemberGroupNos: z.array(z.number()).nullable().optional(),
  useCommentFileAttachment: YNFlagSchema,
  commentFileAttachmentMaxSizeMB: z.number().nullable().optional(),
  useCommentTemplate: YNFlagSchema.nullable().optional(), // 댓글 양식 사용 여부
  commentFormat: z.string().nullable().optional(), // 댓글 양식
});
export type CommentConfig = z.infer<typeof CommentConfigSchema>;

// 게시판 권한 설정 (통합)
export const BoardAuthConfigSchema = z.object({
  readConfig: ReadConfigSchema,
  writeConfig: WriteConfigSchema,
  commentConfig: CommentConfigSchema,
});
export type BoardAuthConfig = z.infer<typeof BoardAuthConfigSchema>;

// 썸네일 설정
export const BoardThumbnailConfigSchema = z.object({
  useThumbnail: YNFlagSchema,
  requireThumbnail: YNFlagSchema.default("N"),
});
export type BoardThumbnailConfig = z.infer<typeof BoardThumbnailConfigSchema>;

// 모바일 썸네일 설정
export const BoardMobileThumbnailConfigSchema = z.object({
  useMobileThumbnail: YNFlagSchema,
  requireMobileThumbnail: YNFlagSchema.default("N"),
});
export type BoardMobileThumbnailConfig = z.infer<
  typeof BoardMobileThumbnailConfigSchema
>;

// 해시태그 설정
export const BoardHashtagConfigSchema = z.object({
  useHashtag: YNFlagSchema,
  requireHashtag: YNFlagSchema.default("N"),
});
export type BoardHashtagConfig = z.infer<typeof BoardHashtagConfigSchema>;

// 게시물 상단 고정 설정
export const BoardPostPinnedConfigSchema = z.object({
  usePinned: YNFlagSchema,
});
export type BoardPostPinnedConfig = z.infer<typeof BoardPostPinnedConfigSchema>;

// 파일 첨부 설정
export const BoardFileAttachmentConfigSchema = z.object({
  useFileAttachment: YNFlagSchema,
  fileAttachmentMaxSizeMB: z.number().nullable().optional(),
  fileAllowedExtensions: z.array(FileExtensionSchema).nullable().optional(),
  fileAttachmentMaxCount: z.number().nullable().optional(),
});
export type BoardFileAttachmentConfig = z.infer<
  typeof BoardFileAttachmentConfigSchema
>;

// 게시물 템플릿 설정
export const BoardPostTemplateConfigSchema = z.object({
  usePostTemplate: YNFlagSchema,
  postTitleFormat: z.string().nullable().optional(),
  postBodyFormat: z.string().nullable().optional(),
});
export type BoardPostTemplateConfig = z.infer<
  typeof BoardPostTemplateConfigSchema
>;

// 게시물 기간 키워드 설정
export const PeriodKeywordSchema = z.object({
  value: z.string(),
  isDefault: z.boolean().nullable().optional(),
  isInitialDefault: z.boolean().optional(),
});

export const PeriodStatusKeywordsSchema = z.object({
  beforeStart: z.array(PeriodKeywordSchema).optional(),
  inProgress: z.array(PeriodKeywordSchema).optional(),
  ended: z.array(PeriodKeywordSchema).optional(),
});

// 게시물 기간 설정
export const BoardPostPeriodConfigSchema = z.object({
  usePostPeriod: YNFlagSchema,
  requirePostPeriod: YNFlagSchema.default("N"),
  periodStatusKeywords: PeriodStatusKeywordsSchema.nullable().optional(),
});
export type BoardPostPeriodConfig = z.infer<typeof BoardPostPeriodConfigSchema>;

// 게시물 상태값 설정
export const PostStatusValueSchema = z.object({
  groupName: z.string().nullable().optional(),
  value: z.string().nullable().optional(),
  isDefault: z.boolean().nullable().optional(),
});
export type PostStatusValue = z.infer<typeof PostStatusValueSchema>;

export const BoardPostStatusConfigSchema = z.object({
  usePostStatus: YNFlagSchema,
});
export type BoardPostStatusConfig = z.infer<typeof BoardPostStatusConfigSchema>;

// 게시물-상품 연결 설정
export const BoardRelationProductConfigSchema = z.object({
  usePostProduct: YNFlagSchema,
  requirePostProduct: YNFlagSchema.default("N"),
  maxPostProductCount: z.number().nullable().optional(),
  useGroupBasedProductAssignment: YNFlagSchema.nullable().optional(),
});
export type BoardRelationProductConfig = z.infer<
  typeof BoardRelationProductConfigSchema
>;

// 게시물 카테고리 설정
export const PostCategoryValueSchema = z.object({
  value: z.string().nullable().optional(),
  // NOTE: 일부 API에서 isDefault가 "Y"/"N" 이외에 boolean(true/false)로 내려오는 경우가 있어
  // WebWidgetConfig 파싱 시 스키마 에러가 발생할 수 있다.
  // 위젯 쪽 유틸(`categoryToTabs`)은 이미 boolean을 허용하므로, 여기서도 boolean을 허용하도록 완화한다.
  isDefault: z.union([YNFlagSchema, z.boolean()]).nullable().optional(),
});

export const BoardPostCategoryConfigSchema = z.object({
  usePostCategory: YNFlagSchema,
  postCategoryValues: z.array(PostCategoryValueSchema).nullable().optional(),
});
export type BoardPostCategoryConfig = z.infer<
  typeof BoardPostCategoryConfigSchema
>;

// 관리용 상태값 설정
export const BoardManageStatusConfigSchema = z.object({
  useManageStatus: YNFlagSchema.default("N"),
  manageStatusValues: z.array(PostCategoryValueSchema).nullable().optional(),
});
export type BoardManageStatusConfig = z.infer<
  typeof BoardManageStatusConfigSchema
>;

// 새글 표시 설정
export const BoardNewPostConfigSchema = z.object({
  useNewPostFeature: YNFlagSchema,
  newPostDisplayPeriodHours: z.number().nullable().optional(),
});
export type BoardNewPostConfig = z.infer<typeof BoardNewPostConfigSchema>;

// 별점 기능 설정
export const BoardRatingConfigSchema = z.object({
  useRatingFeature: YNFlagSchema,
  requireRating: YNFlagSchema.default("N"),
});
export type BoardRatingConfig = z.infer<typeof BoardRatingConfigSchema>;

// 이모지 반응 설정
export const BoardEmojiConfigSchema = z.object({
  usePostEmojiFeature: YNFlagSchema,
  postEmojiPermission: PermissionTypeSchema.nullable().optional(), // 관리자/회원/특정회원
  postEmojiMemberGroupNos: z.array(z.number()).nullable().optional(),
});
export type BoardEmojiConfig = z.infer<typeof BoardEmojiConfigSchema>;

// 비밀글 설정
export const BoardSecretPostConfigSchema = z.object({
  useSecretPostFeature: YNFlagSchema,
  secretPostScope: z.array(z.string()).nullable().optional(),
  useSecretPostTitleFormat: YNFlagSchema.nullable().optional(),
  secretPostTitleFormat: z.string().nullable().optional(),
});
export type BoardSecretPostConfig = z.infer<typeof BoardSecretPostConfigSchema>;

// 이벤트 리뷰 필드 설정 (게시글 단위에서 사용)
export const BoardEventReviewFieldSchema = z.object({
  key: z.string(),
  label: z.string(),
  enabled: YNFlagSchema.default("N"),
});
export type BoardEventReviewField = z.infer<typeof BoardEventReviewFieldSchema>;

// 게시판 이벤트 리뷰 설정 (사용 여부 토글만)
export const BoardEventReviewConfigSchema = z.object({
  useEventReview: YNFlagSchema.default("N"),
});
export type BoardEventReviewConfig = z.infer<
  typeof BoardEventReviewConfigSchema
>;

// 게시글 이벤트 리뷰 설정 (필드 선택 포함)
export const PostEventReviewConfigSchema = z.object({
  useEventReview: YNFlagSchema.default("N"),
  fields: z.array(BoardEventReviewFieldSchema).default([
    { key: "name", label: "이름", enabled: "N" },
    { key: "phoneNumber", label: "연락처", enabled: "N" },
    { key: "couponOrWarrantyCode", label: "쿠폰번호/보증번호", enabled: "N" },
    { key: "url", label: "리뷰 URL", enabled: "N" },
  ]),
});
export type PostEventReviewConfig = z.infer<
  typeof PostEventReviewConfigSchema
>;

// HTML 태그 사용 설정
export const BoardHtmlTagConfigSchema = z.object({
  useHtmlTag: YNFlagSchema,
  htmlTagScope: z.array(z.string()).nullable().optional(),
});
export type BoardHtmlTagConfig = z.infer<typeof BoardHtmlTagConfigSchema>;

// =====================
// 메인 게시판 스키마 (flat 구조)
// =====================

export const BoardSchema = z.object({
  mallId: z.union([z.string(), z.number()]).nullable().optional(),
  boardUID: z.number(),
  boardName: z.string(),
  useTitle: YNFlagSchema,
  useSubtitle: YNFlagSchema.nullable().optional(),
  useViewCount: YNFlagSchema,
  boardAuthConfig: BoardAuthConfigSchema,
  boardThumbnailConfig: BoardThumbnailConfigSchema,
  boardFileAttachmentConfig: BoardFileAttachmentConfigSchema,
  boardPostTemplateConfig: BoardPostTemplateConfigSchema,
  boardPostDisplayConfig: YNFlagSchema.nullable().optional(),
  boardPostPeriodConfig: BoardPostPeriodConfigSchema,
  boardPostStatusConfig: BoardPostStatusConfigSchema,
  boardRelationProductConfig: BoardRelationProductConfigSchema,
  boardPostCategoryConfig: BoardPostCategoryConfigSchema,
  boardManageStatusConfig: BoardManageStatusConfigSchema,
  boardNewPostConfig: BoardNewPostConfigSchema,
  boardRatingConfig: BoardRatingConfigSchema,
  useLikeFeature: YNFlagSchema.default("N"),
  boardEmojiConfig: BoardEmojiConfigSchema,
  boardSecretPostConfig: BoardSecretPostConfigSchema,
  boardHtmlTagConfig: BoardHtmlTagConfigSchema,
  boardMobileThumbnailConfig: BoardMobileThumbnailConfigSchema,
  boardHashtagConfig: BoardHashtagConfigSchema,
  boardPostPinnedConfig: BoardPostPinnedConfigSchema,
  useSubmissionForm: YNFlagSchema.default("N"),
  boardEventConfig: BoardEventReviewConfigSchema.optional(),
  customerTiers: z.array(z.string()).nullable().optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type Board = z.infer<typeof BoardSchema>;

// 게시판 생성/수정용 스키마 (boardUID, mallId, createdAt, updatedAt 제외)
export const BoardFormSchema = z.object({
  boardName: z.string(),
  useTitle: YNFlagSchema,
  useSubtitle: YNFlagSchema.nullable().optional(),
  useViewCount: YNFlagSchema,
  boardAuthConfig: BoardAuthConfigSchema,
  boardThumbnailConfig: BoardThumbnailConfigSchema,
  boardFileAttachmentConfig: BoardFileAttachmentConfigSchema,
  boardPostTemplateConfig: BoardPostTemplateConfigSchema,
  boardPostDisplayConfig: YNFlagSchema.nullable().optional(),
  boardPostPeriodConfig: BoardPostPeriodConfigSchema,
  boardPostStatusConfig: BoardPostStatusConfigSchema,
  boardRelationProductConfig: BoardRelationProductConfigSchema,
  boardPostCategoryConfig: BoardPostCategoryConfigSchema,
  boardManageStatusConfig: BoardManageStatusConfigSchema,
  boardNewPostConfig: BoardNewPostConfigSchema,
  boardRatingConfig: BoardRatingConfigSchema,
  useLikeFeature: YNFlagSchema.default("N"),
  boardEmojiConfig: BoardEmojiConfigSchema,
  boardSecretPostConfig: BoardSecretPostConfigSchema,
  boardHtmlTagConfig: BoardHtmlTagConfigSchema,
  boardMobileThumbnailConfig: BoardMobileThumbnailConfigSchema,
  boardHashtagConfig: BoardHashtagConfigSchema,
  boardPostPinnedConfig: BoardPostPinnedConfigSchema,
  useSubmissionForm: YNFlagSchema.default("N"),
  boardEventConfig: BoardEventReviewConfigSchema.optional(),
  customerTiers: z.array(z.string()).nullable().optional(),
});
export type BoardForm = z.infer<typeof BoardFormSchema>;

// 페이지네이션 응답 스키마
export const BoardPaginationResponseSchema = z.object({
  totalCount: z.number(),
  currentPage: z.number(),
  totalPages: z.number(),
  items: z.array(BoardSchema),
});
export type BoardPaginationResponse = z.infer<
  typeof BoardPaginationResponseSchema
>;

// API 응답 스키마 (하위 호환성을 위해 유지)
export const BoardListResponseSchema = z.array(BoardSchema);
export type BoardListResponse = z.infer<typeof BoardListResponseSchema>;
