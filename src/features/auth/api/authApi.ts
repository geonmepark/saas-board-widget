import { publicClient } from "@/shared/api/client";
import { ApiResponse } from "@/shared/api/https";
import { AUTH_ENDPOINTS } from "../auth.endpoints";
import {
  LoginMiddewareDTO,
  LoginMiddewareDTOSchema,
  AdminLoginDTO,
  AdminLoginDTOSchema,
  UserAuthData,
  UserAuthDataSchema,
} from "./auth.model";
import { hashPassword } from "../utils";

/**
 * Auth API
 */
export const authApi = {
  /**
   * 로그인 미들웨어 (OAuth)
   */
  loginMiddleware: async (
    dto: LoginMiddewareDTO,
  ): Promise<ApiResponse<UserAuthData>> => {
    LoginMiddewareDTOSchema.parse(dto);
    const { data } = await publicClient.post<ApiResponse<UserAuthData>>(
      AUTH_ENDPOINTS.LOGIN,
      dto,
    );
    const parsed = UserAuthDataSchema.parse(data.data);
    return { ...data, data: parsed };
  },

  /**
   * Admin 로그인 (ID/PW)
   * - 비밀번호를 SHA-256으로 해싱하여 전송
   */
  login: async (dto: AdminLoginDTO): Promise<ApiResponse<UserAuthData>> => {
    AdminLoginDTOSchema.parse(dto);
    const { data } = await publicClient.post<ApiResponse<UserAuthData>>(
      AUTH_ENDPOINTS.LOGIN,
      {
        adminID: dto.adminID,
        password: hashPassword(dto.password),
      },
    );
    const parsed = UserAuthDataSchema.parse(data.data);
    return { ...data, data: parsed };
  },

  /**
   * 로그아웃
   */
  logout: async (): Promise<ApiResponse<void>> => {
    const { data } = await publicClient.post<ApiResponse<void>>(
      AUTH_ENDPOINTS.LOGOUT,
    );
    return data;
  },

  /**
   * 토큰 갱신
   */
  refresh: async (refreshToken: string): Promise<ApiResponse<UserAuthData>> => {
    const { data } = await publicClient.post<ApiResponse<UserAuthData>>(
      AUTH_ENDPOINTS.REFRESH,
      { refreshToken },
    );
    const parsed = UserAuthDataSchema.parse(data.data);
    return { ...data, data: parsed };
  },
};
