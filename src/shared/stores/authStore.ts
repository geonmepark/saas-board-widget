import { create } from "zustand";
import { setApiClientId, getApiClientId } from "../api/client";

interface AuthState {
  encryptedMemberID: string | null;
  memberID: string | null;
  groupNo: number | null;
  isAdmin: boolean;
  mallId: string | null;
  clientId: string | null;
  isInitialized: boolean;
}

interface AuthActions {
  /** SDK로부터 TOKEN_INIT 메시지를 수신하여 초기화 */
  initializeFromSDK: () => void;
  /** 수동으로 인증 정보 설정 (테스트용) */
  setAuth: (data: {
    encryptedMemberID: string | null;
    memberID: string | null;
    groupNo: number | null;
    isAdmin: boolean;
    mallId: string | null;
  }) => void;
  /** 인증 정보 초기화 */
  reset: () => void;
}

type AuthStore = AuthState & AuthActions;

const initialState: AuthState = {
  encryptedMemberID: null,
  memberID: null,
  groupNo: null,
  isAdmin: false,
  mallId: null,
  clientId: getApiClientId(),
  isInitialized: false,
};

export const useAuthStore = create<AuthStore>(set => ({
  ...initialState,

  initializeFromSDK: () => {
    // 이미 초기화되었으면 중복 실행 방지
    const currentState = useAuthStore.getState();
    if (currentState.isInitialized) {
      return;
    }

    // SDK로부터 TOKEN_INIT 메시지를 수신하는 리스너 등록
    const handleMessage = (event: MessageEvent) => {
      if (event.data.type === "TOKEN_INIT") {
        // groupNo 타입 변환: 빈 문자열 → null
        const normalizedGroupNo =
          event.data.groupNo === "" || event.data.groupNo === null
            ? null
            : Number(event.data.groupNo);

        // sessionStorage에 암호화된 회원 ID 저장 (API 인터셉터에서 사용)
        if (event.data.encryptedMemberID) {
          sessionStorage.setItem(
            "X-CAFE24-MEMBER-TOKEN",
            event.data.encryptedMemberID,
          );
        } else {
          // "[AuthStore] ⚠️ encryptedMemberID 없음 - 토큰 미저장"
          sessionStorage.removeItem("X-CAFE24-MEMBER-TOKEN");
        }

        // sessionStorage에 MALL_ID 저장 (API 인터셉터에서 사용)
        if (event.data.mallId) {
          // "[AuthStore] ✅ X-CAFE24-MALL-ID 저장 완료:"
          sessionStorage.setItem("X-CAFE24-MALL-ID", event.data.mallId);
        } else {
          // "[AuthStore] ⚠️ mallId 없음 - MALL_ID 미저장"
          sessionStorage.removeItem("X-CAFE24-MALL-ID");
        }

        // API 클라이언트에 clientId 전달 (interceptor용)
        if (event.data.clientId) {
          setApiClientId(event.data.clientId);
        }

        // Zustand store 업데이트
        set({
          encryptedMemberID: event.data.encryptedMemberID || null,
          memberID: event.data.memberID || null,
          groupNo: normalizedGroupNo,
          isAdmin: event.data.isAdmin || false,
          mallId: event.data.mallId || null,
          clientId: event.data.clientId || null,
          isInitialized: true,
        });

        // 리스너 제거 (한 번만 실행)
        window.removeEventListener("message", handleMessage);
      }
    };

    window.addEventListener("message", handleMessage);

    // SDK에 iframe 준비 완료 신호 전송 (타이밍 이슈 해결)
    window.parent.postMessage(
      {
        type: "IFRAME_READY",
      },
      "*",
    );
  },

  setAuth: data => {
    // sessionStorage에 토큰 저장
    if (data.encryptedMemberID) {
      sessionStorage.setItem("X-CAFE24-MEMBER-TOKEN", data.encryptedMemberID);
    } else {
      sessionStorage.removeItem("X-CAFE24-MEMBER-TOKEN");
    }

    // sessionStorage에 MALL_ID 저장
    if (data.mallId) {
      sessionStorage.setItem("X-CAFE24-MALL-ID", data.mallId);
    } else {
      sessionStorage.removeItem("X-CAFE24-MALL-ID");
    }

    set({
      ...data,
      isInitialized: true,
    });
  },

  reset: () => {
    sessionStorage.removeItem("X-CAFE24-MEMBER-TOKEN");
    sessionStorage.removeItem("X-CAFE24-MALL-ID");
    set(initialState);
  },
}));
