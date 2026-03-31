import { Avatar, Button, DropdownMenu } from "@radix-ui/themes";
import UserIcon from "@/assets/icons/userIcon.svg?react";
import LogoutIcon from "@/assets/icons/logoutIcon.svg?react";
import styled from "styled-components";

import { useAuth } from "@sellkit/shared_ui";
import { cookieNames } from "@/shared/api/client";

const AnchorMenu = () => {
  const { logout, decodedToken } = useAuth(cookieNames);
  const handleLogout = () => {
    logout();
  };

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger>
        <Button
          variant={"solid"}
          style={{
            background: "transparent",
            color: "#000",
            display: "flex",
            gap: "10px",
          }}
        >
          <Avatar
            radius="full"
            src={decodedToken?.profileImage}
            fallback={<UserIcon />}
            color="gray"
            size={"2"}
          />
          {decodedToken?.name || "관리자"} 님
          <DropdownMenu.TriggerIcon />
        </Button>
      </DropdownMenu.Trigger>
      <Menu variant={"solid"} sideOffset={5} align={"end"}>
        <MenuItem onClick={handleLogout}>
          <LogoutIcon />
          로그아웃
        </MenuItem>
      </Menu>
    </DropdownMenu.Root>
  );
};

export default AnchorMenu;

const Menu = styled(DropdownMenu.Content)`
  min-width: 16rem;
  background-color: #fff !important;

  & .rt-BaseMenuViewport {
    padding: 0;
  }

  & .rt-BaseMenuItem {
    height: unset;
    line-height: unset;
  }
`;
const MenuItem = styled(DropdownMenu.Item)`
  /* 호버 시 배경 & 텍스트 컬러 */
  align-items: center;
  gap: 1rem;
  margin: 1rem;
  padding: 1rem;

  &:hover {
    background-color: var(--hoverColor);
    color: currentColor;

    svg {
      /* stroke-width: 1.5; */
    }
    // ! 이 부분 문제 있어서 다른 방법을 찾아야 될 것 같음
    svg {
      /* fill: currentColor;
      stroke: currentColor; */
      /* stroke-width: 1.5; */
    }
  }
`;
