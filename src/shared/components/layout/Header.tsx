import { Flex, IconButton } from "@radix-ui/themes";
import { styled } from "styled-components";
import HideIcon from "@/assets/icons/hideIcon.svg?react";

import { useLocation } from "react-router-dom";
import { Breadcrumbs } from "@sellkit/shared_ui";
import AnchorMenu from "./AnchorMenu";

interface HeaderProps {
  toggleNav: () => void;
  isNavOpen: boolean;
}

const Header = ({ toggleNav, isNavOpen }: HeaderProps) => {
  const { state } = useLocation();
  const title = (state as { title?: string })?.title;
  const { pathname } = useLocation();
  const overrideLast = title ?? undefined;

  return (
    <Container>
      <MenuContainer>
        <Flex align={"center"} gap={"15px"}>
          {pathname !== "/" && pathname !== "/multi/price" && (
            <IconButton
              onClick={toggleNav}
              variant={"ghost"}
              style={{ padding: 0, backgroundColor: "transparent" }} // ! 일단 백그라운드 컬러 없애기
            >
              <RotatingIcon $open={isNavOpen} />
            </IconButton>
          )}
          <Breadcrumbs overrideLastLabel={overrideLast} />
        </Flex>
        <AnchorMenu />
      </MenuContainer>
    </Container>
  );
};

export default Header;

const Container = styled.div`
  display: flex;
  align-items: center;
  max-height: 7.4rem;
  background-color: #fff;
  border-radius: 1.5rem;
  margin-bottom: 1rem;
`;

const MenuContainer = styled.div`
  display: flex;
  width: 100%;
  justify-content: space-between;
  padding: 2.5rem;
`;

const RotatingIcon = styled(HideIcon)<{ $open: boolean }>`
  transition: transform 0.3s ease;
  transform: rotate(${({ $open }) => ($open ? "0deg" : "180deg")});
`;
