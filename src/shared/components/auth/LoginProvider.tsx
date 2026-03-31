import { cookieNames } from "@/shared/api/client";
import { useAuth } from "@sellkit/shared_ui";
import { Navigate, Outlet } from "react-router-dom";

const LoginProvider = () => {
  const { accessToken } = useAuth(cookieNames);

  // 토큰이 없으면 /login으로 리다이렉트
  if (!accessToken) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};

export default LoginProvider;
