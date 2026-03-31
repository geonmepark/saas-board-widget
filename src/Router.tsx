import { Suspense, lazy } from "react";
import { CookiesProvider } from "react-cookie";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

// 위젯 뷰어: 정적 import 유지 (SDK iframe에서 직접 로드되므로 즉시 필요)
import PostListViewer from "./pages/widget/viewer/PostListViewer";
import PostDetailViewer from "./pages/widget/viewer/PostDetailViewer";

// 관리자 영역 + 팝업 모달: 동적 import (코드 스플리팅)
const LoginPage = lazy(() => import("@/pages/auth/LoginPage"));
const LoginProvider = lazy(
  () => import("@/shared/components/auth/LoginProvider"),
);
const Dashboard = lazy(
  () => import("@/shared/components/layout/Dashboard"),
);
const BoardManage = lazy(() => import("./pages/board/BoardManage"));
const WidgetList = lazy(() => import("./pages/widget/WidgetList"));
const WidgetDetail = lazy(() => import("./pages/widget/WidgetDetail"));
const PostList = lazy(() => import("./pages/post/PostList"));
const TemplateViewer = lazy(
  () => import("./pages/widget/viewer/TemplateViewer"),
);
const WidgetModalPage = lazy(
  () => import("./pages/widget/modal/WidgetModalPage"),
);

const Router = () => {
  return (
    <CookiesProvider>
      <BrowserRouter>
        <Routes>
          {/* 로그인 페이지 */}
          <Route
            path="/login"
            element={
              <Suspense fallback={null}>
                <LoginPage />
              </Suspense>
            }
          />

          {/* iframe 임베드용 위젯 뷰어 (레이아웃 없음 - 정적 import) */}
          <Route path="widget-viewer/:widgetUID" element={<PostListViewer />} />

          {/* iframe 임베드용 게시글 상세 뷰어 (레이아웃 없음 - 정적 import) */}
          <Route
            path="widget-viewer/:widgetUID/post/:postUID"
            element={<PostDetailViewer />}
          />

          {/* 템플릿 뷰어 - 개발/테스트용 */}
          <Route
            path="template-viewer"
            index
            element={
              <Suspense fallback={null}>
                <TemplateViewer />
              </Suspense>
            }
          />

          {/* 팝업 모달 페이지 (독립 iframe용) */}
          <Route
            path="modal/:modalType/:widgetUID/:resourceUID?"
            element={
              <Suspense fallback={null}>
                <WidgetModalPage />
              </Suspense>
            }
          />

          {/* 로그인 보호 영역 */}
          <Route
            element={
              <Suspense fallback={null}>
                <LoginProvider />
              </Suspense>
            }
          >
            <Route
              path="/*"
              element={
                <Suspense fallback={null}>
                  <Dashboard />
                </Suspense>
              }
            >
              <Route index element={<Navigate to="/board" replace />} />
              <Route path="board">
                <Route
                  index
                  element={
                    <Suspense fallback={null}>
                      <BoardManage />
                    </Suspense>
                  }
                />
                <Route path=":boardUID/widget">
                  <Route
                    index
                    element={
                      <Suspense fallback={null}>
                        <WidgetList />
                      </Suspense>
                    }
                  />
                  <Route
                    path="create"
                    element={
                      <Suspense fallback={null}>
                        <WidgetDetail />
                      </Suspense>
                    }
                  />
                  <Route
                    path=":widgetUID"
                    element={
                      <Suspense fallback={null}>
                        <WidgetDetail />
                      </Suspense>
                    }
                  />
                </Route>
                <Route path=":boardUID/post">
                  <Route
                    index
                    element={
                      <Suspense fallback={null}>
                        <PostList />
                      </Suspense>
                    }
                  />
                </Route>
              </Route>
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </CookiesProvider>
  );
};

export default Router;
