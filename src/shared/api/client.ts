import { createProtectedApiClient, createPublicApiClient } from "./https";
import { createTokenHandler, CookieNamesConfig } from "./tokenHandler";

const BASE_URL = import.meta.env.VITE_BOARD_API as string;
const API_VERSION = "/api/v1";

/** 클라이언트별 BOARD API 도메인 맵 */
const BOARD_API_MAP: Record<string, string> = {
  tirepro: import.meta.env.VITE_TIREPRO_BOARD_API || BASE_URL,
  kts: import.meta.env.VITE_KTS_BOARD_API || BASE_URL,
};

/**
 * VITE_BOARD_API 기반 clientId 자동 감지
 * CMS 환경에서 SDK postMessage 없이도 clientId를 결정
 */
function detectClientIdFromBaseUrl(): string | null {
  const match = Object.entries(BOARD_API_MAP).find(
    ([, url]) => url && BASE_URL === url,
  );
  return match ? match[0] : null;
}

/** authStore에서 TOKEN_INIT 수신 시 호출 */
let apiClientId: string | null = detectClientIdFromBaseUrl();
export function setApiClientId(id: string) {
  apiClientId = id;
}
export function getApiClientId(): string | null {
  return apiClientId;
}

export const cookieNames: CookieNamesConfig = {
  actName: "kvact",
  rftName: "kvrft",
};

const TokenHandler = createTokenHandler(
  `${BASE_URL + API_VERSION}/auth/admin/token/refresh`,
  cookieNames,
);

export const protectedClient = createProtectedApiClient(
  BASE_URL + API_VERSION,
  TokenHandler,
);
export const publicClient = createPublicApiClient(BASE_URL + API_VERSION);
export const baseUrlClient = createPublicApiClient(BASE_URL);

// 요청 시점에 clientId 기반으로 baseURL 동적 교체
const applyClientIdInterceptor = (
  client: ReturnType<typeof createPublicApiClient>,
) => {
  client.interceptors.request.use(cfg => {
    if (apiClientId && BOARD_API_MAP[apiClientId]) {
      return { ...cfg, baseURL: BOARD_API_MAP[apiClientId] + API_VERSION };
    }
    return cfg;
  });
};

applyClientIdInterceptor(publicClient);
applyClientIdInterceptor(protectedClient);
