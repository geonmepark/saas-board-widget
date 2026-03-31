import { useMemo } from "react";
import type { YNFlag } from "@/features/board";

/**
 * 게시판 config 타입
 */
interface BoardConfig {
  useTitle?: YNFlag;
  useSubtitle?: YNFlag;
  useViewCount?: YNFlag;
  boardRatingConfig?: {
    useRatingFeature?: YNFlag;
  };
  boardThumbnailConfig?: {
    useThumbnail?: YNFlag;
  };
  boardFileAttachmentConfig?: {
    useFileAttachment?: YNFlag;
  };
}

/**
 * 위젯 config 타입
 */
interface WidgetConfig {
  cardType?: "review" | "gallery";
  [key: string]: unknown;
}

/**
 * widgetConfig + boardConfig를 조합하여 표시할 필드를 결정하는 Custom Hook
 *
 * @param widgetConfig - 위젯 설정 (UI 스타일, 레이아웃 등)
 * @param boardConfig - 게시판 설정 (필드 활성화 여부 등)
 * @returns 각 필드의 표시 여부
 *
 * @example
 * const fields = useConfigFields(widgetConfig, boardConfig);
 * <UnifiedCard
 *   showTitle={fields.showTitle}
 *   showContent={fields.showContent}
 *   showRating={fields.showRating}
 * />
 */
export const useConfigFields = (
  widgetConfig?: WidgetConfig | Record<string, unknown> | null,
  boardConfig?: BoardConfig | Record<string, unknown> | null,
) => {
  return useMemo(() => {
    // boardConfig가 없으면 기본값으로 모든 필드 활성화
    const safeboardConfig = boardConfig as BoardConfig | null | undefined;

    if (!safeboardConfig) {
      return {
        showTitle: true,
        showSubtitle: true,
        showContent: true,
        showRating: true,
        showImage: true,
        showAuthor: true,
        showDate: true,
        showViewCount: true,
        showAttachments: true,
      };
    }

    return {
      // 제목: useTitle이 'Y'이면 표시 (기본값: true)
      showTitle: safeboardConfig.useTitle !== "N",

      // 부제목: useSubtitle이 'Y'이면 표시 (기본값: false)
      showSubtitle: safeboardConfig.useSubtitle === "Y",

      // 내용: 항상 표시 (게시글의 핵심이므로)
      showContent: true,

      // 별점: boardRatingConfig.useRatingFeature가 'Y'이면 표시
      showRating: safeboardConfig.boardRatingConfig?.useRatingFeature === "Y",

      // 이미지(썸네일): boardThumbnailConfig.useThumbnail이 'Y'이면 표시
      showImage: safeboardConfig.boardThumbnailConfig?.useThumbnail === "Y",

      // 작성자: 항상 표시 (기본 정보)
      showAuthor: true,

      // 작성일: 항상 표시 (기본 정보)
      showDate: true,

      // 조회수: useViewCount가 'Y'이면 표시
      showViewCount: safeboardConfig.useViewCount === "Y",

      // 첨부파일: boardFileAttachmentConfig.useFileAttachment가 'Y'이면 표시
      showAttachments:
        safeboardConfig.boardFileAttachmentConfig?.useFileAttachment === "Y",
    };
  }, [widgetConfig, boardConfig]);
};
