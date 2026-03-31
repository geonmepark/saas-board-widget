import styled from "styled-components";

export const Card = styled.div`
  background-color: var(--gray-0);
  border: 1px solid var(--gray-200);
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
  overflow: hidden;
`;

export const CardHeader = styled.div`
  padding: 24px 24px 16px;
  border-bottom: 1px solid var(--gray-200);
`;

export const CardTitle = styled.h2`
  font-size: 20px;
  font-weight: 600;
  color: var(--gray-900);
  margin: 0;
`;

export const CardContent = styled.div`
  padding: 24px;
`;

export const CardFooter = styled.div`
  padding: 16px 24px;
  border-top: 1px solid var(--gray-200);
  background-color: var(--gray-50);
`;

