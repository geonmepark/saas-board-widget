import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import styled from "styled-components";
import DefaultIcon from "@/assets/icons/widgetMenuIcon.svg?react";
import KitRoundedIcon from "@/assets/icons/kitRoundedIcon.svg?react";
import { CommonIcon } from "@sellkit/shared_ui";
import { KitConfig, kits } from "@/shared/config/kits";
import PriceKitIcon from "@/assets/icons/priceKitIcon.svg?react";

export interface NavItem {
  label: string;
  path: string;
  icons?: any;
  children?: NavItem[];
}

interface INavProps {
  isNavOpen: boolean;
  animateNav: boolean;
}

const Nav = ({ isNavOpen, animateNav }: INavProps) => {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  // 지금 열려 있는 킷과, 선택된 2뎁스 상태
  const [openKit, setOpenKit] = useState<string | null>(null);
  const [select2Depth, setSelect2Depth] = useState<NavItem | null>(null);

  // 1depth 클릭 핸들러
  const handleKitClick = (kit: KitConfig) => {
    setOpenKit(kit.key);
    // ! menu length 0이면 임시페이지 라우팅
    if (kit.menu.length === 0) {
      navigate("/");
      return;
    }
    // 첫 2뎁스 선택
    const first2 = kit.menu[0];
    setSelect2Depth(first2);
    // 첫 3뎁스 페이지로 이동
    const first3 = first2.children?.[0];
    if (first3) navigate(first3.path, { replace: true });
  };

  // 2depth 클릭 핸들러
  const handle2Click = (item: NavItem) => {
    setSelect2Depth(item);
    const first3 = item.children?.[0];
    if (first3) navigate(first3.path);
  };

  // 요금안내 클릭 핸들러
  const handlePricingClick = () => {
    setOpenKit("price");
    setSelect2Depth(null);
    navigate("/multi/price");
  };

  useEffect(() => {
    // 요금안내 페이지인지 먼저 확인
    if (pathname.startsWith("/multi/price")) {
      setOpenKit("price");
      setSelect2Depth(null);
      return;
    }
    // 1) 어떤 킷이 이 pathname을 담당하는지 찾기
    const foundKit = kits.find(
      kit =>
        // 킷의 rootPath 혹은 2뎁스 path, 3뎁스 path 와 매칭
        pathname.startsWith(kit.rootPath) ||
        kit.menu.some(
          d2 =>
            pathname.startsWith(d2.path) ||
            d2.children?.some(d3 => pathname.startsWith(d3.path)),
        ),
    );

    if (foundKit) {
      setOpenKit(foundKit.key);

      // 2) 킷 안에서 해당하는 2depth 메뉴 찾기
      const found2 = foundKit.menu.find(
        d2 =>
          pathname.startsWith(d2.path) ||
          d2.children?.some(d3 => pathname.startsWith(d3.path)),
      );

      if (found2) {
        setSelect2Depth(found2);
      } else {
        // 2depth가 URL에 맞지 않으면 첫 번째로 초기화
        setSelect2Depth(foundKit.menu[0]);
      }
    } else {
      // 어떤 킷에도 속하지 않으면 모두 닫기
      setOpenKit(null);
      setSelect2Depth(null);
    }
  }, [pathname]);

  const currentKit = kits.find(k => k.key === openKit);

  return (
    <Wrapper>
      <Container>
        <MenuSection>
          {kits
            // settings 킷은 사이드바에서 제외
            .filter(kit => kit.key !== "setting")
            .map(kit => (
              <MenuBox
                key={kit.key}
                $selected={openKit === kit.key}
                onClick={() => handleKitClick(kit)}
                className={openKit === kit.key && isNavOpen ? "selected" : ""}
              >
                <KitRoundedIcon className="rounded top" />
                <KitRoundedIcon className="rounded bottom" />
                <MenuIcon as={kit.icons} />
                <Text>{kit.label}</Text>
              </MenuBox>
            ))}
        </MenuSection>
        <PricingMenu>
          <MenuBox onClick={handlePricingClick} $selected={openKit === "price"}>
            <MenuIcon as={PriceKitIcon} />
            <Text>요금안내</Text>
          </MenuBox>
        </PricingMenu>
      </Container>
      {currentKit &&
        currentKit.menu.length > 0 && ( // ! menu length 빈배열로 둬서 처리
          <DepthMenu $isOpen={!!openKit && isNavOpen} $animate={animateNav}>
            {/* 2뎁스 */}
            <Depth2MenuBox>
              {currentKit?.menu.map(item => {
                const IconComponent = item.icons || DefaultIcon;
                return (
                  <Depth2Item
                    key={item.label}
                    $active={item === select2Depth}
                    onClick={() => handle2Click(item)}
                  >
                    <Depth2Icon>
                      <CommonIcon
                        SVGIcon={IconComponent}
                        size={16}
                        color={item === select2Depth ? "#8857e3" : "#666"}
                      />
                    </Depth2Icon>

                    <Depth2Text>{item.label}</Depth2Text>
                  </Depth2Item>
                );
              })}
            </Depth2MenuBox>
            <Divider />
            {/* 3뎁스 */}
            <Depth3MenuBox>
              {select2Depth?.children?.map(c => (
                <Depth3Item
                  key={c.path}
                  to={c.path}
                  $active={pathname.includes(c.path)}
                >
                  <Depth2Text>{c.label}</Depth2Text>
                </Depth3Item>
              ))}
            </Depth3MenuBox>
          </DepthMenu>
        )}
      {/* )} */}
    </Wrapper>
  );
};

export default Nav;

const Wrapper = styled.div`
  display: flex;
  height: calc(100% - 94px);
`;

const Container = styled.div`
  flex: 0 0 80px; /* 사이드바 고정 너비 */
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  /* gap: 10px; */

  /* //& rounded 기본 style */
  .rounded {
    display: none;
    position: absolute;
    top: -10px;
    right: 0;
    transform: rotate(90deg);
    &.bottom {
      transform: unset;
      top: unset;
      bottom: -10px;
      right: 0;
    }
  }

  /* // & selected 됐을 때 적용 */
  .selected {
    border-radius: 15px 0 0 15px;
    .rounded {
      display: block;
    }
  }

  /* // & selected가 됐는데 첫 요소 일 경우 */
  & > div:first-of-type > div:first-of-type.selected {
    border-radius: 15px 0 0 15px;
    .rounded {
      &.top {
        top: 0;
        right: -10px;
        transform: rotate(-90deg);
      }
    }
  }
`;

const MenuSection = styled.div`
  display: flex;
  flex-direction: column;
`;

const PricingMenu = styled.div`
  display: flex;
  flex-direction: column;
`;

const MenuBox = styled.div<{ $selected?: boolean }>`
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 5px;
  justify-content: center;
  align-items: center;
  width: 100%;
  min-width: 80px;
  height: 98px;
  /* background-color: #fff; */
  border-radius: 15px;

  cursor: pointer;
  background: ${({ $selected }) => ($selected ? "#fff" : "transparent")};
  &:hover {
    /* transform: scale(1.05); */
    &:not(.selected) {
      transform: scale(1.03);
      /* transition: transform 0.2s; */
    }
  }
`;

const MenuIcon = styled.div`
  width: 50px;
  height: 50px;
  border-radius: 8px;
`;

const DepthMenu = styled.div<{ $isOpen: boolean; $animate: boolean }>`
  flex: 0 0 auto;
  max-width: ${({ $isOpen }) => ($isOpen ? `calc(100% - 80px)` : `0`)};
  overflow: hidden;
  display: flex;
  background: #fff;
  border-radius: 8px;
  transition: ${({ $animate }) => ($animate ? "max-width 0.3s ease" : "none")};
`;

const Depth2Item = styled.div<{ $active: boolean }>`
  text-decoration: none;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  width: 65px;
  aspect-ratio: 1;
  gap: 5px;
  border-radius: 5px;
  background: ${({ $active }) => ($active ? "#f3f7ff" : "transparent")};
  &:hover {
    background: #f3f7ff;
    & > p {
      color: #8857e3;
    }
    & > div > svg {
      fill: #8857e3;
    }
  }
  & > p {
    color: ${({ $active }) => $active && "#8857e3"};
    font-weight: 600;
  }
`;

const Text = styled.p`
  font-size: 1.4rem;
  color: #666;
  font-weight: 600;
`;

const Depth2Text = styled.p`
  font-size: 1.4rem;
  color: #666;
  font-weight: 500;
`;

const Depth2Icon = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  width: 2.4rem;
  aspect-ratio: 1;
`;

const Depth2MenuBox = styled.div`
  display: flex;
  flex-direction: column;
  gap: 5px;
  max-width: 85px;
  padding: 10px;
`;

const Divider = styled.div`
  border-right: 1px solid #eee;
`;

const Depth3MenuBox = styled.div`
  min-width: 215px;
  padding: 15px;
  display: flex;
  flex-direction: column;
  gap: 2px;
`;

const Depth3Item = styled(Link)<{ $active: boolean }>`
  text-decoration: none;
  display: flex;
  flex-direction: column;
  width: 100%;
  border-radius: 5px;
  padding: 13px;
  background: ${({ $active }) => ($active ? "#f3f7ff" : "transparent")};
  &:hover {
    background: #f3f7ff;
    & > p {
      color: #8857e3;
    }
  }

  & > p {
    color: ${({ $active }) => $active && "#8857e3"};
    font-weight: 600;
  }
`;
