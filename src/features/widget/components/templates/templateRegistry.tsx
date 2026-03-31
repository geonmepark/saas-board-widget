import { ComponentType } from "react";
import { Image, Table, Layers, MessageSquare } from "lucide-react";
import GalleryTemplate from "./GalleryTemplate";
import { TableTemplate } from "./TableTemplate";
import { GroupTemplate } from "./GroupTemplate";
import { CommunityTemplate } from "./CommunityTemplate";
import GalleryConfigPanel from "./GalleryTemplate/GalleryConfig";
import TableConfigPanel from "./TableTemplate/TableConfig";
import GroupConfigPanel from "./GroupTemplate/GroupConfig";
import CommunityConfigPanel from "./CommunityTemplate/CommunityConfig";
import { defaultGalleryConfig } from "./GalleryTemplate/gallery.config";
import { defaultTableConfig } from "./TableTemplate/table.config";
import { defaultGroupConfig } from "./GroupTemplate/group.config";
import { defaultCommunityConfig } from "./CommunityTemplate/community.config";
import type { TemplateConfig } from "../../types/template.types";

// 템플릿 레지스트리 아이템 타입
export interface TemplateRegistryItem {
  // 템플릿 컴포넌트
  component: ComponentType<any>;
  // Config 패널 컴포넌트
  configPanel: ComponentType<any>;
  // 기본 Config
  defaultConfig: any;
  // 아이콘
  icon: ComponentType<any>;
  // 메타 정보
  config: TemplateConfig;
}

// 템플릿 레지스트리
export const templateRegistry = {
  gallery: {
    component: GalleryTemplate,
    configPanel: GalleryConfigPanel,
    defaultConfig: defaultGalleryConfig,
    icon: Image,
    config: {
      id: "gallery",
      name: "갤러리형",
      description: "이미지 중심 레이아웃 (갤러리/리뷰 모두 지원)",
      thumbnail: "/templates/gallery-thumb.png",
      presets: [],
      defaultConfig: defaultGalleryConfig,
    } as TemplateConfig,
  },
  table: {
    component: TableTemplate,
    configPanel: TableConfigPanel,
    defaultConfig: defaultTableConfig,
    icon: Table,
    config: {
      id: "table",
      name: "테이블형",
      description: "게시판형 테이블 레이아웃 (Q&A, FAQ)",
      thumbnail: "/templates/table-thumb.png",
      presets: [],
      defaultConfig: defaultTableConfig,
    } as TemplateConfig,
  },
  group: {
    component: GroupTemplate,
    configPanel: GroupConfigPanel,
    defaultConfig: defaultGroupConfig,
    icon: Layers,
    config: {
      id: "group",
      name: "그룹형",
      description: "카테고리별 그룹 레이아웃",
      thumbnail: "/templates/group-thumb.png",
      presets: [],
      defaultConfig: defaultGroupConfig,
    } as TemplateConfig,
  },
  community: {
    component: CommunityTemplate,
    configPanel: CommunityConfigPanel,
    defaultConfig: defaultCommunityConfig,
    icon: MessageSquare,
    config: {
      id: "community",
      name: "커뮤니티형",
      description: "커뮤니티 게시판 레이아웃",
      thumbnail: "/templates/community-thumb.png",
      presets: [],
      defaultConfig: defaultCommunityConfig,
    } as TemplateConfig,
  },
} as const satisfies Record<string, TemplateRegistryItem>;

// 템플릿 목록 조회
export const getTemplateList = () => {
  return Object.entries(templateRegistry).map(([id, template]) => ({
    id,
    name: template.config.name,
    description: template.config.description,
    thumbnail: template.config.thumbnail,
  }));
};

// 특정 템플릿 조회
export const getTemplate = (id: string) => {
  return templateRegistry[id as keyof typeof templateRegistry];
};
