import axios, {
  AxiosError,
  AxiosInstance,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from "axios";
import createAuthRefreshInterceptor from "axios-auth-refresh";

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  statusCode?: number;
}

export interface ApiError {
  status: number;
  code: string;
  message: string;
}

/** 토큰 관련 콜백을 모아둔 인터페이스 */
export interface TokenHandler {
  /** 현재 액세스 토큰 반환 (없으면 null) */
  getAccessToken: () => string | null;
  /** 토큰 만료 시 호출 → 새 액세스 토큰을 반환 */
  refreshAccessToken: () => Promise<string>;
  /** (선택) 갱신 실패 시 호출 */
  onRefreshFail?: () => void;
  /** 요청 헤더 키 (기본 "Authorization") */
  headerName?: string;
  /** "Bearer " prefix 사용 여부 (기본 true) */
  useBearer?: boolean;
  /** 갱신 인터셉트 대상 HTTP 상태코드 (기본 [401]) */
  statusCodesToRefresh?: number[];
}

export function createProtectedApiClient(
  baseURL: string,
  tokenHandler: TokenHandler,
): AxiosInstance {
  const client = axios.create({ baseURL, timeout: 10_000 });

  const {
    getAccessToken,
    refreshAccessToken,
    onRefreshFail,
    headerName = "Authorization",
    useBearer = true,
    statusCodesToRefresh = [401],
  } = tokenHandler;

  // 1) 매 요청 시 토큰 삽입
  client.interceptors.request.use((config: InternalAxiosRequestConfig) => {
    const token = getAccessToken();
    const modifyConfig = { ...config };
    if (token && config.headers) {
      modifyConfig.headers[headerName] = useBearer ? `Bearer ${token}` : token;
    }

    // X-CAFE24-MEMBER-TOKEN 헤더도 추가 (외부 임베드용)
    const cafe24Token = sessionStorage.getItem("X-CAFE24-MEMBER-TOKEN");
    if (cafe24Token && config.headers) {
      modifyConfig.headers["X-CAFE24-MEMBER-TOKEN"] = cafe24Token;
    }

    // X-CAFE24-MALL-ID 헤더 추가 (카페24 상품 조회용)
    const mallId = sessionStorage.getItem("X-CAFE24-MALL-ID");
    if (mallId && config.headers) {
      modifyConfig.headers["X-CAFE24-MALL-ID"] = mallId;
    }

    return modifyConfig;
  });

  // 2) 401 발생 시 토큰 갱신 & 재시도
  createAuthRefreshInterceptor(
    client,
    async failedReq => {
      try {
        const newToken = await refreshAccessToken();
        const modifyFailedReq = { ...failedReq };
        // 재시도 요청 헤더에 새 토큰 붙이기
        modifyFailedReq.response.config.headers[headerName] = useBearer
          ? `Bearer ${newToken}`
          : newToken;
        return Promise.resolve();
      } catch (err) {
        onRefreshFail?.();
        return Promise.reject(err);
      }
    },
    { statusCodes: statusCodesToRefresh },
  );

  // 3) 공통 에러 포맷터
  client.interceptors.response.use(
    (res: AxiosResponse) => res,
    (error: AxiosError) => {
      // ! 타임아웃 에러
      if (error.code === "ECONNABORTED") {
        const apiErr: ApiError = {
          status: 0,
          code: "TIMEOUT_ERROR",
          message: "요청이 제한 시간을 초과했습니다.",
        };
        return Promise.reject(apiErr);
      }

      // ! 네트워크 에러
      if (!error.response) {
        const apiErr: ApiError = {
          status: 0,
          code: "NETWORK_ERROR",
          message: "네트워크 오류가 발생했습니다.",
        };
        return Promise.reject(apiErr);
      }

      const status = error.response?.status ?? 0;
      const data = (error.response?.data as any) ?? {};
      const apiErr: ApiError = {
        status,
        code: data.code || `HTTP_${status}`,
        message: data.error.message || "서버와의 에러가 발생했습니다.",
      };
      return Promise.reject(apiErr);
    },
  );

  return client;
}

/** 공개 API: 토큰 없이 호출만 */
export function createPublicApiClient(baseURL: string): AxiosInstance {
  const client = axios.create({
    baseURL,
    timeout: 10_000,
  });

  // 요청 인터셉터: X-CAFE24-MEMBER-TOKEN 헤더 추가 (있을 경우)
  client.interceptors.request.use((config: InternalAxiosRequestConfig) => {
    const token = sessionStorage.getItem("X-CAFE24-MEMBER-TOKEN");
    const mallId = sessionStorage.getItem("X-CAFE24-MALL-ID");
    const modifyConfig = { ...config };

    if (token && config.headers) {
      modifyConfig.headers["X-CAFE24-MEMBER-TOKEN"] = token; // ✅ 전체 값을 헤더에 추가
    }

    // X-CAFE24-MALL-ID 헤더 추가 (있을 경우)
    if (mallId && config.headers) {
      modifyConfig.headers["X-CAFE24-MALL-ID"] = mallId;
    }

    return modifyConfig;
  });

  client.interceptors.response.use(
    (res: AxiosResponse) => res,
    (error: AxiosError) => {
      // ! 타임아웃 에러
      if (error.code === "ECONNABORTED") {
        const apiErr: ApiError = {
          status: 0,
          code: "TIMEOUT_ERROR",
          message: "요청이 제한 시간을 초과했습니다.",
        };
        return Promise.reject(apiErr);
      }

      // ! 네트워크 에러
      if (!error.response) {
        const apiErr: ApiError = {
          status: 0,
          code: "NETWORK_ERROR",
          message: "네트워크 오류가 발생했습니다.",
        };
        return Promise.reject(apiErr);
      }

      const status = error.response?.status ?? 0;
      const data = (error.response?.data as any) ?? {};
      const apiErr: ApiError = {
        status,
        code: data.code || `HTTP_${status}`,
        message: data.error.message || "서버와의 에러가 발생했습니다.",
      };
      return Promise.reject(apiErr);
    },
  );

  return client;
}

/** HTTP 메서드별 래퍼: .data 반환, 에러 포맷은 인터셉터에서 */
export function httpGet<T>(
  client: AxiosInstance,
  url: string,
  params?: any,
): Promise<T> {
  return client.get<T>(url, { params }).then(response => response.data);
}

export function httpPost<T>(
  client: AxiosInstance,
  url: string,
  body?: any,
): Promise<T> {
  return client.post<T>(url, body).then(response => response.data);
}
export function httpPostForm<T>(
  client: AxiosInstance,
  url: string,
  formData: FormData,
): Promise<T> {
  return client
    .post<T>(url, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    })
    .then(res => res.data);
}
export function httpPut<T>(
  client: AxiosInstance,
  url: string,
  body?: any,
): Promise<T> {
  return client.put<T>(url, body).then(response => response.data);
}

export function httpPatch<T>(
  client: AxiosInstance,
  url: string,
  body?: any,
): Promise<T> {
  return client.patch<T>(url, body).then(response => response.data);
}

export function httpDelete<T>(client: AxiosInstance, url: string): Promise<T> {
  return client.delete<T>(url).then(response => response.data);
}

export function httpDeleteWithBody<T>(
  client: AxiosInstance,
  url: string,
  body?: any,
): Promise<T> {
  return client.delete<T>(url, { data: body }).then(response => response.data);
}
