import { z } from "zod";
import { galleryConfigSchema } from "@/features/widget/components/templates/GalleryTemplate/gallery.config";
import { tableConfigSchema } from "@/features/widget/components/templates/TableTemplate/table.config";
import { BoardSchema } from "@/features/board/api/board.model";

// =====================
// Widget 타입 정의
// =====================

// 템플릿별 config 스키마 union
// Note: CardTemplate은 GalleryTemplate로 통합됨
const widgetConfigSchema = z.union([
  galleryConfigSchema,
  tableConfigSchema,
  z.record(z.string(), z.unknown()), // fallback for unknown templates
]);

export const WidgetSchema = z.object({
  widgetUID: z.union([z.string(), z.number()]).transform(val => String(val)),
  boardUID: z.union([z.string(), z.number()]).transform(val => String(val)),
  mallId: z.union([z.string(), z.number(), z.null()]).optional(),
  widgetName: z.string(),
  templateId: z.string(), // 'gallery' | 'list' | 'card' | 'table'
  config: widgetConfigSchema, // 템플릿별 타입 안정성 보장
  widgetCode: z.union([z.string(), z.null()]).optional(),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
});

export type Widget = z.infer<typeof WidgetSchema>;

// Widget 생성/수정용 스키마
export const WidgetFormSchema = WidgetSchema.omit({
  widgetUID: true,
  createdAt: true,
  updatedAt: true,
});

export type WidgetForm = z.infer<typeof WidgetFormSchema>;

// Widget 목록 응답 스키마 (페이지네이션 포함)
export const WidgetListResponseSchema = z.object({
  totalCount: z.number(),
  currentPage: z.number(),
  totalPages: z.number(),
  items: z.array(WidgetSchema),
});
export type WidgetListResponse = z.infer<typeof WidgetListResponseSchema>;

// Web Widget Config 응답 스키마 (boardConfig + widgetConfig 통합)
export const WebWidgetConfigResponseSchema = z.object({
  boardConfig: BoardSchema,
  widgetConfig: WidgetSchema,
});
export type WebWidgetConfigResponse = z.infer<typeof WebWidgetConfigResponseSchema>;

