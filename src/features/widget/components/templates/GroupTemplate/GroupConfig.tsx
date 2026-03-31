import styled from "styled-components";
// import { type GroupConfig } from "./group.config";

// interface GroupConfigProps {
//   config: GroupConfig;
//   onChange: (config: GroupConfig) => void; // 실시간 프리뷰용
//   onSubmit?: (config: GroupConfig) => void; // 최종 제출용 (서버 통신)
// }
// { config, onChange, onSubmit }: GroupConfigProps

/**
 * 그룹형 템플릿 설정 패널
 * - 현재는 별도 설정이 필요하지 않음 (향후 확장 가능)
 * - 카테고리와 해시태그는 게시판 설정에서 관리
 * - UI는 고정되어 있음
 */
const GroupConfigPanel = () => {
  return (
    <Container>
      <InfoBox>
        <InfoTitle>그룹형 템플릿</InfoTitle>
        <InfoText>
          그룹형 템플릿은 게시판의 카테고리 설정에 따라 자동으로 섹션이
          생성됩니다.
        </InfoText>
        <InfoText>
          별도의 템플릿 설정이 필요하지 않으며, 게시판 설정에서 카테고리와
          해시태그를 관리하실 수 있습니다.
        </InfoText>
      </InfoBox>

      <FeatureList>
        <FeatureTitle>주요 기능</FeatureTitle>
        <FeatureItem>✓ 카테고리별 섹션 자동 생성</FeatureItem>
        <FeatureItem>✓ Swiper를 통한 가로 스크롤</FeatureItem>
        <FeatureItem>
          ✓ 반응형 레이아웃 (PC 3개, 태블릿 2.5개, 모바일 1.5개)
        </FeatureItem>
        <FeatureItem>✓ 해시태그 필터 지원</FeatureItem>
        <FeatureItem>✓ 섹션별 전체보기 버튼</FeatureItem>
      </FeatureList>
    </Container>
  );
};

export default GroupConfigPanel;

// Styled Components
const Container = styled.div`
  padding: 2rem;
  display: flex;
  flex-direction: column;
  gap: 2.4rem;
`;

const InfoBox = styled.div`
  padding: 2rem;
  background-color: var(--gray-50);
  border: 1px solid var(--gray-200);
  border-radius: 8px;
`;

const InfoTitle = styled.h3`
  font-size: 1.6rem;
  font-weight: 700;
  color: var(--gray-900);
  margin-bottom: 1.2rem;
`;

const InfoText = styled.p`
  font-size: 1.4rem;
  line-height: 1.6;
  color: var(--gray-700);
  margin-bottom: 0.8rem;

  &:last-child {
    margin-bottom: 0;
  }
`;

const FeatureList = styled.div`
  padding: 2rem;
  background-color: white;
  border: 1px solid var(--gray-200);
  border-radius: 8px;
`;

const FeatureTitle = styled.h4`
  font-size: 1.5rem;
  font-weight: 600;
  color: var(--gray-900);
  margin-bottom: 1.2rem;
`;

const FeatureItem = styled.div`
  font-size: 1.4rem;
  line-height: 2;
  color: var(--gray-700);
  padding-left: 0.8rem;
`;
