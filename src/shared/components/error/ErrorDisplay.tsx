import { Button, Callout, Flex, Text } from "@radix-ui/themes";
import { ExclamationTriangleIcon, ReloadIcon } from "@radix-ui/react-icons";
import styled from "styled-components";

interface ErrorDisplayProps {
  error: Error | unknown;
  onRetry?: () => void;
  title?: string;
  fullPage?: boolean;
}

/**
 * Error Display Component
 *
 * React Query 에러, 네트워크 에러 등을 표시하는 컴포넌트
 *
 * @example
 * ```tsx
 * const { data, isLoading, error, refetch } = useQuery(...);
 *
 * if (error) return <ErrorDisplay error={error} onRetry={refetch} />;
 * ```
 */
export const ErrorDisplay = ({
  error,
  onRetry,
  title = "오류가 발생했습니다",
  fullPage = false,
}: ErrorDisplayProps) => {
  const errorMessage = getErrorMessage(error);

  if (fullPage) {
    return (
      <FullPageContainer>
        <ErrorCard>
          <Flex direction="column" gap="4" align="center">
            <ErrorIconLarge>
              <ExclamationTriangleIcon width={64} height={64} color="red" />
            </ErrorIconLarge>
            <Text size="6" weight="bold">
              {title}
            </Text>
            <Text size="3" color="gray" align="center">
              {errorMessage}
            </Text>
            {onRetry && (
              <Button onClick={onRetry} size="3" variant="soft">
                <ReloadIcon />
                다시 시도
              </Button>
            )}
          </Flex>
        </ErrorCard>
      </FullPageContainer>
    );
  }

  return (
    <Callout.Root color="red" size="2">
      <Callout.Icon>
        <ExclamationTriangleIcon />
      </Callout.Icon>
      <Flex direction="column" gap="2" style={{ width: "100%" }}>
        <Callout.Text weight="bold">{title}</Callout.Text>
        <Callout.Text>{errorMessage}</Callout.Text>
        {onRetry && (
          <div>
            <Button
              onClick={onRetry}
              size="1"
              variant="soft"
              color="red"
              style={{ marginTop: "8px" }}
            >
              <ReloadIcon />
              다시 시도
            </Button>
          </div>
        )}
      </Flex>
    </Callout.Root>
  );
};

/**
 * Inline Error Display (작은 에러 표시)
 */
export const InlineErrorDisplay = ({
  error,
  onRetry,
}: Pick<ErrorDisplayProps, "error" | "onRetry">) => {
  const errorMessage = getErrorMessage(error);

  return (
    <InlineErrorContainer>
      <ExclamationTriangleIcon color="red" />
      <Text size="2" color="red">
        {errorMessage}
      </Text>
      {onRetry && (
        <Button onClick={onRetry} size="1" variant="ghost" color="red">
          <ReloadIcon />
        </Button>
      )}
    </InlineErrorContainer>
  );
};

/**
 * Empty State (데이터가 없을 때)
 */
export const EmptyState = ({
  title = "데이터가 없습니다",
  description,
  action,
  hasTopBorder = false,
}: {
  title?: string;
  description?: string;
  action?: React.ReactNode;
  hasTopBorder?: boolean;
}) => {
  return (
    <EmptyStateContainer $hasTopBorder={hasTopBorder}>
      <Flex direction="column" gap="3" align="center">
        <Text size="3" weight="medium" color="gray">
          {title}
        </Text>
        {description && (
          <Text size="2" color="gray" align="center">
            {description}
          </Text>
        )}
        {action}
      </Flex>
    </EmptyStateContainer>
  );
};

// Helper function to extract error message
function getErrorMessage(error: unknown): string {
  if (!error) return "알 수 없는 오류가 발생했습니다.";

  // Axios error
  if (typeof error === "object" && error !== null && "response" in error) {
    const axiosError = error as {
      response?: { data?: { message?: string } };
      message?: string;
    };
    return (
      axiosError.response?.data?.message ||
      axiosError.message ||
      "서버 오류가 발생했습니다."
    );
  }

  // Standard Error
  if (error instanceof Error) {
    // Network errors
    if (error.message === "Network Error" || error.message.includes("fetch")) {
      return "네트워크 연결을 확인해주세요.";
    }
    return error.message;
  }

  // String error
  if (typeof error === "string") {
    return error;
  }

  return "알 수 없는 오류가 발생했습니다.";
}

// Styled Components
const FullPageContainer = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 400px;
  padding: 20px;
`;

const ErrorCard = styled.div`
  background: white;
  border-radius: 12px;
  padding: 48px 32px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  max-width: 500px;
  width: 100%;
`;

const ErrorIconLarge = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
`;

const InlineErrorContainer = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  background: var(--red-2);
  border: 1px solid var(--red-6);
  border-radius: 6px;
`;

const EmptyStateContainer = styled.div<{ $hasTopBorder?: boolean }>`
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 300px;
  padding: 40px 20px;

  border-top: ${props =>
    props.$hasTopBorder ? "1px solid var(--gray-300)" : "none"};
  border-bottom: 1px solid var(--gray-300);
`;
