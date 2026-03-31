import { useState } from "react";
import styled from "styled-components";
// import LogoIcon from "@/assets/icons/logoIcon.svg?react";
import LogoIcon from "@/assets/icons/LogoIconV2.svg?react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { ScrollArea } from "@radix-ui/themes";
import Nav from "./Nav";
import Header from "./Header";
import Footer from "./Footer";

const Dashboard = () => {
  const { pathname } = useLocation();

  const navigate = useNavigate();

  const [isNavOpen, setIsNavOpen] = useState(true);
  // ! 페이지 이동 시 애니메이션 제거하기 위한 플래그
  const [animateNav, setAnimateNav] = useState(false);

  const toggleNav = () => {
    setIsNavOpen(prev => !prev);
    setAnimateNav(true);
  };

  return (
    <Container>
      <NavArea>
        <LogoArea $isOpen={isNavOpen} $animate={animateNav}>
          <LogoBox
            onClick={() => {
              if (pathname !== "/") {
                setIsNavOpen(true);
                setAnimateNav(false);
                navigate("/");
              }
            }}
          >
            <LogoIcon width={50} height={50} />
          </LogoBox>
        </LogoArea>
        <Nav isNavOpen={isNavOpen} animateNav={animateNav} />
      </NavArea>
      <Main>
        <Header toggleNav={toggleNav} isNavOpen={isNavOpen} />
        <Content id="dashboard-content" scrollbars={"vertical"} type={"scroll"}>
          <Outlet />
        </Content>
        <Footer />
      </Main>
    </Container>
  );
};

export default Dashboard;

const Container = styled.div`
  display: flex;
  background-color: #f0f3f9;
  height: 100vh;
`;

const NavArea = styled.div`
  padding-top: 10px;
  padding-left: 10px;
  min-width: 90px;
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

const Main = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 10px;
`;
const Content = styled(ScrollArea)`
  flex: 1;
`;

const LogoArea = styled.div<{ $isOpen: boolean; $animate: boolean }>`
  padding: 1.2rem 1.6rem;
  display: flex;
  align-items: center;
  max-height: 7.4rem;
  gap: 20px;
  border-radius: 1.5rem;
  background-color: #fff;
  clip-path: ${({ $isOpen }) =>
    $isOpen ? `inset(0 0 0 0)` : `inset(0 calc(100% - 8.2rem) 0 0)`};
  /* 로고 width + padding 1.6rem 더해서 빼기 */
  transition: ${({ $animate }) => ($animate ? "clip-path 0.3s ease" : "none")};
`;

const LogoBox = styled.div`
  width: 5rem;
  height: 5rem;
  aspect-ratio: 1;
  border-radius: 0.8rem;
  cursor: pointer;
`;
