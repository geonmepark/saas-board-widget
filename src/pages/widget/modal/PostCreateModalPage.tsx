import { useParams } from "react-router-dom";
import { useEffect } from "react";
import WebPostCreateModal from "@/features/post/components/modal/WebPostCreateModal";
import styled from "styled-components";
import { useAuthStore } from "@/shared/stores/authStore";
import { useWidgetConfigStore } from "@/shared/stores/widgetConfigStore";
import { useWebWidgetConfig } from "@/features/widget";

/**
 * 게시글 작성 모달 전용 페이지 (팝업 iframe용)
 * - 부모 창에서 독립적인 팝업 iframe으로 렌더링
 * - 모달이 닫히면 부모 창에 CLOSE_BOARD_MODAL 메시지 전송
 */
const PostCreateModalPage = () => {
  const { widgetUID } = useParams<{ widgetUID: string }>();

  // Zustand store에서 인증 정보 가져오기
  const { initializeFromSDK, isInitialized } = useAuthStore();

  // SDK로부터 TOKEN_INIT 메시지 수신 (AuthStore에서 처리)
  useEffect(() => {
    initializeFromSDK();
  }, [initializeFromSDK]);

  /**
   * Web Widget Config 조회 (자동으로 widgetConfigStore에 동기화)
   */
  useWebWidgetConfig(widgetUID, {
    enabled: !!widgetUID && isInitialized,
  });

  /**
   * Zustand store에서 config 데이터 가져오기
   */
  const boardConfig = useWidgetConfigStore(state =>
    state.getBoardConfig(widgetUID || ""),
  );
  const boardUID = useWidgetConfigStore(state =>
    state.getBoardUID(widgetUID || ""),
  );

  // 모달 닫기 핸들러
  const handleClose = () => {
    // 부모 창에 팝업 닫기 메시지 전송
    window.parent.postMessage(
      {
        type: "CLOSE_BOARD_MODAL",
        modalId: "post-create",
      },
      "*",
    );
  };

  // if (!boardUID) {
  //   return (
  //     <ErrorContainer>
  //       {/* <p>잘못된 위젯 UID입니다.</p> */}
  //       <p>위젯 UID: {widgetUID}</p>
  //     </ErrorContainer>
  //   );
  // }

  return (
    <ModalPageContainer>
      <WebPostCreateModal
        open
        onOpenChange={open => {
          if (!open) {
            handleClose();
          }
        }}
        boardUID={boardUID || ""}
        boardConfig={boardConfig || undefined}
      />
    </ModalPageContainer>
  );
};

export default PostCreateModalPage;

const ModalPageContainer = styled.div`
  width: 100vw;
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: transparent;
`;
