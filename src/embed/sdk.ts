/**
 * Sellkit Widget SDK
 * 외부 도메인에 임베드되는 위젯 스크립트
 */

import type {
  SdkOptions,
  ResizeMessage,
  ModalOpenMessage,
  ModalCloseMessage,
  ModalBackdropClickMessage,
  PopupOpenMessage,
  PopupCloseMessage,
  UrlChangeMessage,
  ShowToastMessage,
  HideToastMessage,
} from "./types";
import { publicClient } from "../shared/api/client";

// 카페24 API 타입 정의
interface Cafe24ApiResponse {
  member_id: string | null;
}

// 카페24 회원 상세 정보
interface Cafe24CustomerInfo {
  birthday: string; // "F" 또는 생일 값
  email: string;
  group_name: string;
  group_no: number;
  member_id: string;
  name: string;
  nick_name: string;
  phone: string;
  additional_information?: Array<{
    key: string;
    name: string;
    value: string;
  }>;
  authentication_method?: string;
  created_date?: string;
}

interface Cafe24CustomerInfoResponse {
  customer: Cafe24CustomerInfo;
}

interface Cafe24CustomerInfoError {
  error: {
    code: number;
    message: string;
  };
}

interface Cafe24API {
  MALL_ID?: string; // 카페24 쇼핑몰 ID (API 호출 시 필요)
  getEncryptedMemberId: (
    clientId: string,
    callback: (error: Error | null, response?: Cafe24ApiResponse) => void,
  ) => void;
  getCustomerInfo: (
    callback: (
      error: Error | null,
      response?: Cafe24CustomerInfoResponse | Cafe24CustomerInfoError,
    ) => void,
  ) => void;
}

// 카페24 비동기 메서드 상태 타입
interface CappAsyncMethods {
  STATUS?: string;
  member?: {
    __sHMemberId?: string; // 해시된 회원 ID
    __sMemberId?: string; // 실제 회원 ID
    __sGroupNo?: number; // 회원 등급 번호
    __sGroupName?: string; // 회원 등급명
    __sName?: string; // 회원 이름
    __sEncryptedString?: string; // 사용하지 않음
  } | null;
}

declare global {
  interface Window {
    CAFE24API?: Cafe24API;
    CAPP_ASYNC_METHODS?: CappAsyncMethods;
  }
}

class SellkitWidgetSDK {
  /** 내부 클라이언트 설정 (구독 검증 스킵 대상) */
  private static readonly INTERNAL_CLIENT_CONFIG: Record<
    string,
    {
      appClientId: string;
      allowedHosts: string;
    }
  > = {
    tirepro: {
      appClientId: import.meta.env.VITE_CAFE24_TIREPRO_APP_CLIENT_ID || "",
      allowedHosts: import.meta.env.VITE_TIREPRO_ALLOWED_HOSTS || "",
    },
    kts: {
      appClientId: import.meta.env.VITE_CAFE24_KTS_APP_CLIENT_ID || "",
      allowedHosts: import.meta.env.VITE_KTS_ALLOWED_HOSTS || "",
    },
  };

  private clientId: string;

  private baseUrl: string;

  private memberID: string | null = null;

  private encryptedMemberID: string | null = null;

  private groupNo: number | null = null;

  private isAdmin: boolean = false;

  private mallId: string | null = null;

  // 각 위젯의 sessionToken을 관리
  private sessionTokenMap: Map<string, string> = new Map();

  // 모달 백드롭 요소
  private modalBackdrop: HTMLDivElement | null = null;

  // 현재 열린 모달 ID
  private activeModalId: string | null = null;

  // 팝업 iframe 요소
  private popupIframe: HTMLIFrameElement | null = null;

  // body overflow 이전 값 (스크롤 복원용)
  private prevBodyOverflow: string | null = null;

  // 현재 팝업 모달 데이터
  private currentPopupModalData: Record<string, unknown> | null = null;

  // Toast 컨테이너 요소
  private toastContainer: HTMLDivElement | null = null;

  // 현재 활성화된 Toast ID 맵 (중복 방지)
  private activeToasts: Map<string, HTMLDivElement> = new Map();

  // IFRAME_READY가 토큰보다 먼저 도착한 경우 대기 중인 iframe
  private pendingIframeReadyMap: Map<string, HTMLIFrameElement> = new Map();

  // 위젯 iframe 참조 캐시 (querySelectorAll 반복 호출 제거)
  private iframeMap: Map<string, HTMLIFrameElement> = new Map();

  // ============================================================
  // 생성자 & 정적 메서드
  // ============================================================

  constructor(options: SdkOptions = {}) {
    this.baseUrl =
      options.baseUrl ||
      import.meta.env.VITE_WIDGET_BASE_URL ||
      "https://kumho-widget.entwiz.com";
    this.clientId = SellkitWidgetSDK.getClientIdFromScript();
    // console.log(`[Sellkit Board SDK] clientId: "${this.clientId}"`);
    this.init();
  }

  /**
   * 스크립트 태그에서 client-id 추출
   */
  private static getClientIdFromScript(): string {
    const script = document.currentScript as HTMLScriptElement | null;

    if (script) {
      const clientId = script.getAttribute("data-client-id");
      if (clientId) return clientId.toLowerCase();
    }

    // currentScript가 없는 경우 (defer/async) 모든 스크립트 검색
    const scripts = document.querySelectorAll("script[data-client-id]");
    if (scripts.length > 0) {
      return (scripts[0].getAttribute("data-client-id") || "").toLowerCase();
    }

    return "";
  }

  /**
   * 허용된 origin인지 검증 (VITE_WIDGET_BASE_URL 기반)
   */
  private isAllowedOrigin(origin: string): boolean {
    try {
      const viewerOrigin = new URL(this.baseUrl).origin;
      return origin === viewerOrigin;
    } catch {
      return false;
    }
  }

  // ============================================================
  // 초기화
  // ============================================================

  /**
   * Cafe24 CAPP_ASYNC_METHODS 준비 대기
   *
   * Cafe24의 비동기 메서드들이 준비될 때까지 대기합니다.
   * CAPP_ASYNC_METHODS.STATUS가 'complete'가 되어야 회원 정보에 접근할 수 있습니다.
   *
   * @param maxWaitMs 최대 대기 시간 (기본값: 5000ms)
   * @returns CAPP_ASYNC_METHODS 준비 완료 여부 (false면 사이트 오류)
   */
  private async waitForCafe24Ready(
    maxWaitMs: number = 5000,
  ): Promise<boolean> {
    // 1단계: CAPP_ASYNC_METHODS 존재 여부 체크
    if (typeof window.CAPP_ASYNC_METHODS === "undefined") {
      console.error(
        "[Sellkit Board SDK] CAPP_ASYNC_METHODS가 정의되지 않았습니다.",
      );
      return false;
    }

    // 2단계: STATUS === 'complete' 대기 (지수 백오프)
    let elapsed = 0;
    let delay = 10; // 시작 간격: 10ms
    const maxDelay = 200; // 최대 간격: 200ms

    while (elapsed < maxWaitMs) {
      if (window.CAPP_ASYNC_METHODS?.STATUS === "complete") {
        return true;
      }
      // 남은 시간보다 delay가 크면 남은 시간만큼만 대기
      const actualDelay = Math.min(delay, maxWaitMs - elapsed);
      // eslint-disable-next-line no-await-in-loop
      await new Promise(resolve => {
        setTimeout(resolve, actualDelay);
      });
      elapsed += actualDelay;
      delay = Math.min(delay * 1.5, maxDelay); // 1.5배씩 증가, 200ms 상한
    }

    // 타임아웃 시에도 진행 (비회원일 가능성)
    return true;
  }

  /**
   * 사이트 오류 상태 표시
   * CAPP_ASYNC_METHODS가 없을 때 모든 위젯 컨테이너에 에러 메시지를 표시합니다.
   */
  private showErrorState(): void {
    console.error(
      "[Sellkit Board SDK] 사이트 오류로 인해 위젯을 표시할 수 없습니다.",
    );

    // DOM이 준비될 때까지 대기
    const showError = () => {
      const containers = document.querySelectorAll(
        '.sellkit-widget[data-iframe-container][data-kit="BOARD_KIT"]',
      );

      if (containers.length === 0) {
        // "[Sellkit Board SDK] 위젯 컨테이너를 찾을 수 없습니다."
        return;
      }

      containers.forEach(container => {
        // 컨테이너 내용 초기화
        // eslint-disable-next-line no-param-reassign
        container.innerHTML = "";

        // 에러 컨테이너 생성
        const errorContainer = document.createElement("div");
        errorContainer.style.cssText = `
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 300px;
          background-color: #f8f9fa;
          width: 100%;
        `;

        // 에러 메시지 박스
        const errorMessage = document.createElement("div");
        errorMessage.style.cssText = `
          text-align: center;
          padding: 4rem 2rem;
        `;

        errorMessage.innerHTML = `
          <h3 style="font-size: 2rem; font-weight: 600; color: #333; margin-bottom: 1rem;">
            정보 로딩 중 오류가 발생했습니다
          </h3>
          <p style="font-size: 1.4rem; color: #666; line-height: 1.5;">
            페이지를 새로고침해주세요
          </p>
        `;

        errorContainer.appendChild(errorMessage);
        container.appendChild(errorContainer);
      });
    };

    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", showError);
    } else {
      showError();
    }
  }

  /**
   * SDK 초기화
   */
  private async init(): Promise<void> {
    if (!this.clientId) {
      // console.warn(
      //   "[Sellkit Board SDK] data-client-id 속성이 없습니다. 개발 모드로 진행합니다.",
      // );
      this.initAfterAuth();
      return;
    }

    // CAPP_ASYNC_METHODS 준비 대기
    const isReady = await this.waitForCafe24Ready();

    if (!isReady) {
      this.showErrorState();
      return;
    }

    // 카페24 API 체크
    if (typeof window.CAFE24API?.getEncryptedMemberId !== "function") {
      // console.warn(
      //   "[Sellkit Board SDK] CAFE24API가 없습니다. 게스트 모드로 진행합니다.",
      // );
      this.memberID = null;
      this.encryptedMemberID = null;
      this.groupNo = null;
      this.isAdmin = false;
      this.mallId = null;
      this.initAfterAuth();
      return;
    }

    // 카페24 MALL_ID 획득
    if (window.CAFE24API.MALL_ID) {
      this.mallId = window.CAFE24API.MALL_ID;
    } else {
      this.mallId = null;
    }

    // 1. 암호화된 member_id 획득 (JWT 토큰, 보안용)
    const internalConfig =
      SellkitWidgetSDK.INTERNAL_CLIENT_CONFIG[this.clientId];
    const appClientId = internalConfig?.appClientId || "";
    window.CAFE24API.getEncryptedMemberId(appClientId, (err, res) => {
      if (err || !res?.member_id) {
        this.encryptedMemberID = null;
      } else {
        this.encryptedMemberID = res.member_id;
      }

      // 2. CAPP_ASYNC_METHODS.member에서 회원 정보 직접 추출
      const member = window.CAPP_ASYNC_METHODS?.member;

      if (member) {
        /* eslint-disable no-underscore-dangle */
        this.memberID = member.__sMemberId || null;
        this.groupNo = member.__sGroupNo || null;
        // 관리자 체크: name 또는 group_name이 "관리자"인 경우
        this.isAdmin =
          member.__sGroupName === "관리자" || member.__sName === "관리자";
        /* eslint-enable no-underscore-dangle */
      } else {
        // 비회원 (member가 null)
        this.memberID = null;
        this.groupNo = null;
        this.isAdmin = false;
      }

      // 위젯 렌더링 시작
      this.initAfterAuth();
    });
  }

  /**
   * 인증 후 초기화
   */
  private initAfterAuth(): void {
    // DOM이 준비되면 위젯 렌더링
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => {
        this.renderAllWidgets();
      });
    } else {
      this.renderAllWidgets();
    }

    // iframe 높이 자동 조절 및 토큰 관리를 위한 메시지 리스너
    this.setupMessageListener();

    // 브라우저 뒤로가기/앞으로가기 시 iframe 동기화
    this.setupPopstateHandler();
  }

  // ============================================================
  // 위젯 생성 & 관리
  // ============================================================

  /**
   * 페이지 내 모든 위젯 컨테이너를 찾아서 렌더링
   */
  private renderAllWidgets(): void {
    const containers = document.querySelectorAll(
      '.sellkit-widget[data-iframe-container][data-kit="BOARD_KIT"]',
    );

    if (containers.length === 0) {
      return;
    }

    containers.forEach(container => {
      this.createWidget(container as HTMLElement);
    });
  }

  /**
   * 개별 위젯 생성 (비동기)
   */
  private async createWidget(containerElement: HTMLElement): Promise<void> {
    const widgetId = containerElement.getAttribute("data-widget-id");
    const kit = containerElement.getAttribute("data-kit");

    if (!widgetId) {
      console.error(
        "[Sellkit Board SDK] data-widget-id 속성이 필요합니다.",
        containerElement,
      );
      return;
    }

    if (!kit) {
      console.error(
        "[Sellkit Board SDK] data-kit 속성이 필요합니다.",
        containerElement,
      );
      return;
    }

    // iframe URL 생성
    const iframeUrl = this.buildIframeUrl(widgetId);

    // iframe을 먼저 생성하여 로딩 시작 (토큰 검증과 병렬)
    const iframe = SellkitWidgetSDK.createIframeElement(iframeUrl, widgetId);
    SellkitWidgetSDK.replaceContainerContent(containerElement, iframe);
    this.iframeMap.set(widgetId, iframe);

    // 토큰 검증을 병렬로 수행 (iframe 로딩을 차단하지 않음)
    try {
      const sessionToken = await this.validateAndGetToken(kit);
      this.sessionTokenMap.set(widgetId, sessionToken);

      // 토큰 획득 성공 → pending iframe이 있으면 즉시 전송
      if (this.pendingIframeReadyMap.has(widgetId)) {
        const pendingIframe = this.pendingIframeReadyMap.get(widgetId)!;
        this.sendTokenToIframe(pendingIframe, widgetId);
        this.pendingIframeReadyMap.delete(widgetId);
      }
    } catch (error) {
      console.error(`[Sellkit Board SDK] 검증 실패: ${widgetId}`, error);
      // 검증 실패 시 pendingIframeReadyMap 정리 (영원히 stuck 방지)
      this.pendingIframeReadyMap.delete(widgetId);
    }
  }

  /**
   * iframe URL 생성 (부모 URL의 sellkit- 파라미터 반영)
   */
  private buildIframeUrl(widgetId: string): string {
    // 부모 URL에서 sellkit- 접두사 파라미터 추출
    const parentParams = new URLSearchParams(window.location.search);
    const iframeParams = new URLSearchParams();
    let pathParam: string | null = null;

    parentParams.forEach((value, key) => {
      if (key.startsWith("sellkit-")) {
        const cleanKey = key.replace("sellkit-", "");

        // path 파라미터는 별도로 저장 (widgetId 교체 후 사용)
        if (cleanKey === "path") {
          pathParam = value;
          return;
        }

        // 완전히 디코딩될 때까지 반복 (이중/삼중 인코딩 해결)
        let decodedValue = value;
        let prevValue = "";
        while (decodedValue !== prevValue && decodedValue.includes("%")) {
          prevValue = decodedValue;
          try {
            decodedValue = decodeURIComponent(decodedValue);
          } catch (e) {
            // 디코딩 실패 시 이전 값 유지하고 중단
            // console.warn(`[SDK] 디코딩 실패: ${cleanKey}`, e);
            break;
          }
        }

        iframeParams.set(cleanKey, decodedValue);
      }
    });

    // iframe URL 생성
    let iframeUrl: string;
    if (pathParam) {
      // sellkit-path의 widgetId를 data-widget-id 값으로 교체
      // 예: /widget-viewer/5/post/35 → /widget-viewer/10/post/35
      const pathWithUpdatedWidgetId = (pathParam as string).replace(
        /\/widget-viewer\/\d+/,
        `/widget-viewer/${widgetId}`,
      );
      iframeUrl = `${this.baseUrl}${pathWithUpdatedWidgetId}`;
    } else {
      iframeUrl = `${this.baseUrl}/widget-viewer/${widgetId}`;
    }

    // 쿼리 파라미터 추가
    const queryString = iframeParams.toString();
    if (queryString) {
      iframeUrl += `?${queryString}`;
    }

    return iframeUrl;
  }

  /**
   * 검증 API 호출 및 sessionToken 획득
   * kumho 클라이언트: 도메인 화이트리스트 체크 후 구독 검증 스킵
   */
  private async validateAndGetToken(serviceType: string): Promise<string> {
    // 내부 클라이언트: 도메인 화이트리스트 체크 후 구독 검증 스킵
    const internalConfig =
      SellkitWidgetSDK.INTERNAL_CLIENT_CONFIG[this.clientId];
    if (internalConfig) {
      const allowedHosts = internalConfig.allowedHosts
        .split(",")
        .map(h => h.trim());
      const currentOrigin = window.location.origin;

      if (allowedHosts.includes(currentOrigin)) {
        return `${this.clientId}-session-token`;
      }

      console.error(
        `[Sellkit SDK] ${this.clientId} 모드 - 허용되지 않은 도메인: ${currentOrigin}`,
      );
      throw new Error(
        `허용되지 않은 도메인에서 위젯을 호출했습니다: ${currentOrigin}`,
      );
    }

    // 그 외 clientId: 기존 구독 검증 API 호출
    const response = await publicClient.get("/service-subscriptions/check", {
      params: {
        clientId: this.clientId,
        serviceType,
      },
      headers: {
        "X-CAFE24-MEMBER-TOKEN": this.encryptedMemberID || "",
      },
    });

    const sessionToken = response.data?.data?.sessionToken;

    if (!sessionToken) {
      throw new Error("sessionToken이 응답에 없습니다.");
    }

    return sessionToken;
  }

  /**
   * iframe에 토큰 전달
   *
   * TOKEN_INIT 전송 전 회원 정보 일관성 검증:
   * - encryptedMemberID는 있는데 memberID가 null인 경우 경고
   * - 이는 Cafe24 getCustomerInfo API가 실패했지만 getEncryptedMemberId는 성공한 비정상 상태
   */
  private sendTokenToIframe(iframe: HTMLIFrameElement, widgetId: string): void {
    const sessionToken = this.sessionTokenMap.get(widgetId);

    if (!sessionToken) {
      // console.warn(`[Sellkit Board SDK] Token이 없습니다: ${widgetId}`);
      return;
    }

    iframe.contentWindow?.postMessage(
      {
        type: "TOKEN_INIT",
        sessionToken,
        memberID: this.memberID,
        groupNo: this.groupNo,
        encryptedMemberID: this.encryptedMemberID,
        isAdmin: this.isAdmin,
        mallId: this.mallId,
        clientId: this.clientId,
      },
      this.baseUrl,
    );

    // "[Sellkit Board SDK] TOKEN_INIT 전송 완료:"
  }

  /**
   * 팝업 iframe에 토큰 전달
   *
   * TOKEN_INIT 전송 전 회원 정보 일관성 검증:
   * - encryptedMemberID는 있는데 memberID가 null인 경우 경고
   * - 이는 Cafe24 getCustomerInfo API가 실패했지만 getEncryptedMemberId는 성공한 비정상 상태
   */
  private sendTokenToPopupIframe(iframe: HTMLIFrameElement): void {
    // 팝업 URL에서 widgetId 추출 (/modal/post-create/6 또는 /modal/:modalType/6/:resourceUID)
    const url = iframe.src;
    const match = url.match(/\/modal\/[^/]+\/([^/?]+)/);
    const widgetId = match ? match[1] : null;

    // widgetId가 있으면 해당 sessionToken 사용, 없으면 sessionStorage에서 직접 가져오기
    let sessionToken: string | null = null;

    if (widgetId) {
      sessionToken = this.sessionTokenMap.get(widgetId) || null;
    }

    // sessionTokenMap에 없으면 sessionStorage에서 직접 가져오기
    if (!sessionToken) {
      sessionToken = sessionStorage.getItem("X-CAFE24-SESSION-TOKEN");
    }
    iframe.contentWindow?.postMessage(
      {
        type: "TOKEN_INIT",
        sessionToken,
        memberID: this.memberID,
        groupNo: this.groupNo,
        encryptedMemberID: this.encryptedMemberID,
        isAdmin: this.isAdmin,
        mallId: this.mallId,
        clientId: this.clientId,
      },
      this.baseUrl,
    );

    // "[Sellkit Board SDK] 팝업 iframe에 TOKEN_INIT 전송 완료"

    // MODAL_DATA 전송 (추가 모달 데이터가 있는 경우)
    if (this.currentPopupModalData) {
      iframe.contentWindow?.postMessage(
        {
          type: "MODAL_DATA",
          data: this.currentPopupModalData,
        },
        this.baseUrl,
      );
      // "[Sellkit Board SDK] 팝업 iframe에 MODAL_DATA 전송 완료"
    }
  }

  /**
   * iframe 요소 생성
   */
  private static createIframeElement(
    url: string,
    widgetId: string,
  ): HTMLIFrameElement {
    const iframe = document.createElement("iframe");

    iframe.src = url;
    iframe.style.width = "100%";
    iframe.style.border = "none";
    iframe.style.overflow = "hidden";
    iframe.style.display = "block";
    iframe.style.height = "400px"; // 초기 높이
    iframe.setAttribute("scrolling", "no");
    iframe.setAttribute("data-widget-id", widgetId);

    return iframe;
  }

  /**
   * 컨테이너 내용 교체
   */
  private static replaceContainerContent(
    containerElement: HTMLElement,
    iframe: HTMLIFrameElement,
  ): void {
    const container = containerElement;
    container.innerHTML = "";
    container.appendChild(iframe);
  }

  /** contentWindow로 iframe 찾기 (캐시 기반) */
  private findIframeBySource(source: Window): { iframe: HTMLIFrameElement; widgetId: string } | null {
    for (const [widgetId, iframe] of this.iframeMap) {
      if (iframe.contentWindow === source) {
        return { iframe, widgetId };
      }
    }
    return null;
  }

  /** 모든 캐시된 iframe에 대해 콜백 실행 */
  private forEachIframe(callback: (iframe: HTMLIFrameElement, widgetId: string) => void): void {
    for (const [widgetId, iframe] of this.iframeMap) {
      callback(iframe, widgetId);
    }
  }

  // ============================================================
  // iframe 메시지 통신 (setupMessageListener에서 사용되는 핸들러들)
  // ============================================================

  /**
   * iframe에서 오는 메시지 리스너 설정
   * 모든 iframe 메시지 처리의 진입점
   */
  private setupMessageListener(): void {
    window.addEventListener("message", (event: MessageEvent) => {
      // 보안: 신뢰할 수 있는 도메인에서 온 메시지인지 확인
      if (!this.isAllowedOrigin(event.origin)) {
        return;
      }

      const { type } = event.data;

      // 리사이즈 메시지 처리
      if (type === "sellkit-resize") {
        SellkitWidgetSDK.handleResizeMessage(
          event as MessageEvent<ResizeMessage>,
        );
        return;
      }

      // 모달 상태 메시지 처리
      if (type === "modal-open" || type === "modal-close") {
        this.handleModalStateMessage(event);
        return;
      }

      // 팝업 열기 요청 처리
      if (type === "OPEN_BOARD_MODAL") {
        this.handlePopupOpen(event as MessageEvent<PopupOpenMessage>);
        return;
      }

      // 팝업 닫기 요청 처리
      if (type === "CLOSE_BOARD_MODAL") {
        this.handlePopupClose(event as MessageEvent<PopupCloseMessage>);
        return;
      }

      // 토큰 갱신 요청 처리
      if (type === "TOKEN_REFRESH") {
        this.handleTokenRefresh(event);
        return;
      }

      // iframe 준비 완료 신호 처리
      if (type === "IFRAME_READY") {
        this.handleIframeReady(event);
        return;
      }

      // URL 동기화 메시지 처리
      if (type === "SELLKIT_URL_CHANGE") {
        this.handleUrlChange(event as MessageEvent<UrlChangeMessage>);
        return;
      }

      // 스크롤 최상단 이동 메시지 처리
      if (type === "SCROLL_TO_TOP") {
        this.handleScrollToTop(event);
        return;
      }

      // Toast 표시 요청 처리
      if (type === "SHOW_BOARD_TOAST") {
        this.handleShowToast(event as MessageEvent<ShowToastMessage>);
        return;
      }

      // Toast 숨김 요청 처리
      if (type === "HIDE_TOAST") {
        this.handleHideToast(event as MessageEvent<HideToastMessage>);
        return;
      }

      // 데이터 변경 메시지 처리 (게시글/댓글 생성/수정/삭제)
      if (
        type === "POST_CREATED" ||
        type === "POST_UPDATED" ||
        type === "POST_DELETED" ||
        type === "COMMENT_UPDATED" ||
        type === "COMMENT_DELETED"
      ) {
        this.handleDataChangeMessage(event);
      }
    });
  }

  /**
   * 브라우저 뒤로가기/앞으로가기 핸들러 설정
   */
  private setupPopstateHandler(): void {
    window.addEventListener("popstate", () => {
      // 현재 URL에서 sellkit-* 파라미터 추출
      const url = new URL(window.location.href);
      const params: Record<string, string> = {};

      url.searchParams.forEach((value, key) => {
        if (key.startsWith("sellkit-")) {
          params[key] = value;
        }
      });

      // 모든 위젯 iframe에 부모 URL 변경 알림
      this.forEachIframe(iframe => {
        iframe.contentWindow?.postMessage(
          {
            type: "PARENT_URL_CHANGED",
            params,
          },
          this.baseUrl,
        );
      });

      // "[Sellkit Board SDK] popstate 이벤트: iframe 동기화 완료"
    });
  }

  /**
   * 리사이즈 메시지 처리
   */
  private static handleResizeMessage(event: MessageEvent<ResizeMessage>): void {
    const { height } = event.data;

    // 높이 자동 조절
    if (typeof height === "number") {
      SellkitWidgetSDK.updateIframeHeight(event.source as Window, height);
    }
  }

  /**
   * TOKEN_REFRESH 요청 처리
   */
  private async handleTokenRefresh(event: MessageEvent): Promise<void> {
    // 요청한 iframe 찾기
    // 요청한 iframe 찾기
    const found = this.findIframeBySource(event.source as Window);

    if (!found) {
      // console.warn(
      //   "[Sellkit Board SDK] TOKEN_REFRESH: iframe을 찾을 수 없습니다.",
      // );
      return;
    }

    const { iframe, widgetId } = found;

    // 기존 토큰이 있으면 그대로 전달
    const existingToken = this.sessionTokenMap.get(widgetId);
    const { contentWindow } = iframe;

    if (existingToken && contentWindow) {
      contentWindow.postMessage(
        {
          type: "TOKEN_INIT",
          sessionToken: existingToken,
          memberID: this.memberID,
          groupNo: this.groupNo,
          encryptedMemberID: this.encryptedMemberID,
          isAdmin: this.isAdmin,
          mallId: this.mallId,
          clientId: this.clientId,
        },
        this.baseUrl,
      );
      return;
    }

    // 토큰이 없으면 경고
    console.warn(
      `[Sellkit Board SDK] TOKEN_REFRESH: 저장된 토큰이 없습니다. ${widgetId}`,
    );
  }

  /**
   * iframe 준비 완료 신호 처리
   */
  private handleIframeReady(event: MessageEvent): void {
    // 1. 일반 위젯 iframe 찾기
    // 1. 일반 위젯 iframe 찾기 (캐시 기반)
    const found = this.findIframeBySource(event.source as Window);
    const targetIframe = found?.iframe ?? null;
    const widgetId = found?.widgetId ?? "";


    // 2. 팝업 iframe도 확인
    if (!targetIframe) {
      const popupIframe = document.getElementById(
        "sellkit-board-popup",
      ) as HTMLIFrameElement;
      if (popupIframe && popupIframe.contentWindow === event.source) {
        // "[Sellkit Board SDK] 팝업 iframe 준비 완료 신호 수신"
        this.sendTokenToPopupIframe(popupIframe);
        return;
      }
    }

    // 3. 일반 위젯 iframe 처리
    if (!targetIframe || !widgetId) {
      // console.warn(
      //   "[Sellkit Board SDK] IFRAME_READY: iframe을 찾을 수 없습니다.",
      // );
      return;
    }

    // "[Sellkit Board SDK] iframe 준비 완료 신호 수신:"

    // 토큰이 이미 준비됐으면 즉시 전송, 아직이면 pending 등록
    const sessionToken = this.sessionTokenMap.get(widgetId);
    if (sessionToken) {
      // 토큰이 이미 준비됨 -> 즉시 전송
      this.sendTokenToIframe(targetIframe, widgetId);
    } else {
      // 토큰이 아직 준비되지 않음 -> 대기 등록
      this.pendingIframeReadyMap.set(widgetId, targetIframe);
    }

  }

  /**
   * 모달 상태 메시지 처리
   */
  private handleModalStateMessage(event: MessageEvent): void {
    const { type, modalId } = event.data as
      | ModalOpenMessage
      | ModalCloseMessage;

    if (type === "modal-open") {
      this.showModalBackdrop(modalId);
    } else if (type === "modal-close") {
      this.hideModalBackdrop();
    }
  }

  /**
   * 팝업 열기 메시지 처리
   */
  private handlePopupOpen(event: MessageEvent<PopupOpenMessage>): void {
    const { modalId, url, modalData } = event.data;
    // "[Sellkit Board SDK] 팝업 열기 요청:"

    // 모달 데이터 저장
    this.currentPopupModalData = modalData || null;

    this.createPopupIframe(url, modalId);
  }

  /**
   * 팝업 닫기 메시지 처리
   */
  private handlePopupClose(_event: MessageEvent<PopupCloseMessage>): void {
    // "[Sellkit Board SDK] 팝업 닫기 요청:"

    // 모달 데이터 초기화
    this.currentPopupModalData = null;

    this.closePopupIframe();
  }

  /**
   * URL 변경 메시지 처리
   * iframe 내부의 URL 상태를 부모 페이지 URL에 동기화
   */
  private handleUrlChange(event: MessageEvent<UrlChangeMessage>): void {
    const { params, path } = event.data;

    try {
      const url = new URL(window.location.href);

      // 기존 sellkit- 접두사 파라미터 제거
      const keysToDelete: string[] = [];
      url.searchParams.forEach((_, key) => {
        if (key.startsWith("sellkit-")) {
          keysToDelete.push(key);
        }
      });
      keysToDelete.forEach(key => url.searchParams.delete(key));

      // 새로운 파라미터를 sellkit- 접두사와 함께 추가
      Object.entries(params).forEach(([key, value]) => {
        if (value !== null && value !== "") {
          url.searchParams.set(`sellkit-${key}`, value);
        }
      });

      // path 파라미터 추가 (경로 정보가 있는 경우)
      if (path) {
        url.searchParams.set("sellkit-path", path);
      }

      // 브라우저 URL 업데이트 (페이지 리로드 없이)
      // replaceState 사용으로 히스토리 중복 방지
      window.history.replaceState(null, "", url.toString());
    } catch (error) {
      console.error("[Sellkit Board SDK] URL 동기화 실패:", error);
    }
  }

  /**
   * 스크롤 최상단 이동 메시지 처리
   * iframe을 요청한 위젯 iframe의 위치로 스크롤 (200px 오프셋 적용)
   */
  private handleScrollToTop(event: MessageEvent): void {
    // 요청한 iframe 찾기 (캐시 기반)
    const found = this.findIframeBySource(event.source as Window);
    if (!found) return;

    const { iframe } = found;

    // iframe의 현재 위치 계산
    const rect = iframe.getBoundingClientRect();
    const scrollTop =
      window.pageYOffset || document.documentElement.scrollTop;

    // iframe 상단 절대 위치
    const iframeTop = rect.top + scrollTop;

    // 200px 오프셋 적용 (단, 0 미만이 되지 않도록)
    const targetPosition = Math.max(0, iframeTop - 200);

    // 부드럽게 스크롤
    window.scrollTo({
      top: targetPosition,
      behavior: "smooth",
    });
  }
  /**
   * 데이터 변경 메시지 처리 (게시글/댓글 생성/수정/삭제)
   * 팝업 모달 iframe에서 발생한 데이터 변경 이벤트를 모든 위젯 iframe에 전달
   */
  private handleDataChangeMessage(event: MessageEvent): void {
    const { type, boardUID, postUID, commentUID } = event.data;

    // 모든 위젯 iframe에 메시지 전달 (쿼리 무효화 트리거)
    this.forEachIframe(iframe => {
      iframe.contentWindow?.postMessage(
        {
          type,
          boardUID,
          postUID,
          commentUID,
        },
        this.baseUrl,
      );
    });
  }

  /**
   * iframe 높이 업데이트
   */
  private static updateIframeHeight(source: Window, height: number): void {
    const iframes = document.querySelectorAll("iframe[data-widget-id]");

    iframes.forEach(iframeElement => {
      const iframe = iframeElement as HTMLIFrameElement;
      if (iframe.contentWindow === source) {
        const targetIframe = iframe;
        targetIframe.style.height = `${height}px`;
      }
    });
  }

  // ============================================================
  // 모달 관리
  // ============================================================

  /**
   * 모달 백드롭 설정
   */
  private setupModalBackdrop(): void {
    // 백드롭 요소 생성
    const backdrop = document.createElement("div");
    backdrop.id = "sellkit-modal-backdrop";
    backdrop.style.position = "fixed";
    backdrop.style.top = "0";
    backdrop.style.left = "0";
    backdrop.style.right = "0";
    backdrop.style.bottom = "0";
    backdrop.style.backgroundColor = "rgba(0, 0, 0, 0.5)";
    backdrop.style.zIndex = "9998";
    backdrop.style.display = "none";
    backdrop.style.transition = "opacity 0.2s ease-in-out";
    backdrop.style.opacity = "0";

    // 백드롭 클릭 시 iframe으로 닫기 메시지 전송
    backdrop.addEventListener("click", () => {
      if (this.activeModalId) {
        this.sendBackdropClickToIframe(this.activeModalId);
      }
    });

    document.body.appendChild(backdrop);
    this.modalBackdrop = backdrop;
  }

  /**
   * 백드롭 클릭 메시지를 iframe으로 전송
   */
  private sendBackdropClickToIframe(modalId: string): void {
    this.forEachIframe(iframe => {
      iframe.contentWindow?.postMessage(
        {
          type: "modal-backdrop-click",
          modalId,
        } as ModalBackdropClickMessage,
        this.baseUrl,
      );
    });
  }

  /**
   * 모달 백드롭 표시
   */
  private showModalBackdrop(modalId: string): void {
    if (!this.modalBackdrop) {
      this.setupModalBackdrop();
    }
    if (!this.modalBackdrop) return;

    this.activeModalId = modalId;
    this.modalBackdrop.style.display = "block";

    // iframe의 z-index를 백드롭보다 높게 설정
    this.forEachIframe(iframe => {
      iframe.style.position = "relative";
      iframe.style.zIndex = "99999";
    });

    // 애니메이션을 위해 약간의 딜레이 후 opacity 변경
    setTimeout(() => {
      if (this.modalBackdrop) {
        this.modalBackdrop.style.opacity = "1";
      }
    }, 10);
  }

  /**
   * 모달 백드롭 숨김
   */
  private hideModalBackdrop(): void {
    if (!this.modalBackdrop) return;

    this.modalBackdrop.style.opacity = "0";

    setTimeout(() => {
      if (this.modalBackdrop) {
        this.modalBackdrop.style.display = "none";
      }
    }, 200);

    this.activeModalId = null;
  }

  // ============================================================
  // 팝업 iframe 관리
  // ============================================================

  /**
   * 팝업 iframe 생성 및 표시
   */
  private createPopupIframe(url: string, modalId: string): void {
    // 기존 팝업 제거
    this.closePopupIframe();

    // body 스크롤 비활성화
    this.prevBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // 팝업 iframe 생성
    const popupIframe = document.createElement("iframe");
    popupIframe.id = "sellkit-board-popup";
    popupIframe.src = url;
    popupIframe.setAttribute("data-modal-id", modalId);

    Object.assign(popupIframe.style, {
      position: "fixed",
      top: "0",
      left: "0",
      width: "100vw",
      height: "100dvh",
      border: "none",
      zIndex: "99999",
      background: "transparent",
    });

    document.body.appendChild(popupIframe);
    this.popupIframe = popupIframe;
  }

  /**
   * 팝업 iframe 제거
   */
  private closePopupIframe(): void {
    // 팝업 iframe 제거
    if (this.popupIframe) {
      this.popupIframe.remove();
      this.popupIframe = null;
    }

    // ID로도 제거 (중복 방지)
    document.getElementById("sellkit-board-popup")?.remove();

    // body 스크롤 복원
    if (this.prevBodyOverflow !== null) {
      document.body.style.overflow = this.prevBodyOverflow;
      this.prevBodyOverflow = null;
    }
  }

  // ============================================================
  // Toast 관리
  // ============================================================

  /**
   * Toast 컨테이너 설정
   * 부모 window에 Toast를 표시할 컨테이너를 생성합니다.
   */
  private setupToastContainer(): void {
    const container = document.createElement("div");
    container.id = "SKBOARD_TOAST_CONTAINER";

    // 스타일 설정 (top-center 위치)
    Object.assign(container.style, {
      position: "fixed",
      top: "20px",
      left: "50%",
      transform: "translateX(-50%)",
      zIndex: "10000",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: "10px",
      pointerEvents: "none", // 하위 Toast만 클릭 가능
    });

    document.body.appendChild(container);
    this.toastContainer = container;
  }

  /**
   * Toast DOM 요소 생성
   * App.tsx의 Toaster 스타일을 복제합니다.
   */
  private createToastElement(
    // variant: "default" | "success" | "error",
    message: string,
  ): HTMLDivElement {
    const toast = document.createElement("div");

    // 기본 스타일 (App.tsx Toaster 스타일 복제)
    Object.assign(toast.style, {
      color: "#fff",
      fontWeight: "bold",
      fontSize: "14px", // 1.4rem → 14px (부모 페이지 영향 최소화)
      borderRadius: "6px", // 0.6rem → 6px
      boxShadow: "0 10px 100px 0 rgba(0, 0, 0, 0.1)",
      background: "rgba(34, 34, 34, 0.8)",
      lineHeight: "18px", // 1.8rem → 18px
      padding: "15px 20px", // 1.5rem 2rem → 15px 20px
      whiteSpace: "nowrap",
      width: "100%",
      textAlign: "center",
      maxWidth: "360px", // 36rem → 360px
      pointerEvents: "auto",

      // 애니메이션 초기 상태
      opacity: "0",
      transform: "translateY(-20px)",
      transition: "all 0.3s ease-in-out",
    });

    // 아이콘 없이 텍스트만 표시
    toast.textContent = message;

    return toast;
  }

  /**
   * Toast 표시 메시지 처리
   */
  private handleShowToast(event: MessageEvent<ShowToastMessage>): void {
    const { toastId, message, duration = 4000 } = event.data;

    // 이미 표시 중인 Toast는 무시
    if (this.activeToasts.has(toastId)) {
      return;
    }

    // 최초 호출 시 토스트 컨테이너 생성
    if (!this.toastContainer) {
      this.setupToastContainer();
    }

    // 최대 Toast 수 제한 (5개)
    if (this.activeToasts.size >= 5) {
      // 가장 오래된 Toast 제거
      const oldestToastId = this.activeToasts.keys().next().value;
      if (oldestToastId) {
        this.removeToast(oldestToastId);
      }
    }

    // Toast 요소 생성
    const toastElement = this.createToastElement(message);
    toastElement.setAttribute("data-toast-id", toastId);

    // 컨테이너에 추가
    if (this.toastContainer) {
      this.toastContainer.appendChild(toastElement);
      this.activeToasts.set(toastId, toastElement);

      // 진입 애니메이션 (opacity + translateY)
      requestAnimationFrame(() => {
        toastElement.style.opacity = "1";
        toastElement.style.transform = "translateY(0)";
      });

      // 자동 제거 타이머
      setTimeout(() => {
        this.removeToast(toastId);
      }, duration);
    }
  }

  /**
   * Toast 제거 (페이드아웃 애니메이션 포함)
   */
  private removeToast(toastId: string): void {
    const toastElement = this.activeToasts.get(toastId);

    if (!toastElement) return;

    // 퇴장 애니메이션
    toastElement.style.opacity = "0";
    toastElement.style.transform = "translateY(-20px)";

    // 애니메이션 후 DOM에서 제거
    setTimeout(() => {
      toastElement.remove();
      this.activeToasts.delete(toastId);
    }, 300); // transition 시간과 일치
  }

  /**
   * Toast 숨김 메시지 처리
   */
  private handleHideToast(event: MessageEvent<HideToastMessage>): void {
    const { toastId } = event.data;
    this.removeToast(toastId);
  }
}

// 자동 초기화 및 글로벌 노출
function initSellkitSDK(): void {
  if (typeof window !== "undefined") {
    const instance = new SellkitWidgetSDK();

    // 글로벌로 노출 (필요시 수동 초기화 가능)
    interface WindowWithSDK extends Window {
      SellkitWidgetSDK: typeof SellkitWidgetSDK;
      sellkitSDKInstance: SellkitWidgetSDK;
      // 디버깅용 헬퍼 함수
      debugSellkitSDK?: () => void;
    }

    const windowWithSDK = window as unknown as WindowWithSDK;
    windowWithSDK.SellkitWidgetSDK = SellkitWidgetSDK;
    windowWithSDK.sellkitSDKInstance = instance;
  }
}

initSellkitSDK();

export default SellkitWidgetSDK;
