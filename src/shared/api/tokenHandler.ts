import axios from "axios";
import { Cookies } from "react-cookie";
import { TokenHandler } from "./https";

export interface CookieNamesConfig {
  actName: string;
  rftName: string;
}

// 토큰 핸들러: 쿠키에서 꺼내고, 리프레시 + 실패 처리까지
export const createTokenHandler = (
  refreshUrl: string,
  { actName, rftName }: CookieNamesConfig,
): TokenHandler => {
  return {
    getAccessToken: () => new Cookies().get(actName) || null,

    refreshAccessToken: async () => {
      const cookies = new Cookies();
      const rf = cookies.get(rftName);
      if (!rf) throw new Error("No refresh token in cookies");

      const res = await axios.post(
        `${refreshUrl}`,
        { refreshToken: rf },
        { timeout: 10_000 },
      );
      const { accessToken, refreshToken: newRf } = res.data.data;

      cookies.set(actName, accessToken, { path: "/", sameSite: "lax" });
      cookies.set(rftName, newRf, { path: "/", sameSite: "lax" });

      return accessToken;
    },

    onRefreshFail: () => {
      const c = new Cookies();
      c.remove(actName, { path: "/" });
      c.remove(rftName, { path: "/" });
    },
  };
};
