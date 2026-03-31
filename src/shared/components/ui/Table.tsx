import styled from "styled-components";

export const TableContainer = styled.div`
  position: relative;
  width: 100%;
  overflow: auto;
`;

export const Table = styled.table`
  width: 100%;
  caption-side: bottom;
  font-size: 14px;
  border-collapse: collapse;
`;

export const TableHeader = styled.thead`
  tr {
    border-bottom: 1px solid var(--gray-300);
  }
`;

export const TableBody = styled.tbody`
  tr:last-child {
    border-bottom: 0;
  }

  tr:hover {
    background-color: var(--gray-100);
  }
`;

export const TableFooter = styled.tfoot`
  border-top: 1px solid var(--gray-300);
  background-color: var(--gray-100);
  font-weight: 500;

  tr:last-child {
    border-bottom: 0;
  }
`;

export const TableRow = styled.tr<{ $clickable?: boolean }>`
  border-bottom: 1px solid var(--gray-300);
  transition: background-color 0.15s ease;

  &[data-state="selected"] {
    background-color: var(--gray-200);
  }

  ${props =>
    props.$clickable &&
    `
    cursor: pointer;
  `}
`;

export const TableHead = styled.th`
  height: 48px;
  padding: 0 16px;
  text-align: left;
  vertical-align: middle;
  font-weight: 500;
  color: var(--gray-700);
  white-space: nowrap;

  &:has([role="checkbox"]) {
    padding-right: 0;
  }

  [role="checkbox"] {
    transform: translateY(2px);
  }
`;

export const TableCell = styled.td`
  padding: 16px;
  vertical-align: middle;
  white-space: nowrap;

  &:has([role="checkbox"]) {
    padding-right: 0;
  }

  [role="checkbox"] {
    transform: translateY(2px);
  }
`;

export const TableCaption = styled.caption`
  margin-top: 16px;
  font-size: 14px;
  color: var(--gray-600);
`;
