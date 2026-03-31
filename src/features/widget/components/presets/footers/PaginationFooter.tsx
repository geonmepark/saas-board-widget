import styled from "styled-components";

interface PaginationFooterProps {
  currentPage: number;
  totalPages: number;
  onPageChange?: (page: number) => void;
}

const PaginationFooter = ({
  currentPage,
  totalPages,
  onPageChange,
}: PaginationFooterProps) => {
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  const handlePrevious = () => {
    if (currentPage > 1) {
      onPageChange?.(currentPage - 1);
    }
  };

  const handleNext = () => {
    if (currentPage < totalPages) {
      onPageChange?.(currentPage + 1);
    }
  };

  return (
    <Container>
      <NavButton onClick={handlePrevious} disabled={currentPage === 1}>
        &lt;
      </NavButton>

      {pages.map(page => (
        <PageButton
          key={page}
          $active={page === currentPage}
          onClick={() => onPageChange?.(page)}
        >
          {page}
        </PageButton>
      ))}

      <NavButton onClick={handleNext} disabled={currentPage === totalPages}>
        &gt;
      </NavButton>
    </Container>
  );
};

export default PaginationFooter;

const Container = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  margin: 4rem 0;

  @media (max-width: 768px) {
    margin: 3rem 0;
  }
`;

const PageButton = styled.button<{ $active?: boolean }>`
  min-width: 36px;
  height: 36px;
  padding: 0.8rem 1.2rem;
  font-size: 1.4rem;
  font-weight: ${props => (props.$active ? "700" : "400")};
  color: ${props => (props.$active ? "#fff" : "#333")};
  background-color: ${props =>
    props.$active ? "var(--primaryColor)" : "transparent"};
  border: none;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;

  &:hover:not(:disabled) {
    background-color: ${props =>
      props.$active ? "var(--primaryColor)" : "#f5f5f5"};
  }

  @media (max-width: 768px) {
    min-width: 32px;
    height: 32px;
    padding: 0.6rem 1rem;
    font-size: 1.3rem;
  }
`;

const NavButton = styled.button`
  min-width: 36px;
  height: 36px;
  padding: 0.8rem 1rem;
  font-size: 1.6rem;
  color: #666;
  background-color: transparent;
  border: none;
  cursor: pointer;
  transition: all 0.2s;

  &:hover:not(:disabled) {
    background-color: #f5f5f5;
    border-radius: 4px;
  }

  &:disabled {
    color: #ccc;
    cursor: not-allowed;
  }

  @media (max-width: 768px) {
    min-width: 32px;
    height: 32px;
    padding: 0.6rem 0.8rem;
    font-size: 1.4rem;
  }
`;
