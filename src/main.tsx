// import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "@/App";

createRoot(document.getElementById("root")!).render(
  // todo StrictMode 주석 처리 시 렌더링 속도 개선 및 개발환경에서 2번 리렌더되는 이슈로 잠시 주석 처리
  // 배포전 다시 활성화
  // <StrictMode>
  // </StrictMode>,
  <App />,
);
