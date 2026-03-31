import { Component, type ErrorInfo, type ReactNode } from "react";
import styled from "styled-components";
import { AlertCircle, RefreshCw } from "lucide-react";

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
 * 템플릿 전용 Error Boundary
 * - 템플릿 렌더링 에러 시 전체 앱 크래시 방지
 * - 사용자 친화적인 에러 UI 제공
 * - 재시도 버튼으로 복구 지원
 */
export class TemplateErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error("TemplateErrorBoundary caught an error:", error, errorInfo);
    const { onError } = this.props;
    onError?.(error, errorInfo);
  }

  handleRetry = (): void => {
    this.setState({ hasError: false, error: null });
  };

  render(): ReactNode {
    const { hasError, error } = this.state;
    const { fallback, children } = this.props;
    const isDevelopment = import.meta.env?.DEV ?? false;

    if (hasError) {
      if (fallback) {
        return fallback;
      }

      return (
        <ErrorContainer>
          <ErrorIcon>
            <AlertCircle size={48} strokeWidth={1.5} />
          </ErrorIcon>
          <ErrorTitle>콘텐츠를 표시할 수 없습니다</ErrorTitle>
          <ErrorDescription>
            일시적인 오류가 발생했습니다. 잠시 후 다시 시도해주세요.
          </ErrorDescription>
          <RetryButton onClick={this.handleRetry}>
            <RefreshCw size={16} />
            다시 시도
          </RetryButton>
          {isDevelopment && error && (
            <ErrorDetails>
              <summary>에러 상세 (개발 모드)</summary>
              <pre>{error.message}</pre>
              <pre>{error.stack}</pre>
            </ErrorDetails>
          )}
        </ErrorContainer>
      );
    }

    return children;
  }
}

// Styled Components
const ErrorContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 300px;
  padding: 4rem 2rem;
  text-align: center;
  background-color: #fafafa;
  border: 1px dashed #e0e0e0;
  border-radius: 8px;
`;

const ErrorIcon = styled.div`
  color: #999;
  margin-bottom: 1.6rem;
`;

const ErrorTitle = styled.h3`
  font-size: 1.8rem;
  font-weight: 600;
  color: #333;
  margin: 0 0 0.8rem 0;
`;

const ErrorDescription = styled.p`
  font-size: 1.4rem;
  color: #666;
  margin: 0 0 2rem 0;
  max-width: 300px;
`;

const RetryButton = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  padding: 1rem 2rem;
  font-size: 1.4rem;
  font-weight: 500;
  color: #fff;
  background-color: var(--primaryColor, #3b82f6);
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: background-color 0.2s ease;

  &:hover {
    background-color: var(--primaryColorDark, #2563eb);
  }

  &:active {
    transform: scale(0.98);
  }
`;

const ErrorDetails = styled.details`
  margin-top: 2rem;
  padding: 1rem;
  background-color: #fff;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  font-size: 1.2rem;
  text-align: left;
  max-width: 100%;
  overflow: auto;

  summary {
    cursor: pointer;
    color: #666;
    margin-bottom: 0.5rem;
  }

  pre {
    margin: 0.5rem 0;
    padding: 0.5rem;
    background-color: #f5f5f5;
    border-radius: 4px;
    font-size: 1.1rem;
    white-space: pre-wrap;
    word-break: break-word;
  }
`;

export default TemplateErrorBoundary;
