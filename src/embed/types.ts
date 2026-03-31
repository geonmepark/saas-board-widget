/**
 * SDK 타입 정의
 */

export interface WidgetConfig {
  widgetCode: string;
  kit?: string;
  clientId: string;
}

export interface ResizeMessage {
  type: "sellkit-resize";
  height: number;
}

export interface ModalOpenMessage {
  type: "modal-open";
  modalId: string;
}

export interface ModalCloseMessage {
  type: "modal-close";
  modalId: string;
}

export interface ModalBackdropClickMessage {
  type: "modal-backdrop-click";
  modalId: string;
}

export interface PopupOpenMessage {
  type: "OPEN_BOARD_MODAL";
  modalId: string;
  url: string;
  modalData?: Record<string, unknown>; // 추가 모달 데이터
}

export interface PopupCloseMessage {
  type: "CLOSE_BOARD_MODAL";
  modalId: string;
}

export interface ModalDataMessage {
  type: "MODAL_DATA";
  data: Record<string, unknown>;
}

export interface TokenInitMessage {
  type: "TOKEN_INIT";
  sessionToken: string;
  memberID: string | null;
  groupNo: number | null;
  encryptedMemberID: string | null;
  isAdmin: boolean;
  clientId: string;
}

export interface IframeReadyMessage {
  type: "IFRAME_READY";
}

export interface UrlChangeMessage {
  type: "SELLKIT_URL_CHANGE";
  params: Record<string, string | null>;
  path?: string;
}

export interface ScrollToTopMessage {
  type: "SCROLL_TO_TOP";
}

export type ToastVariant = "default" | "success" | "error";

export interface ShowToastMessage {
  type: "SHOW_BOARD_TOAST";
  toastId: string;
  variant: ToastVariant;
  message: string;
  duration?: number;
}

export interface HideToastMessage {
  type: "HIDE_TOAST";
  toastId: string;
}

export type WidgetMessage =
  | ResizeMessage
  | ModalOpenMessage
  | ModalCloseMessage
  | ModalBackdropClickMessage
  | PopupOpenMessage
  | PopupCloseMessage
  | TokenInitMessage
  | IframeReadyMessage
  | UrlChangeMessage
  | ScrollToTopMessage
  | ShowToastMessage
  | HideToastMessage;

export interface SdkOptions {
  baseUrl?: string;
}
