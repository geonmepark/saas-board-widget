import type { GalleryConfig } from "../components/templates/GalleryTemplate/gallery.config";
import type { TableConfig } from "../components/templates/TableTemplate/table.config";

/**
 * 템플릿 설정 메타 정보
 *
 * 각 템플릿의 기본 정보와 설정값을 포함하는 타입
 */
export interface TemplateConfig {
  /** 템플릿 ID (예: "gallery", "table") */
  id: string;
  /** 템플릿 이름 (예: "갤러리형", "테이블형") */
  name: string;
  /** 템플릿 설명 */
  description: string;
  /** 템플릿 썸네일 이미지 경로 */
  thumbnail: string;
  /** 템플릿 프리셋 목록 */
  presets: unknown[];
  /** 템플릿 기본 설정값 (GalleryConfig | TableConfig 등) */
  defaultConfig: GalleryConfig | TableConfig | unknown;
}
