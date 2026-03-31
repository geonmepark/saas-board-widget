import styled from "styled-components";

interface TitleHeaderProps {
  title: string;
}

const TitleHeader = ({ title }: TitleHeaderProps) => {
  return <Title>{title}</Title>;
};

export default TitleHeader;

const Title = styled.h1`
  font-size: 3.6rem;
  font-weight: 700;
  text-align: center;
  color: #000;
  margin: 0;
  padding: 6rem 0 4rem;
  letter-spacing: 0.1em;

  @media (max-width: 768px) {
    font-size: 2.4rem;
    padding: 4rem 0 3rem;
  }
`;
