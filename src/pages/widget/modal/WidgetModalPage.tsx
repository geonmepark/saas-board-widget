import { useParams, useSearchParams } from "react-router-dom";
import { useEffect, useState } from "react";
import styled from "styled-components";
import { useAuthStore } from "@/shared/stores/authStore";
import { useWidgetConfigStore } from "@/shared/stores/widgetConfigStore";
import WidgetModalShell from "@/features/widget/components/modal/WidgetModalShell";
import { Button } from "@radix-ui/themes";

// Modal Components
import WebPostCreateModal from "@/features/post/components/modal/WebPostCreateModal";
import WebPostUpdateModal from "@/features/post/components/modal/WebPostUpdateModal";
import DeleteConfirmModal from "@/shared/components/modal/DeleteConfirmModal";
import { useWebPostDetail, useWebPostDelete } from "@/features/post";
import { useWebCommentUpdate, useWebCommentDelete } from "@/features/comment";
import { useWebWidgetConfig } from "@/features/widget";
import { portalToast } from "@/shared/utils/portalToast";

// 모달 타입 정의
type ModalType =
  | "post-create"
  | "post-update"
  | "post-delete"
  | "comment-update"
  | "comment-delete";

interface ModalData {
  commentContent?: string;
  isGuestComment?: boolean;
}

/**
 * 통합 위젯 모달 페이지 (팝업 iframe용)
 * - modalType에 따라 다양한 모달을 렌더링
 * - 부모 창에서 독립적인 팝업 iframe으로 렌더링
 * - 모달이 닫히면 부모 창에 CLOSE_BOARD_MODAL 메시지 전송
 */
const WidgetModalPage = () => {
  const { modalType, widgetUID, resourceUID } = useParams<{
    modalType: ModalType;
    widgetUID: string;
    resourceUID?: string;
  }>();
  const [searchParams] = useSearchParams();

  // 추가 파라미터 (댓글용)
  const postUID = searchParams.get("postUID") || "";

  // 모달 데이터 상태 (postMessage로 수신)
  const [modalData, setModalData] = useState<ModalData>({});

  // 삭제 관련 상태
  const [deletePassword, setDeletePassword] = useState("");

  // 댓글 수정 관련 상태
  const [editCommentText, setEditCommentText] = useState("");
  const [editCommentPassword, setEditCommentPassword] = useState("");

  // Zustand store에서 인증 정보 가져오기
  const { initializeFromSDK, isInitialized } = useAuthStore();

  // SDK로부터 TOKEN_INIT 및 MODAL_DATA 메시지 수신
  useEffect(() => {
    initializeFromSDK();

    // MODAL_DATA 메시지 수신
    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === "MODAL_DATA") {
        setModalData(event.data.data || {});

        // 댓글 수정 시 초기 텍스트 설정
        if (event.data.data?.commentContent) {
          setEditCommentText(event.data.data.commentContent);
        }
      }
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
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

  // 게시글 상세 조회 (수정/삭제용)
  const { data: postDetailData } = useWebPostDetail(
    boardUID || "",
    resourceUID || "",
    {
      enabled:
        !!boardUID &&
        !!resourceUID &&
        (modalType === "post-update" || modalType === "post-delete") &&
        isInitialized,
    },
  );

  // 게시글 삭제 mutation
  const { mutate: deletePost, isPending: isDeletingPost } = useWebPostDelete(
    boardUID || "",
    {
      onSuccess: () => {
        portalToast("게시글이 삭제되었습니다.");
        // 부모에게 삭제 완료 알림
        window.parent.postMessage(
          {
            type: "POST_DELETED",
            boardUID,
            postUID: resourceUID,
          },
          "*",
        );
        handleClose();
      },
      onError: (err: any) => {
        portalToast(err.message || "게시글 삭제에 실패했습니다.");
      },
    },
  );

  // 댓글 수정 mutation
  const { mutate: updateComment, isPending: isUpdatingComment } =
    useWebCommentUpdate(boardUID || "", postUID, {
      onSuccess: () => {
        portalToast("댓글이 수정되었습니다.");
        window.parent.postMessage(
          {
            type: "COMMENT_UPDATED",
            boardUID,
            postUID,
            commentUID: resourceUID,
          },
          "*",
        );
        handleClose();
      },
      onError: (err: any) => {
        portalToast(err.message || "댓글 수정에 실패했습니다.");
      },
    });

  // 댓글 삭제 mutation
  const { mutate: deleteComment, isPending: isDeletingComment } =
    useWebCommentDelete(boardUID || "", postUID, {
      onSuccess: () => {
        portalToast("댓글이 삭제되었습니다.");
        window.parent.postMessage(
          {
            type: "COMMENT_DELETED",
            boardUID,
            postUID,
            commentUID: resourceUID,
          },
          "*",
        );
        handleClose();
      },
      onError: (err: any) => {
        portalToast(err.message || "댓글 삭제에 실패했습니다.");
      },
    });

  // 모달 닫기 핸들러
  const handleClose = () => {
    window.parent.postMessage(
      {
        type: "CLOSE_BOARD_MODAL",
        modalId: modalType,
      },
      "*",
    );
  };

  // 게시글 삭제 확인
  const handlePostDeleteConfirm = (password?: string) => {
    deletePost({
      postUID: resourceUID || "",
      password,
    });
  };

  // 댓글 수정 제출
  const handleCommentEditSubmit = () => {
    if (!editCommentText.trim()) {
      alert("댓글 내용을 입력해주세요.");
      return;
    }

    if (modalData.isGuestComment && !editCommentPassword.trim()) {
      alert("비밀번호를 입력해주세요.");
      return;
    }

    updateComment({
      commentUID: resourceUID || "",
      commentData: {
        comment: editCommentText,
        ...(modalData.isGuestComment && { password: editCommentPassword }),
      },
    });
  };

  // 댓글 삭제 확인
  const handleCommentDeleteConfirm = () => {
    if (modalData.isGuestComment && !deletePassword.trim()) {
      alert("비밀번호를 입력해주세요.");
      return;
    }

    deleteComment({
      commentUID: resourceUID || "",
      ...(modalData.isGuestComment && { password: deletePassword }),
    });
  };

  // if (!boardUID || !modalType) {
  //   return (
  //     <ErrorContainer>
  //       <p>잘못된 요청입니다.</p>
  //       <p>위젯 UID: {widgetUID}</p>
  //       <p>모달 타입: {modalType}</p>
  //     </ErrorContainer>
  //   );
  // }

  // 모달 타입에 따른 렌더링
  const renderModal = () => {
    switch (modalType) {
      case "post-create":
        return (
          <WebPostCreateModal
            open
            onOpenChange={open => {
              if (!open) handleClose();
            }}
            boardUID={boardUID || ""}
            boardConfig={boardConfig ?? undefined}
          />
        );

      case "post-update":
        return (
          <WebPostUpdateModal
            open
            onOpenChange={open => {
              if (!open) handleClose();
            }}
            boardUID={boardUID || ""}
            postUID={resourceUID || ""}
            postData={postDetailData?.data}
            boardConfig={boardConfig ?? undefined}
          />
        );

      case "post-delete":
        return (
          <DeleteConfirmModal
            open
            onOpenChange={open => {
              if (!open) handleClose();
            }}
            onConfirm={handlePostDeleteConfirm}
            isDeleting={isDeletingPost}
            requirePassword={postDetailData?.data?.memberId === null}
            password={deletePassword}
            onPasswordChange={setDeletePassword}
            title="게시글 삭제"
            message={
              postDetailData?.data?.memberId === null
                ? "게시글 삭제를 위해 비밀번호를 입력해주세요."
                : "정말 이 게시글을 삭제하시겠습니까?"
            }
          />
        );

      case "comment-update":
        return (
          <WidgetModalShell
            open
            onOpenChange={open => {
              if (!open) handleClose();
            }}
            title="댓글 수정"
            maxWidth="500px"
            footer={
              <ModalButtons>
                <Button variant="outline" onClick={handleClose}>
                  취소
                </Button>
                <Button
                  onClick={handleCommentEditSubmit}
                  disabled={isUpdatingComment || !editCommentText.trim()}
                  style={{ backgroundColor: "var(--primaryColor)" }}
                >
                  {isUpdatingComment ? "수정 중..." : "수정"}
                </Button>
              </ModalButtons>
            }
          >
            <EditModalContent>
              <EditTextarea
                value={editCommentText}
                onChange={e => setEditCommentText(e.target.value)}
                placeholder="댓글 내용을 입력하세요"
              />
              {modalData.isGuestComment && (
                <PasswordSection>
                  <PasswordLabel>비밀번호</PasswordLabel>
                  <PasswordInput
                    type="password"
                    value={editCommentPassword}
                    onChange={e => setEditCommentPassword(e.target.value)}
                    placeholder="비밀번호를 입력하세요"
                  />
                </PasswordSection>
              )}
            </EditModalContent>
          </WidgetModalShell>
        );

      case "comment-delete":
        return (
          <WidgetModalShell
            open
            onOpenChange={open => {
              if (!open) handleClose();
            }}
            title="댓글 삭제"
            maxWidth="400px"
            footer={
              <ModalButtons>
                <Button variant="outline" onClick={handleClose}>
                  취소
                </Button>
                <Button
                  color="red"
                  onClick={handleCommentDeleteConfirm}
                  disabled={isDeletingComment}
                >
                  {isDeletingComment ? "삭제 중..." : "삭제"}
                </Button>
              </ModalButtons>
            }
          >
            <DeleteModalContent>
              <DeleteMessage>
                {modalData.isGuestComment
                  ? "댓글 삭제를 위해 비밀번호를 입력해주세요."
                  : "정말 이 댓글을 삭제하시겠습니까?"}
              </DeleteMessage>
              {modalData.isGuestComment && (
                <PasswordInput
                  type="password"
                  value={deletePassword}
                  onChange={e => setDeletePassword(e.target.value)}
                  placeholder="비밀번호를 입력하세요"
                />
              )}
            </DeleteModalContent>
          </WidgetModalShell>
        );

      default:
        return (
          <ErrorContainer>
            <p>지원하지 않는 모달 타입입니다.</p>
            <p>모달 타입: {modalType}</p>
          </ErrorContainer>
        );
    }
  };

  return <>{renderModal()}</>;
};

export default WidgetModalPage;

const ErrorContainer = styled.div`
  width: 100vw;
  height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background-color: rgba(0, 0, 0, 0.8);
  color: white;
  font-size: 18px;
  gap: 10px;
`;

const ModalButtons = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
`;

const EditModalContent = styled.div`
  padding: 1rem 0;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`;

const EditTextarea = styled.textarea`
  width: 100%;
  padding: 1rem;
  font-size: 1.4rem;
  color: #333;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  resize: vertical;
  min-height: 10rem;
  font-family: inherit;

  &:focus {
    outline: none;
    border-color: var(--primaryColor);
  }

  &::placeholder {
    color: #999;
  }
`;

const PasswordSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
`;

const PasswordLabel = styled.label`
  font-size: 1.3rem;
  font-weight: 500;
  color: #666;
`;

const PasswordInput = styled.input`
  width: 100%;
  padding: 1rem;
  font-size: 1.4rem;
  color: #333;
  border: 1px solid #e0e0e0;
  border-radius: 6px;

  &:focus {
    outline: none;
    border-color: var(--primaryColor);
  }

  &::placeholder {
    color: #999;
  }
`;

const DeleteModalContent = styled.div`
  padding: 1rem 0;
`;

const DeleteMessage = styled.p`
  font-size: 1.4rem;
  color: #666;
  margin-bottom: 1.2rem;
`;
