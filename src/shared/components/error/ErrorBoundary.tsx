import { Component, ErrorInfo, ReactNode } from "react";
import styled from "styled-components";
import { Button, Flex, Text } from "@radix-ui/themes";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

/**
 * React Error Boundary Component
 *
 * Next.js의 error.tsx와 유사한 기능을 제공하는 중앙화된 에러 핸들러
 *
 * @example
 * ```tsx
 * <ErrorBoundary>
 *   <YourComponent />
 * </ErrorBoundary>
 * ```
 */
class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
    };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      error,
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    const { onError } = this.props;
    // 에러 로깅 (추후 Sentry, LogRocket 등과 연동 가능)
    console.error("ErrorBoundary caught an error:", error, errorInfo);

    // 부모 컴포넌트에서 추가 에러 핸들링
    onError?.(error, errorInfo);
  }

  handleReset = (): void => {
    this.setState({
      hasError: false,
      error: null,
    });
  };

  render(): ReactNode {
    const { hasError, error } = this.state;
    const { fallback, children } = this.props;

    if (hasError) {
      // 커스텀 fallback UI가 제공된 경우
      if (fallback) {
        return fallback;
      }

      // 기본 에러 UI
      return (
        <ErrorContainer>
          <ErrorCard>
            <Flex direction="column" gap="4" align="center">
              <ErrorIcon>⚠️</ErrorIcon>
              <Text size="6" weight="bold">
                문제가 발생했습니다
              </Text>
              <Text size="3" color="gray" align="center">
                {error?.message || "예상치 못한 오류가 발생했습니다."}
              </Text>
              <Flex gap="3" direction={"column"}>
                <Button onClick={this.handleReset} variant="soft">
                  다시 시도
                </Button>
                <Button
                  onClick={() => window.location.reload()}
                  variant="outline"
                >
                  페이지 새로고침
                </Button>
              </Flex>
              {import.meta.env.MODE === "development" && (
                <ErrorDetails>
                  <Text size="1" color="gray">
                    개발 모드에서만 표시됩니다
                  </Text>
                  <pre>{error?.stack}</pre>
                </ErrorDetails>
              )}
            </Flex>
          </ErrorCard>
        </ErrorContainer>
      );
    }

    return children;
  }
}

export default ErrorBoundary;

// Styled Components
const ErrorContainer = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  padding: 20px;
  background-color: var(--gray-1);
`;

const ErrorCard = styled.div`
  background: white;
  border-radius: 12px;
  padding: 48px 32px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  max-width: 500px;
  width: 100%;
`;

const ErrorIcon = styled.div`
  font-size: 64px;
  /* line-height: 1; */
`;

const ErrorDetails = styled.details`
  margin-top: 16px;
  width: 100%;
  cursor: pointer;

  summary {
    margin-bottom: 8px;
    user-select: none;
  }

  pre {
    background: var(--gray-2);
    padding: 12px;
    border-radius: 6px;
    overflow-x: auto;
    font-size: 11px;
    line-height: 1.4;
    max-height: 200px;
    overflow-y: auto;
  }
`;
