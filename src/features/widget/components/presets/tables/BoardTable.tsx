import styled from "styled-components";

interface TableItem {
  id: string | number;
  number?: number;
  category?: string;
  title: string;
  author?: string;
  date: string;
  views?: number;
  isNotice?: boolean;
}

interface BoardTableProps {
  items: TableItem[];
  showCategory?: boolean;
  showAuthor?: boolean;
  showViews?: boolean;
  onItemClick?: (item: TableItem) => void;
}

const BoardTable = ({
  items,
  showCategory = true,
  showAuthor = true,
  showViews = true,
  onItemClick,
}: BoardTableProps) => {
  return (
    <Container>
      <Table>
        <thead>
          <HeaderRow>
            <Th $width="80px">번호</Th>
            {showCategory && <Th $width="120px">분류</Th>}
            <Th>제목</Th>
            {showAuthor && <Th $width="120px">작성자</Th>}
            <Th $width="120px">작성일</Th>
            {showViews && <Th $width="80px">조회</Th>}
          </HeaderRow>
        </thead>
        <tbody>
          {items.map(item => (
            <Row
              key={item.id}
              onClick={() => onItemClick?.(item)}
              $isNotice={item.isNotice}
            >
              <Td>
                {item.isNotice ? <NoticeLabel>공지</NoticeLabel> : item.number}
              </Td>
              {showCategory && (
                <Td>
                  {item.category && (
                    <CategoryBadge>{item.category}</CategoryBadge>
                  )}
                </Td>
              )}
              <TitleTd>
                <TitleText $isNotice={item.isNotice}>{item.title}</TitleText>
              </TitleTd>
              {showAuthor && <Td>{item.author}</Td>}
              <Td>{item.date}</Td>
              {showViews && <Td>{item.views?.toLocaleString()}</Td>}
            </Row>
          ))}
        </tbody>
      </Table>
    </Container>
  );
};

export default BoardTable;

const Container = styled.div`
  margin-bottom: 4rem;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid #e0e0e0;

  @media (max-width: 768px) {
    margin-bottom: 3rem;
    border: none;
  }
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  background-color: #fff;

  @media (max-width: 768px) {
    display: block;
  }

  thead {
    @media (max-width: 768px) {
      display: none;
    }
  }

  tbody {
    @media (max-width: 768px) {
      display: block;
    }
  }
`;

const HeaderRow = styled.tr`
  background-color: #f8f9fa;
  border-bottom: 2px solid #e0e0e0;
`;

const Th = styled.th<{ $width?: string }>`
  padding: 1.6rem 1.2rem;
  font-size: 1.4rem;
  font-weight: 700;
  color: #333;
  text-align: center;
  white-space: nowrap;
  ${props => props.$width && `width: ${props.$width};`}

  &:first-child {
    padding-left: 2rem;
  }

  &:last-child {
    padding-right: 2rem;
  }
`;

const Row = styled.tr<{ $isNotice?: boolean }>`
  border-bottom: 1px solid #e0e0e0;
  transition: background-color 0.2s ease;
  cursor: pointer;
  background-color: ${props => (props.$isNotice ? "#fffbf0" : "#fff")};

  &:hover {
    background-color: #f8f9fa;
  }

  &:last-child {
    border-bottom: none;
  }

  @media (max-width: 768px) {
    display: block;
    padding: 2rem 1.6rem;
    border: 1px solid #e0e0e0;
    border-radius: 8px;
    margin-bottom: 1.2rem;
    background-color: ${props => (props.$isNotice ? "#fffbf0" : "#fff")};

    &:hover {
      background-color: #f8f9fa;
    }
  }
`;

const Td = styled.td`
  padding: 1.8rem 1.2rem;
  font-size: 1.4rem;
  color: #666;
  text-align: center;
  vertical-align: middle;

  &:first-child {
    padding-left: 2rem;
  }

  &:last-child {
    padding-right: 2rem;
  }

  @media (max-width: 768px) {
    display: inline-block;
    padding: 0;
    font-size: 1.3rem;
    text-align: left;

    &:first-child,
    &:last-child {
      padding: 0;
    }
  }
`;

const TitleTd = styled(Td)`
  text-align: left;
  max-width: 0;

  @media (max-width: 768px) {
    display: block;
    margin-bottom: 1.2rem;
    max-width: none;
  }
`;

const TitleText = styled.span<{ $isNotice?: boolean }>`
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: #000;
  font-weight: ${props => (props.$isNotice ? "700" : "500")};

  @media (max-width: 768px) {
    font-size: 1.5rem;
    white-space: normal;
    line-height: 1.5;
  }
`;

const NoticeLabel = styled.span`
  display: inline-block;
  padding: 0.4rem 0.8rem;
  font-size: 1.2rem;
  font-weight: 700;
  color: var(--primaryColor);
  background-color: #fee;
  border-radius: 4px;

  @media (max-width: 768px) {
    font-size: 1.1rem;
  }
`;

const CategoryBadge = styled.span`
  display: inline-block;
  padding: 0.4rem 1rem;
  font-size: 1.2rem;
  font-weight: 600;
  color: #666;
  background-color: #f0f0f0;
  border-radius: 4px;

  @media (max-width: 768px) {
    font-size: 1.1rem;
    padding: 0.3rem 0.8rem;
  }
`;
