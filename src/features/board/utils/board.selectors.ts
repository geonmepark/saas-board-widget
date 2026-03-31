import type { Board } from "@/features/board/api/board.model";

// =====================
// 섹션별 필드 정의 (Single Source of Truth)
// =====================

export const BOARD_SECTIONS = {
  // 게시판 기본 설정
  basicSettings: ["boardName", "boardAuthConfig"] as const,

  // 게시물 기능 설정
  postFeatureSettings: [
    "useTitle",
    "useSubtitle",
    "boardThumbnailConfig",
    "boardFileAttachmentConfig",
    "boardPostTemplateConfig",
    "useViewCount",
    "boardPostPeriodConfig",
    "boardPostStatusConfig",
  ] as const,

  // 게시물 특수 설정
  postSpecialSettings: [
    "boardRelationProductConfig",
    "boardPostCategoryConfig",
    "boardNewPostConfig",
    "boardRatingConfig",
    "boardEmojiConfig",
    "boardSecretPostConfig",
    "boardHtmlTagConfig",
  ] as const,
} as const;

// =====================
// 타입 정의
// =====================

type BasicSettingsKeys = (typeof BOARD_SECTIONS.basicSettings)[number];
type PostFeatureSettingsKeys =
  (typeof BOARD_SECTIONS.postFeatureSettings)[number];
type PostSpecialSettingsKeys =
  (typeof BOARD_SECTIONS.postSpecialSettings)[number];

export type BasicSettings = Pick<Board, BasicSettingsKeys>;
export type PostFeatureSettings = Pick<Board, PostFeatureSettingsKeys>;
export type PostSpecialSettings = Pick<Board, PostSpecialSettingsKeys>;

// =====================
// 셀렉터 함수
// =====================

/**
 * 게시판 기본 설정만 추출
 * @example
 * const basicSettings = selectBasicSettings(board);
 */
export const selectBasicSettings = (board: Board): BasicSettings => {
  return Object.fromEntries(
    BOARD_SECTIONS.basicSettings.map(key => [key, board[key]]),
  ) as BasicSettings;
};

/**
 * 게시물 기능 설정만 추출
 * @example
 * const postFeatures = selectPostFeatureSettings(board);
 */
export const selectPostFeatureSettings = (
  board: Board,
): PostFeatureSettings => {
  return Object.fromEntries(
    BOARD_SECTIONS.postFeatureSettings.map(key => [key, board[key]]),
  ) as PostFeatureSettings;
};

/**
 * 게시물 특수 설정만 추출
 * @example
 * const specialSettings = selectPostSpecialSettings(board);
 */
export const selectPostSpecialSettings = (
  board: Board,
): PostSpecialSettings => {
  return Object.fromEntries(
    BOARD_SECTIONS.postSpecialSettings.map(key => [key, board[key]]),
  ) as PostSpecialSettings;
};

// =====================
// 유틸 함수
// =====================

/**
 * 특정 필드가 어느 섹션에 속하는지 확인
 * @example
 * getFieldSection('useTitle'); // 'postFeatureSettings'
 * getFieldSection('boardName'); // 'basicSettings'
 */
export const getFieldSection = (
  fieldKey: keyof Board,
): keyof typeof BOARD_SECTIONS | "unknown" => {
  const entry = Object.entries(BOARD_SECTIONS).find(([, keys]) =>
    keys.includes(fieldKey as never),
  );
  return entry ? (entry[0] as keyof typeof BOARD_SECTIONS) : "unknown";
};

/**
 * 특정 섹션의 모든 필드 키 가져오기
 * @example
 * getSectionFields('postFeatureSettings');
 * // ['useTitle', 'useSubtitle', 'boardThumbnailConfig', ...]
 */
export const getSectionFields = (
  section: keyof typeof BOARD_SECTIONS,
): readonly string[] => {
  return BOARD_SECTIONS[section];
};
