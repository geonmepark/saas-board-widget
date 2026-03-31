import { create } from "zustand";
import type {
  WebWidgetConfigResponse,
  Widget,
} from "@/features/widget";
import type { Board } from "@/features/board";

/**
 * Widget Config Store State 인터페이스
 *
 * 위젯 설정 데이터를 widgetUID별로 저장하는 상태 구조
 */
interface WidgetConfigState {
  /** widgetUID를 key로 하는 config 저장소 (여러 위젯을 동시에 관리 가능) */
  configs: Record<string, WebWidgetConfigResponse>;
}

/**
 * Widget Config Store Actions 인터페이스
 *
 * 위젯 설정 데이터를 조회/설정/삭제하는 액션 메서드
 */
interface WidgetConfigActions {
  /**
   * 특정 위젯의 config 설정
   * @param widgetUID - 위젯 고유 ID
   * @param config - 저장할 위젯 설정 데이터 (boardConfig + widgetConfig)
   */
  setConfig: (widgetUID: string, config: WebWidgetConfigResponse) => void;

  /**
   * 특정 위젯의 boardUID 조회
   * @param widgetUID - 위젯 고유 ID
   * @returns boardUID 문자열 또는 null
   */
  getBoardUID: (widgetUID: string) => string | null;

  /**
   * 특정 위젯의 boardConfig 조회 (권한, 첨부파일, 댓글 등 게시판 설정)
   * @param widgetUID - 위젯 고유 ID
   * @returns Board 설정 객체 또는 null
   */
  getBoardConfig: (widgetUID: string) => Board | null;

  /**
   * 특정 위젯의 widgetConfig 조회 (템플릿, 레이아웃 등 위젯 설정)
   * @param widgetUID - 위젯 고유 ID
   * @returns Widget 설정 객체 또는 null
   */
  getWidgetConfig: (widgetUID: string) => Widget | null;

  /**
   * 특정 위젯의 templateId 조회 (list, gallery, table 등)
   * @param widgetUID - 위젯 고유 ID
   * @returns 템플릿 ID 문자열 또는 null
   */
  getTemplateId: (widgetUID: string) => string | null;

  /**
   * 특정 위젯의 전체 config 조회
   * @param widgetUID - 위젯 고유 ID
   * @returns 전체 설정 객체 또는 null
   */
  getConfig: (widgetUID: string) => WebWidgetConfigResponse | null;

  /**
   * 특정 위젯의 config 삭제 (메모리 정리용)
   * @param widgetUID - 위젯 고유 ID
   */
  clearConfig: (widgetUID: string) => void;

  /**
   * 전체 store 초기화 (모든 위젯 설정 삭제)
   */
  reset: () => void;
}

type WidgetConfigStore = WidgetConfigState & WidgetConfigActions;

const initialState: WidgetConfigState = {
  configs: {},
};

/**
 * Widget Config Zustand Store
 *
 * 위젯 설정 데이터를 전역 상태로 관리하는 store
 *
 * 사용 방법:
 * ```typescript
 * // 1. 특정 데이터만 구독 (리렌더링 최적화)
 * const boardUID = useWidgetConfigStore(state => state.getBoardUID(widgetUID));
 *
 * // 2. 여러 데이터 구독
 * const { getBoardConfig, getWidgetConfig } = useWidgetConfigStore();
 *
 * // 3. 컴포넌트 외부에서 사용
 * useWidgetConfigStore.getState().setConfig(widgetUID, config);
 * ```
 *
 * 특징:
 * - React Query와 연동하여 자동으로 데이터 동기화
 * - widgetUID별로 독립적인 config 저장 (다중 위젯 지원)
 * - Selector 패턴으로 불필요한 리렌더링 방지
 * - authStore와 동일한 패턴으로 일관성 유지
 */
export const useWidgetConfigStore = create<WidgetConfigStore>((set, get) => ({
  ...initialState,

  // ==================
  // Actions
  // ==================

  setConfig: (widgetUID, config) => {
    set(state => ({
      configs: {
        ...state.configs,
        [widgetUID]: config,
      },
    }));
  },

  // ==================
  // Getters (Selectors)
  // ==================

  getBoardUID: widgetUID => {
    const config = get().configs[widgetUID];
    return config?.boardConfig?.boardUID?.toString() || null;
  },

  getBoardConfig: widgetUID => {
    const config = get().configs[widgetUID];
    return config?.boardConfig || null;
  },

  getWidgetConfig: widgetUID => {
    const config = get().configs[widgetUID];
    return config?.widgetConfig || null;
  },

  getTemplateId: widgetUID => {
    const config = get().configs[widgetUID];
    return config?.widgetConfig?.templateId || null;
  },

  getConfig: widgetUID => {
    return get().configs[widgetUID] || null;
  },

  // ==================
  // Cleanup
  // ==================

  clearConfig: widgetUID => {
    set(state => {
      const { [widgetUID]: _, ...rest } = state.configs;
      return { configs: rest };
    });
  },

  reset: () => {
    set(initialState);
  },
}));
