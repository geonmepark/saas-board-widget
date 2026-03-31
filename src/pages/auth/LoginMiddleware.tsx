import { cookieNames } from "@/shared/api/client";
import { useLoginMiddleware } from "@/features/auth";
import { useAuth, useQueryParams } from "@sellkit/shared_ui";
import { useEffect } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

const LoginMiddleware = () => {
  const navigate = useNavigate();
  const { getQueryParamObj } = useQueryParams();
  const { login } = useAuth(cookieNames);
  const { mutate } = useLoginMiddleware();

  useEffect(() => {
    const { authCode, type } = getQueryParamObj();
    if (authCode) {
      mutate(
        { authCode },
        {
          onSuccess: res => {
            login({
              accessToken: res.data.accessToken,
              refreshToken: res.data.refreshToken,
            });
            if (type === "BOARD_KIT") {
              navigate("/");
            } else if (type === "REVIEWKIT") {
              navigate("/review/dashboard/main");
            } else if (type === "DISCOUNTKIT") {
              navigate("/discount/dashboard/main");
            } else if (type === "MULTIKIT") {
              navigate("/multi/dashboard/main");
            }
            toast("로그인에 성공하였습니다.");
          },
        },
      );
    }
  }, []);

  return null;
};

export default LoginMiddleware;
