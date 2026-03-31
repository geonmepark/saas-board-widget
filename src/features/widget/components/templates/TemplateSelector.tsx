import styled from "styled-components";
import { templateRegistry } from "./templateRegistry";

interface TemplateSelectorProps {
  selectedTemplateId: string;
  onTemplateSelect: (templateId: string) => void;
}

const TemplateSelector = ({
  selectedTemplateId,
  onTemplateSelect,
}: TemplateSelectorProps) => {
  return (
    <Grid>
      {Object.entries(templateRegistry).map(([id, template]) => {
        const Icon = template.icon;
        const isSelected = selectedTemplateId === id;

        return (
          <TemplateButton
            key={id}
            $selected={isSelected}
            onClick={() => onTemplateSelect(id)}
            type="button"
          >
            <IconWrapper $selected={isSelected}>
              <Icon size={20} />
            </IconWrapper>
            <TemplateName>{template.config.name}</TemplateName>
          </TemplateButton>
        );
      })}
    </Grid>
  );
};

export default TemplateSelector;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;

  @media (max-width: 768px) {
    grid-template-columns: repeat(2, 1fr);
  }
`;

const TemplateButton = styled.button<{ $selected: boolean }>`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 14px 10px;
  background-color: ${props => (props.$selected ? "#EBF5FF" : "#fff")};
  border: 1px solid
    ${props => (props.$selected ? "var(--primaryColor)" : "var(--gray-300)")};
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
  }

  &:active {
    transform: translateY(0);
  }
`;

const IconWrapper = styled.div<{ $selected: boolean }>`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 34px;

  border-radius: 8px;
  color: ${props =>
    props.$selected ? "var(--primaryColor)" : "var(--gray-600)"};
  transition: all 0.2s ease;
`;

const TemplateName = styled.span`
  font-size: 1.3rem;
  font-weight: 600;
  color: var(--gray-800);
`;
