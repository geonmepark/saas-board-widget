import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { cookieNames } from "@/shared/api/client";
import { useAuth } from "@sellkit/shared_ui";
import { authApi } from "../api";
import { AdminLoginDTO } from "../api/auth.model";
import { authQK } from "../auth.qk";

/**
 * Admin 로그인 Hook (ID/PW)
 */
export function useLogin() {
  const navigate = useNavigate();
  const { login: saveAuth } = useAuth(cookieNames);

  return useMutation({
    mutationKey: authQK.auth.login,
    mutationFn: (dto: AdminLoginDTO) => authApi.login(dto),
    onSuccess: res => {
      if (res.success) {
        saveAuth({
          accessToken: res.data.accessToken,
          refreshToken: res.data.refreshToken,
        });
        toast.success("로그인에 성공했습니다");
        navigate("/board");
      } else {
        toast.error(res.message || "로그인에 실패했습니다");
      }
    },
    onError: (error: any) => {
      toast.error(error.message || "로그인에 실패했습니다");
    },
  });
}
