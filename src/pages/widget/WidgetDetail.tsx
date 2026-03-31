import { useState, useEffect, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import styled from "styled-components";
import { Button } from "@sellkit/shared_ui";
import { Monitor, Laptop, Smartphone, PanelLeft } from "lucide-react";
import toast from "react-hot-toast";
import {
  getTemplate,
  templateRegistry,
} from "@/features/widget/components/templates/templateRegistry";
import TemplateSelector from "@/features/widget/components/templates/TemplateSelector";
import { useWidgetDetail, useWidgetCreateOrUpdate } from "@/features/widget";
import WidgetPagination from "@/features/widget/components/pagination/WidgetPagination";
import { useBoardDetail } from "@/features/board";
import { InfoCircledIcon } from "@radix-ui/react-icons";
import { useWidgetConfigStore } from "@/shared/stores/widgetConfigStore";

/**
 * 위젯 상세 페이지 (생성/수정 통합)
 * - widgetUID가 있으면 수정 모드
 * - widgetUID가 없으면 생성 모드
 */
const WidgetDetail = () => {
  const { boardUID, widgetUID } = useParams<{
    boardUID: string;
    widgetUID?: string;
  }>();
  const navigate = useNavigate();
  const isEditMode = !!widgetUID;

  // 수정 모드일 때 기존 위젯 데이터 가져오기
  const { data: widgetData, isLoading } = useWidgetDetail(
    boardUID || "",
    widgetUID,
    {
      enabled: isEditMode && !!boardUID,
    },
  );

  // 게시판 정보 조회 (제출폼 게시판 여부 확인용)
  const { data: boardData } = useBoardDetail(boardUID, {
    enabled: !!boardUID,
  });

  // 제출폼 게시판 여부 확인
  const isSubmissionFormBoard = boardData?.data?.useSubmissionForm === "Y";

  // boardData를 widgetConfigStore에 저장 (템플릿 뷰어에서 boardConfig 접근 가능하도록)
  useEffect(() => {
    if (boardData?.data && boardUID) {
      useWidgetConfigStore.getState().setConfig(`preview-${boardUID}`, {
        boardConfig: boardData.data,
        widgetConfig: null as any,
      });
    }
  }, [boardData, boardUID]);

  const [selectedTemplateId, setSelectedTemplateId] = useState<string>("");
  const [widgetName, setWidgetName] = useState<string>("");
  const [widgetConfig, setWidgetConfig] = useState<any>({});
  const [deviceMode, setDeviceMode] = useState<"desktop" | "tablet" | "mobile">(
    "desktop",
  );
  const [isFullPreview, setIsFullPreview] = useState(false);

  // 위젯 생성/수정 mutation
  const { mutate: saveWidget, isPending: isSaving } = useWidgetCreateOrUpdate(
    boardUID || "",
    widgetUID,
    {
      onSuccess: () => {
        const message = isEditMode
          ? "위젯이 수정되었습니다"
          : "위젯이 생성되었습니다";
        toast(message);

        navigate(`/board/${boardUID}/widget`);
      },
      onError: error => {
        toast(`위젯 저장 실패: ${error.message}`);
      },
    },
  );

  // 수정 모드일 때 기존 데이터로 초기화
  useEffect(() => {
    if (isEditMode && widgetData?.data) {
      setSelectedTemplateId(widgetData.data.templateId);
      setWidgetName(widgetData.data.widgetName || "");
      setWidgetConfig(widgetData.data.config || {});
    }
  }, [isEditMode, widgetData]);

  const handleBack = () => {
    navigate(`/board/${boardUID}/widget`);
  };

  const handleSave = () => {
    // 유효성 검사
    if (!selectedTemplateId) {
      toast("템플릿을 선택하세요");
      return;
    }

    if (!widgetName.trim()) {
      toast("위젯 이름을 입력하세요");
      return;
    }

    if (!boardUID) {
      toast("게시판 정보가 없습니다");
      return;
    }

    // 위젯 데이터 생성
    const widgetData = {
      boardUID,
      widgetName: widgetName.trim(),
      templateId: selectedTemplateId,
      config: widgetConfig,
    };

    // API 호출
    saveWidget(widgetData);
  };

  const handleTemplateChange = (templateId: string) => {
    setSelectedTemplateId(templateId);

    // 템플릿 변경 시 해당 템플릿의 기본 config로 초기화 (registry에서 가져옴)
    const template =
      templateRegistry[templateId as keyof typeof templateRegistry];
    if (template) {
      setWidgetConfig(template.defaultConfig);
    }
  };

  // ConfigPanel 메모이제이션 (widgetName 변경 시 리렌더링 방지)
  const configPanel = useMemo(() => {
    if (!selectedTemplateId) {
      return (
        <ConfigPlaceholder>
          <p>템플릿을 선택하세요</p>
        </ConfigPlaceholder>
      );
    }

    // registry에서 ConfigPanel 컴포넌트를 동적으로 가져옴
    const template =
      templateRegistry[selectedTemplateId as keyof typeof templateRegistry];
    if (template) {
      const ConfigPanel = template.configPanel;
      return <ConfigPanel config={widgetConfig} onChange={setWidgetConfig} />;
    }

    return null;
  }, [selectedTemplateId, widgetConfig]);

  // 프리뷰 섹션 메모이제이션 (widgetName 변경 시 리렌더링 방지)
  const previewSection = useMemo(() => {
    if (!selectedTemplateId) {
      return (
        <EmptyPreview>
          <p>좌측에서 템플릿을 선택하세요</p>
        </EmptyPreview>
      );
    }

    const template = getTemplate(selectedTemplateId);
    if (!template) {
      return <p>템플릿을 찾을 수 없습니다.</p>;
    }

    const TemplateComponent = template.component;
    return (
      <PreviewWrapper $deviceMode={deviceMode}>
        <TemplateComponent
          widgetConfig={widgetConfig}
          boardConfig={boardData?.data}
        />
        {(widgetConfig as any)?.usePagination === true && (
          <WidgetPagination
            currentPage={1}
            totalPages={5}
            onPageChange={() => {}}
          />
        )}
      </PreviewWrapper>
    );
  }, [selectedTemplateId, widgetConfig, deviceMode, boardData?.data]);

  if (isEditMode && isLoading) {
    return (
      <ScrollAreaWrapper>
        <Container>
          <p>로딩 중...</p>
        </Container>
      </ScrollAreaWrapper>
    );
  }

  return (
    <ScrollAreaWrapper>
      <Container>
        <Header>
          <Button onClick={handleBack}>← 위젯 목록</Button>
          {/* <HeaderTitle>{isEditMode ? "위젯 수정" : "위젯 생성"}</HeaderTitle> */}
          <Button
            className="btn--primary"
            onClick={handleSave}
            disabled={isSaving}
          >
            {isSaving ? "저장 중..." : isEditMode ? "수정" : "저장"}
          </Button>
        </Header>

        <ContentWrapper $isFullPreview={isFullPreview}>
          {/* 좌측: 템플릿 선택 + Config */}
          <LeftPanel $hidden={isFullPreview}>
            <PanelTitle>템플릿 설정</PanelTitle>

            {/* 위젯 이름 */}
            <Section>
              <SectionLabel>위젯 이름</SectionLabel>
              <WidgetNameInput
                type="text"
                placeholder="예: 메인 갤러리, 공지사항 리스트"
                value={widgetName}
                onChange={e => setWidgetName(e.target.value)}
              />
            </Section>

            {/* 템플릿 선택 */}
            <Section>
              <SectionLabel>템플릿 선택</SectionLabel>
              {isSubmissionFormBoard && (
                <InfoBox>
                  <InfoIcon>
                    <InfoCircledIcon />
                  </InfoIcon>
                  <InfoText>
                    이 게시판은 게시물 특수 설정의 제출폼 게시판으로 설정되어,
                    템플릿 선택과 무관하게 제출 폼만 표시됩니다.
                  </InfoText>
                </InfoBox>
              )}
              <TemplateSelector
                selectedTemplateId={selectedTemplateId}
                onTemplateSelect={handleTemplateChange}
              />
            </Section>

            {/* Config 영역 (템플릿 선택 후 표시) */}
            {selectedTemplateId && (
              <Section>
                <SectionLabel>위젯 설정</SectionLabel>
                {configPanel}
              </Section>
            )}
          </LeftPanel>

          {/* 우측: 프리뷰 */}
          <RightPanel>
            <PreviewHeader>
              <PreviewHeaderLeft>
                <ToggleButton
                  onClick={() => setIsFullPreview(!isFullPreview)}
                  title={isFullPreview ? "설정 패널 보기" : "전체 화면 보기"}
                  $active={isFullPreview}
                >
                  <PanelLeft size={20} />
                </ToggleButton>
              </PreviewHeaderLeft>
              {/* 디바이스 토글 */}
              <DeviceToggle>
                <DeviceButton
                  $active={deviceMode === "desktop"}
                  onClick={() => setDeviceMode("desktop")}
                  disabled={!selectedTemplateId}
                  title="데스크톱"
                >
                  <Monitor size={20} />
                </DeviceButton>
                <DeviceButton
                  $active={deviceMode === "tablet"}
                  onClick={() => setDeviceMode("tablet")}
                  disabled={!selectedTemplateId}
                  title="태블릿"
                >
                  <Laptop size={20} />
                </DeviceButton>
                <DeviceButton
                  $active={deviceMode === "mobile"}
                  onClick={() => setDeviceMode("mobile")}
                  disabled={!selectedTemplateId}
                  title="모바일"
                >
                  <Smartphone size={20} />
                </DeviceButton>
              </DeviceToggle>
            </PreviewHeader>
            <PreviewArea>{previewSection}</PreviewArea>
          </RightPanel>
        </ContentWrapper>
      </Container>
    </ScrollAreaWrapper>
  );
};

const ScrollAreaWrapper = styled.div`
  position: fixed !important;
  inset: 10px;
  z-index: 10000;
  width: unset;
  height: unset;
  background-color: #f0f3f9;
`;

const Container = styled.div`
  width: 100%;
  height: 100%;
  background-color: var(--gray-0);
  padding: 24px;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
`;

const ContentWrapper = styled.div<{ $isFullPreview?: boolean }>`
  display: flex;
  gap: ${props => (props.$isFullPreview ? "0" : "24px")};
  height: calc(100vh - 125px);
  transition: gap 0.3s ease;
`;

const LeftPanel = styled.div<{ $hidden?: boolean }>`
  flex: 0 0 ${props => (props.$hidden ? "0px" : "400px")};
  background-color: #fff;
  border-radius: 8px;
  padding: ${props => (props.$hidden ? "0" : "20px")};
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);
  overflow: auto;
  height: 100%;
  opacity: ${props => (props.$hidden ? "0" : "1")};
  transition: all 0.3s ease;
`;

const RightPanel = styled.div`
  flex: 1;
  background-color: #fff;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);
  overflow-y: auto;
  height: 100%;
`;

const PreviewHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 12px;

  position: sticky;
  top: 0;
  /* background-color: var(--gray-0); */
  z-index: 1000;
`;

const PreviewHeaderLeft = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
`;

const ToggleButton = styled.button<{ $active?: boolean }>`
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 8px;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background-color: var(--gray-100);
  }

  svg {
    display: block;
    transition: transform 0.3s ease;
  }
`;

const PanelTitle = styled.h3`
  font-size: 1.8rem;
  font-weight: 600;
  margin: 0;
  margin-bottom: 20px;
`;

const DeviceToggle = styled.div`
  display: flex;
  gap: 8px;
  background-color: var(--gray-100);
  padding: 4px;
  border-radius: 8px;
`;

const DeviceButton = styled.button<{ $active?: boolean }>`
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 8px 12px;
  background-color: ${props => (props.$active ? "#fff" : "transparent")};
  border: none;
  border-radius: 6px;
  color: ${props =>
    props.$active ? "var(--primaryColor)" : "var(--gray-600)"};
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: ${props =>
    props.$active ? "0 1px 3px rgba(0, 0, 0, 0.1)" : "none"};

  &:hover:not(:disabled) {
    background-color: ${props => (props.$active ? "#fff" : "var(--gray-200)")};
    color: ${props =>
      props.$active ? "var(--primaryColor)" : "var(--gray-800)"};
  }

  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }

  svg {
    display: block;
  }
`;

const Section = styled.div`
  margin-bottom: 24px;

  &:last-child {
    margin-bottom: 0;
  }
`;

const SectionLabel = styled.label`
  display: block;
  font-size: 1.4rem;
  font-weight: 600;
  margin-bottom: 8px;
  color: var(--gray-700);
`;

const WidgetNameInput = styled.input`
  width: 100%;
  padding: 10px 12px;
  font-size: 1.4rem;
  border: 1px solid var(--gray-300);
  border-radius: 6px;
  transition: all 0.2s ease;

  &:focus {
    outline: none;
    border-color: var(--primaryColor);
    box-shadow: 0 0 0 3px rgba(var(--primaryColor-rgb), 0.1);
  }

  &::placeholder {
    color: var(--gray-400);
  }
`;

const ConfigPlaceholder = styled.div`
  padding: 20px;
  background-color: var(--gray-50);
  border-radius: 6px;
  border: 1px dashed var(--gray-300);

  p {
    margin-bottom: 8px;
    font-size: 1.3rem;
    color: var(--gray-600);
  }
`;

const PreviewArea = styled.div`
  min-height: 500px;
  display: flex;
  justify-content: center;
  padding-top: 20px;
  border-top: 2px solid var(--gray-200);
`;

const PreviewWrapper = styled.div<{
  $deviceMode: "desktop" | "tablet" | "mobile";
}>`
  width: ${props => {
    switch (props.$deviceMode) {
      case "mobile":
        return "375px";
      case "tablet":
        return "1024px";
      case "desktop":
      default:
        return "100%";
    }
  }};
  background-color: #fff;
  border-radius: 8px;
  overflow: hidden;
  transition: width 0.3s ease;
  box-shadow: ${props =>
    props.$deviceMode !== "desktop"
      ? "0 4px 12px rgba(0, 0, 0, 0.15)"
      : "none"};
  container-type: inline-size;
  container-name: preview;
  padding: 20px;
`;

const EmptyPreview = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 400px;
  background-color: var(--gray-50);
  border-radius: 8px;
  border: 2px dashed var(--gray-300);

  p {
    font-size: 1.6rem;
    color: var(--gray-500);
  }
`;

const InfoBox = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 12px;
  margin-bottom: 12px;
  background-color: #f0f7ff;
  border: 1px solid #b3d9ff;
  border-radius: 6px;
  font-size: 1.3rem;
  line-height: 1.5;
`;

const InfoIcon = styled.div`
  flex-shrink: 0;
  color: #0066cc;
  margin-top: 2px;

  svg {
    width: 16px;
    height: 16px;
  }
`;

const InfoText = styled.p`
  margin: 0;
  color: #0066cc;
  font-size: 1.3rem;
  line-height: 1.5;
`;

export default WidgetDetail;
