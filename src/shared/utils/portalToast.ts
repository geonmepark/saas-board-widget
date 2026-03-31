/**
 * portalToast - 부모 window에 Toast를 표시하는 유틸리티 함수
 *
 * iframe 환경에서 부모 window로 Toast를 포탈시켜 항상 보이도록 합니다.
 * 기존 react-hot-toast와 함께 사용할 수 있으며, 선택적으로 사용 가능합니다.
 *
 * ## 사용법
 * ```typescript
 * import { portalToast } from "@/shared/utils/portalToast";
 *
 * // 기본 메시지
 * portalToast("제출이 완료되었습니다.");
 *
 * // 성공 메시지
 * portalToast("저장되었습니다.");
 *
 * // 에러 메시지
 * portalToast("오류가 발생했습니다.");
 *
 * // 커스텀 duration
 * portalToast("3초 후 사라집니다", { duration: 3000 });
 * ```
 *
 * ## 기존 toast와 함께 사용
 * ```typescript
 * import toast from "react-hot-toast"; // 기존 toast (iframe 내부용)
 * import { portalToast } from "@/shared/utils/portalToast"; // 부모 window용
 *
 * // iframe 내부에만 표시
 * toast("내부 메시지");
 *
 * // 부모 window에 표시 (iframe 하단에서도 보임)
 * portalToast("외부 메시지");
 * ```
 */

import type { ShowToastMessage, ToastVariant } from "@/embed/types";

/**
 * Toast ID 생성 함수
 */
const generateToastId = (): string => {
  return `toast-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

/**
 * Toast 옵션
 */
interface ToastOptions {
  duration?: number; // 표시 시간 (ms, 기본값: 4000)
}

/**
 * Toast 메시지를 부모 window로 전송
 */
const showPortalToast = (
  variant: ToastVariant,
  message: string,
  options?: ToastOptions,
): string => {
  const toastId = generateToastId();
  const duration = options?.duration ?? 4000;

  try {
    const toastMessage: ShowToastMessage = {
      type: "SHOW_BOARD_TOAST",
      toastId,
      variant,
      message,
      duration,
    };

    // 부모 window에 메시지 전송
    if (window.parent !== window) {
      window.parent.postMessage(toastMessage, "*");
    }
  } catch (error) {
    console.error("[portalToast] Failed to show toast:", error);
  }

  return toastId;
};

/**
 * 기본 Toast 함수
 */
interface PortalToastFunction {
  (message: string, options?: ToastOptions): string;
  success: (message: string, options?: ToastOptions) => string;
  error: (message: string, options?: ToastOptions) => string;
}

/**
 * 기본 Toast
 */
const portalToast = ((message: string, options?: ToastOptions): string => {
  return showPortalToast("default", message, options);
}) as PortalToastFunction;

/**
 * Success Toast
 */
portalToast.success = (message: string, options?: ToastOptions): string => {
  return showPortalToast("success", message, options);
};

/**
 * Error Toast
 */
portalToast.error = (message: string, options?: ToastOptions): string => {
  return showPortalToast("error", message, options);
};

export { portalToast };
