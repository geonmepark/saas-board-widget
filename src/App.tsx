import { Theme } from "@radix-ui/themes";
import "@radix-ui/themes/styles.css";
import "react-datepicker/dist/react-datepicker.min.css";
import "./GlobalFonts.css";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "react-hot-toast";
import { GlobalStyle } from "@/GlobalStyle";
import Router from "@/Router";
import ErrorBoundary from "@/shared/components/error/ErrorBoundary";
import GlobalLoadingIndicator from "@/shared/components/loading/GlobalLoadingIndicator";
import { useAuthStore } from "@/shared/stores/authStore";

// QueryClient를 컴포넌트 외부에서 한 번만 생성
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2, // 실패 시 2번 재시도
      refetchOnWindowFocus: false, // 윈도우 포커스 시 자동 refetch 비활성화
      staleTime: 5 * 60 * 1000, // 5분간 데이터 신선도 유지
    },
  },
});

const App = () => {
  const clientId = useAuthStore(state => state.clientId);

  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <div data-client={clientId || ""}>
          <GlobalStyle />
          <GlobalLoadingIndicator />
          <Toaster
            position={"top-center"}
            toastOptions={{
              className: "sellkit_toast",
              style: {
                color: "#fff",
                fontWeight: "bold",
                fontSize: "1.4rem",
                borderRadius: "0.6rem",
                boxShadow: "0rem 1rem 10rem 0rem rgba(0, 0, 0, 0.1)",
                background: "rgba(34, 34, 34, 0.8)",
                lineHeight: "1.8rem",
                padding: "1.5rem 2rem",
                whiteSpace: "nowrap",
                width: "100%",
                textAlign: "center",
                maxWidth: "36rem",
              },
            }}
          />
          <Theme hasBackground={false}>
            <Router />
          </Theme>
        </div>
      </QueryClientProvider>
    </ErrorBoundary>
  );
};

export default App;
