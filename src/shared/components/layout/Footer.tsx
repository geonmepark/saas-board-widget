import styled from "styled-components";
import EntwizLogo from "@/assets/icons/entwiz.svg?react";
import LinkIcon from "@/assets/icons/linkIcon.svg?react";
import { Flex, Text } from "@radix-ui/themes";
import { CommonIcon } from "@sellkit/shared_ui";

const Footer = () => {
  const handleUrlClick = () => {
    window.open("https://www.entwiz.com/", "_blank");
  };

  return (
    <FooterContainer>
      <LogoContainer>
        <LogoBox>
          <EntwizLogo />
        </LogoBox>
        <TextBox>
          <FirstRow>
            <CustomText>{"(주)엔트위즈소프트"}</CustomText>
            <VerticalDivider />
            <CustomText>{"대표자명 : 유철웅"}</CustomText>
            <VerticalDivider />
            <CustomText>{"통신판매업 신고번호 : 서울금천-0068"}</CustomText>
            <VerticalDivider />
            <CustomText>{"사업자등록번호 : 113-86-58651"}</CustomText>
          </FirstRow>
          <SecondRow>
            <CustomText>{"대표 전화번호 : 1666-7926"}</CustomText>
            <VerticalDivider />
            <CustomText>{"대표 이메일 : agency@entwiz.com"}</CustomText>
            <VerticalDivider />
            <CustomText>
              {
                "사업장 주소 : 서울 금천구 가산디지털1로 181 가산 더블유센터 505호"
              }
            </CustomText>
          </SecondRow>
        </TextBox>
      </LogoContainer>
      <RightBox>
        <UrlContainer onClick={handleUrlClick}>
          <Flex gap={"0.2rem"}>
            <CustomText style={{ color: "#222" }}>
              https://www.entwiz.com/
            </CustomText>
            <CommonIcon SVGIcon={LinkIcon} size={12} />
          </Flex>
        </UrlContainer>
        <CustomText style={{ color: "#999" }}>
          {"© 2025 SELLKIT. All rights Reserved."}
        </CustomText>
      </RightBox>
    </FooterContainer>
  );
};

export default Footer;

const FooterContainer = styled.footer`
  margin-top: 1rem;
  padding: 2rem;
  font-size: 1.2rem;
  line-height: 1;
  font-weight: 500;
  color: #666;
  border-radius: 1.5rem;
  background-color: #fff;
  text-align: center;
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const LogoContainer = styled.div`
  display: flex;
  gap: 2rem;
`;

const LogoBox = styled.div`
  max-width: 16.3rem;
  width: 100%;
  height: 3.1rem;
`;

const TextBox = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
`;

const FirstRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.8rem;
`;

const SecondRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.8rem;
`;

const VerticalDivider = styled.div`
  width: 1px;
  height: 1rem;
  background-color: #ccc;
`;

const CustomText = styled(Text)`
  font-size: 1.2rem;
  line-height: 1;
  font-weight: 500;
`;

const RightBox = styled.div`
  display: flex;
  align-items: flex-end;
  flex-direction: column;
  gap: 0.8rem;
`;

const UrlContainer = styled.div`
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    text-decoration: underline;
    text-decoration-color: #222;
    text-underline-offset: 2px;
  }
`;
