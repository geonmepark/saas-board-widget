import { useMutation } from "@tanstack/react-query";
import { ApiResponse } from "@/shared/api/https";
import { authApi } from "../api";
import { LoginMiddewareDTO, UserAuthData } from "../api/auth.model";
import { authQK } from "../auth.qk";

/**
 * 로그인 미들웨어 Hook (OAuth)
 */
export function useLoginMiddleware(handlers?: {
  onSuccess?: (res: ApiResponse<UserAuthData>) => void;
  onError?: (err: unknown) => void;
}) {
  return useMutation({
    mutationKey: authQK.auth.login,
    mutationFn: (dto: LoginMiddewareDTO) => authApi.loginMiddleware(dto),
    onSuccess: res => {
      handlers?.onSuccess?.(res);
    },
    onError: handlers?.onError,
  });
}

