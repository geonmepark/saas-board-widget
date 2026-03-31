import { useState } from "react";
import styled from "styled-components";
import {
  getTemplateList,
  getTemplate,
} from "@/features/widget/components/templates/templateRegistry";

/**
 * 템플릿 뷰어 페이지
 * - 모든 템플릿의 UI를 확인할 수 있는 개발/테스트용 페이지
 * - 특정 path로만 접근 가능 (/widget/template-viewer)
 * - 대시보드 레이아웃 없이 전체 페이지 사용
 */
const TemplateViewer = () => {
  const templateList = getTemplateList();
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(
    templateList[0]?.id || "",
  );

  const selectedTemplate = getTemplate(selectedTemplateId);

  if (templateList.length === 0) {
    return (
      <Container>
        <ErrorContainer>등록된 템플릿이 없습니다.</ErrorContainer>
      </Container>
    );
  }

  const TemplateComponent = selectedTemplate?.component;

  return (
    <Container>
      <Header>
        <Title>템플릿 뷰어</Title>
        <SelectWrapper>
          <Label>템플릿 선택:</Label>
          <Select
            value={selectedTemplateId}
            onChange={e => setSelectedTemplateId(e.target.value)}
          >
            {templateList.map(template => (
              <option key={template.id} value={template.id}>
                {template.name} - {template.description}
              </option>
            ))}
          </Select>
        </SelectWrapper>
      </Header>

      <TemplatePreviewArea>
        {TemplateComponent ? (
          <TemplateComponent />
        ) : (
          <ErrorContainer>선택한 템플릿을 찾을 수 없습니다.</ErrorContainer>
        )}
      </TemplatePreviewArea>
    </Container>
  );
};

export default TemplateViewer;

const Container = styled.div`
  width: 100%;
  min-height: 100vh;
  background-color: #f5f5f5;
  display: flex;
  flex-direction: column;
`;

const Header = styled.div`
  position: sticky;
  top: 0;
  z-index: 100;
  background-color: #fff;
  padding: 2rem;
  border-bottom: 1px solid #e0e0e0;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
`;

const Title = styled.h1`
  font-size: 2.4rem;
  font-weight: 700;
  color: #333;
  margin-bottom: 1.6rem;
`;

const SelectWrapper = styled.div`
  display: flex;
  align-items: center;
  gap: 1.2rem;
`;

const Label = styled.label`
  font-size: 1.4rem;
  font-weight: 600;
  color: #555;
  white-space: nowrap;
`;

const Select = styled.select`
  flex: 1;
  max-width: 50rem;
  padding: 1rem 1.6rem;
  font-size: 1.4rem;
  border: 1px solid #ccc;
  border-radius: 4px;
  background-color: #fff;
  cursor: pointer;
  transition: border-color 0.2s;

  &:hover {
    border-color: #999;
  }

  &:focus {
    outline: none;
    border-color: #007bff;
    box-shadow: 0 0 0 3px rgba(0, 123, 255, 0.1);
  }
`;

const TemplatePreviewArea = styled.div`
  flex: 1;
  padding: 2rem;
  background-color: #fff;
  margin: 2rem;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  overflow: auto;
`;

const ErrorContainer = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 40rem;
  font-size: 1.6rem;
  color: var(--primaryColor);
`;
