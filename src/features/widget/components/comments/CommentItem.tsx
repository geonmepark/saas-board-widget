import { useState, useRef, useEffect, useMemo } from "react";
import styled from "styled-components";
import toast from "react-hot-toast";
import {
  useAdminCommentCreate,
  useWebCommentCreate,
  useAdminCommentUpdate,
  useAdminCommentDelete,
} from "@/features/comment";
import type { Reply } from "@/features/comment";
import type { CommentConfig } from "@/features/board";
import { useAuthStore } from "@/shared/stores/authStore";
import {
  checkCommentPermission,
  getCommentPermissionMessage,
} from "@/features/comment/utils/checkCommentPermission";
import { portalToast } from "@/shared/utils/portalToast";

interface CommentItemProps {
  commentUID: number;
  comment: string;
  commenterName: string | null;
  memberId?: string | null; // 회원 ID (비회원 댓글 판별용)
  isMyComment?: boolean; // 본인이 작성한 댓글인지 여부
  isAdmin?: boolean; // 관리자가 작성한 댓글인지 여부
  children?: Reply[];
  createdAt: string;
  isReply?: boolean; // 대댓글인지 여부
  boardUID?: string;
  postUID?: string;
  commentConfig?: CommentConfig;
  widgetUID?: string;
  apiVariant?: "web" | "admin";
}

/**
 * 개별 댓글 아이템 컴포넌트
 */
const CommentItem = ({
  commentUID,
  comment,
  commenterName,
  memberId: commentMemberId,
  isMyComment = false,
  isAdmin: isCommentByAdmin = false,
  children = [],
  createdAt,
  isReply = false,
  boardUID,
  postUID,
  commentConfig,
  widgetUID,
  apiVariant = "web",
}: CommentItemProps) => {
  // 대댓글 관련 상태
  const [showReplySection, setShowReplySection] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [replyGuestName, setReplyGuestName] = useState("");
  const [replyGuestPassword, setReplyGuestPassword] = useState("");
  const [replyIsSecret, setReplyIsSecret] = useState(false);

  // 대댓글용 ⋮ 메뉴 상태
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // 편집 모드 상태 (Admin 전용)
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(comment);

  const { memberID, groupNo, isAdmin, isInitialized } = useAuthStore();

  // 현재 사용자가 비회원인지 확인 (초기화 완료 후에만 판단)
  const isCurrentUserGuest = isInitialized && memberID === null;
  // 이 댓글이 비회원 댓글인지 확인 (memberId가 없으면 비회원 댓글)
  const isGuestComment = commentMemberId === null;

  // 날짜 포맷팅 함수 (dot-separated, 시간 없음)
  const formatDate = (dateString: string): string => {
    try {
      const date = new Date(dateString);
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const day = String(date.getDate()).padStart(2, "0");
      return `${year}.${month}.${day}`;
    } catch {
      return dateString;
    }
  };

  // 포맷된 날짜
  const formattedDate = formatDate(createdAt);

  // 1:1 문의 모드 여부 (관리자만 답변 가능한 게시판)
  const isInquiryMode = commentConfig?.commentWritePermission === "ADMIN";

  // 수정/삭제 메뉴 노출 조건
  // 1. Admin 환경 → 모든 댓글에 수정/삭제 가능 (관리자 권한)
  // 2. 비회원 댓글 (memberId === null) → 누구나 수정/삭제 가능 (비밀번호 필요)
  // 3. 본인 댓글 (isMyComment === true) → 수정/삭제 가능 (비밀번호 불필요)
  const showEditDeleteMenu =
    apiVariant === "admin" || isGuestComment || isMyComment;

  // 댓글(대댓글) 작성 권한 체크
  const hasCommentPermission = useMemo(
    () =>
      checkCommentPermission(
        commentConfig,
        memberID,
        groupNo,
        isAdmin ?? false,
      ),
    [commentConfig, memberID, groupNo, isAdmin],
  );

  // 권한 없을 때 표시할 메시지
  const permissionMessage = useMemo(
    () => getCommentPermissionMessage(commentConfig, memberID),
    [commentConfig, memberID],
  );

  // 대댓글 작성
  const useCommentCreate =
    apiVariant === "admin" ? useAdminCommentCreate : useWebCommentCreate;
  const { mutate: createReply, isPending: isCreating } = useCommentCreate(
    boardUID || "",
    postUID || "",
    {
      onSuccess: () => {
        // Web 환경: portalToast 사용, Admin 환경: toast 사용
        if (apiVariant === "web") {
          portalToast("댓글이 등록되었습니다.");
        } else {
          toast("댓글이 등록되었습니다.");
        }

        setReplyText("");
        setReplyIsSecret(false);
        if (isCurrentUserGuest) {
          setReplyGuestName("");
          setReplyGuestPassword("");
        }
        // 제출 후에도 답글 섹션은 유지
      },
      onError: (err: any) => {
        // Web 환경: portalToast 사용, Admin 환경: toast 사용
        if (apiVariant === "web") {
          portalToast(err.message || "댓글 등록에 실패했습니다.");
        } else {
          toast(err.message || "댓글 등록에 실패했습니다.");
        }
      },
    },
  );

  // Admin 전용: 댓글 수정
  const { mutate: updateComment, isPending: isUpdating } =
    useAdminCommentUpdate(boardUID || "", postUID || "", {
      onSuccess: () => {
        toast("댓글이 수정되었습니다.");
        setIsEditing(false);
      },
      onError: () => {
        toast("댓글 수정에 실패했습니다.");
      },
    });

  // Admin 전용: 댓글 삭제
  const { mutate: deleteComment } = useAdminCommentDelete(
    boardUID || "",
    postUID || "",
    {
      onSuccess: () => {
        toast("댓글이 삭제되었습니다.");
      },
      onError: () => {
        toast("댓글 삭제에 실패했습니다.");
      },
    },
  );

  // 대댓글 ⋮ 메뉴 외부 클릭 시 닫기
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowMenu(false);
      }
    };

    if (showMenu) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showMenu]);

  const handleReplyClick = () => {
    setShowReplySection(!showReplySection);
  };

  const handleReplySubmit = () => {
    if (!replyText.trim()) return;

    // 비회원일 경우 이름과 비밀번호 필수 체크
    if (isCurrentUserGuest) {
      if (!replyGuestName.trim()) {
        alert("이름을 입력해주세요.");
        return;
      }
      if (!replyGuestPassword.trim()) {
        alert("비밀번호를 입력해주세요.");
        return;
      }
    }

    createReply({
      comment: replyText,
      isSecret: replyIsSecret,
      ...(memberID && { memberId: memberID }),
      ...(isCurrentUserGuest && {
        commenterName: replyGuestName,
        password: replyGuestPassword,
      }),
      parentCommentUID: String(commentUID), // 부모 댓글 UID
    });
  };

  const handleDelete = () => {
    setShowMenu(false);
    if (apiVariant === "admin") {
      if (window.confirm("정말로 삭제하시겠습니까?")) {
        deleteComment({ commentUID: String(commentUID) });
      }
    } else {
      window.parent.postMessage(
        {
          type: "OPEN_BOARD_MODAL",
          modalId: "comment-delete",
          url: `${window.location.origin}/modal/comment-delete/${widgetUID}/${commentUID}?postUID=${postUID}`,
          modalData: {
            isGuestComment,
          },
        },
        "*",
      );
    }
  };

  const handleEdit = () => {
    setShowMenu(false);
    if (apiVariant === "admin") {
      setIsEditing(true);
      setEditText(comment);
    } else {
      window.parent.postMessage(
        {
          type: "OPEN_BOARD_MODAL",
          modalId: "comment-update",
          url: `${window.location.origin}/modal/comment-update/${widgetUID}/${commentUID}?postUID=${postUID}`,
          modalData: {
            commentContent: comment,
            isGuestComment,
          },
        },
        "*",
      );
    }
  };

  // Admin 전용: 편집 저장
  const handleEditSave = () => {
    if (!editText.trim()) {
      toast("댓글 내용을 입력해주세요.");
      return;
    }
    updateComment({
      commentUID: String(commentUID),
      commentData: { comment: editText },
    });
  };

  // Admin 전용: 편집 취소
  const handleEditCancel = () => {
    setIsEditing(false);
    setEditText(comment);
  };

  return (
    <Container $isReply={isReply}>
      <ContentSection>
        <Header>
          <AuthorInfo>
            <AuthorName>
              {isCommentByAdmin ? (
                <AdminBadge>관리자</AdminBadge>
              ) : (
                <>
                  {commentMemberId || commenterName || "익명"}
                  {isGuestComment && <GuestBadge>(비회원)</GuestBadge>}
                </>
              )}
            </AuthorName>
            <DateText>{formattedDate}</DateText>
          </AuthorInfo>
          {/* 대댓글: ⋮ 드롭다운 메뉴 */}
          {isReply && showEditDeleteMenu && (
            <MenuContainer ref={menuRef}>
              <MoreButton onClick={() => setShowMenu(!showMenu)}>⋮</MoreButton>
              {showMenu && (
                <DropdownMenu>
                  <MenuItem onClick={handleEdit}>수정</MenuItem>
                  <MenuItem onClick={handleDelete}>삭제</MenuItem>
                </DropdownMenu>
              )}
            </MenuContainer>
          )}
        </Header>

        {/* 댓글 내용 - 편집 모드 분기 */}
        {isEditing && apiVariant === "admin" ? (
          <EditSection>
            <EditTextarea
              value={editText}
              onChange={e => setEditText(e.target.value)}
              placeholder="댓글 내용을 입력하세요..."
              disabled={isUpdating}
              maxLength={500}
            />
            <CharacterCount $isOver={editText.length >= 500}>
              {editText.length}/500
            </CharacterCount>
            <EditButtons>
              <OutlinedButton onClick={handleEditCancel} disabled={isUpdating}>
                취소
              </OutlinedButton>
              <FilledDarkButton
                onClick={handleEditSave}
                disabled={isUpdating || editText.length > 500}
              >
                {isUpdating ? "저장 중..." : "저장"}
              </FilledDarkButton>
            </EditButtons>
          </EditSection>
        ) : (
          <CommentContent>{comment}</CommentContent>
        )}

        {/* 인라인 액션 버튼 */}
        {!isReply && (
          <Footer>
            {!isInquiryMode && (
              <OutlinedButton onClick={handleReplyClick}>
                댓글 {children.length || 0}
              </OutlinedButton>
            )}
            <FooterRight>
              {showEditDeleteMenu && (
                <>
                  <OutlinedButton onClick={handleEdit}>수정</OutlinedButton>
                  <OutlinedButton onClick={handleDelete}>삭제</OutlinedButton>
                </>
              )}
              {hasCommentPermission && (
                <FilledDarkButton onClick={handleReplyClick}>
                  답글
                </FilledDarkButton>
              )}
            </FooterRight>
          </Footer>
        )}

        {/* 답글 섹션 (대댓글 목록 + 입력 폼) */}
        {!isReply && showReplySection && (
          <ReplySectionContainer>
            {/* 대댓글 목록 */}
            {children.length > 0 && (
              <RepliesContainer>
                {children.map((reply: Reply) => (
                  <CommentItem
                    key={reply.commentUID}
                    {...reply}
                    isReply
                    boardUID={boardUID}
                    postUID={postUID}
                    commentConfig={commentConfig}
                    widgetUID={widgetUID}
                    apiVariant={apiVariant}
                  />
                ))}
              </RepliesContainer>
            )}

            {/* 대댓글 입력 폼 */}
            {hasCommentPermission ? (
              <ReplyInputSection>
                <ReplyInput
                  value={replyText}
                  onChange={e => setReplyText(e.target.value)}
                  placeholder="댓글을 남겨보세요"
                  maxLength={500}
                />
                <CharacterCount $isOver={replyText.length >= 500}>
                  {replyText.length}/500
                </CharacterCount>
                {isCurrentUserGuest && (
                  <GuestInfoSection>
                    <GuestInputGroup>
                      <GuestInputLabel>이름(닉네임)</GuestInputLabel>
                      <GuestInput
                        type="text"
                        value={replyGuestName}
                        onChange={e => setReplyGuestName(e.target.value)}
                        placeholder="닉네임을 입력해주세요"
                      />
                    </GuestInputGroup>
                    <GuestInputGroup>
                      <GuestInputLabel>비밀번호</GuestInputLabel>
                      <GuestInput
                        type="password"
                        value={replyGuestPassword}
                        onChange={e => setReplyGuestPassword(e.target.value)}
                        placeholder="비밀번호를 입력해주세요"
                      />
                    </GuestInputGroup>
                  </GuestInfoSection>
                )}
                <ReplyInputBottomRow>
                  {/* <SecretCheckboxLabel>
                    <SecretCheckbox
                      type="checkbox"
                      checked={replyIsSecret}
                      onChange={e => setReplyIsSecret(e.target.checked)}
                    />
                    비밀글
                  </SecretCheckboxLabel> */}
                  <FilledDarkButton
                    onClick={handleReplySubmit}
                    disabled={
                      !replyText.trim() || isCreating || replyText.length > 500
                    }
                  >
                    {isCreating ? "등록 중..." : "등록"}
                  </FilledDarkButton>
                </ReplyInputBottomRow>
              </ReplyInputSection>
            ) : (
              <ReplyPermissionDenied>
                <PermissionText>{permissionMessage}</PermissionText>
              </ReplyPermissionDenied>
            )}
          </ReplySectionContainer>
        )}
      </ContentSection>
    </Container>
  );
};

export default CommentItem;

const Container = styled.div<{ $isReply?: boolean }>`
  display: flex;
  gap: 1.2rem;
  padding: 1.5rem 1rem;
  border-bottom: ${props => (props.$isReply ? "none" : "1px solid #f0f0f0")};
  background-color: ${props => (props.$isReply ? "#f9f9f9" : "transparent")};
  /* padding-left: ${props => (props.$isReply ? "1.6rem" : "0")};
  padding-right: ${props => (props.$isReply ? "1.6rem" : "0")}; */
  border-radius: ${props => (props.$isReply ? "6px" : "0")};
  container-type: inline-size;

  &:last-child {
    border-bottom: none;
  }
`;

const ContentSection = styled.div`
  flex: 1;
  min-width: 0;
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 0.8rem;
`;

const AuthorInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 0.8rem;
`;

const AuthorName = styled.span`
  font-size: 1.4rem;
  font-weight: 600;
  color: #000;
`;

const AdminBadge = styled.span`
  padding: 2px 8px;
  background-color: var(--primaryColor);
  color: white;
  font-size: 1.1rem;
  border-radius: 4px;
  font-weight: 500;
`;

const GuestBadge = styled.span`
  margin-left: 4px;
  color: #666;
  font-size: 1.2rem;
  font-weight: 400;
`;

const DateText = styled.span`
  font-size: 1.2rem;
  color: #999;
`;

const MenuContainer = styled.div`
  position: relative;
`;

const MoreButton = styled.button`
  padding: 0.4rem;
  font-size: 1.8rem;
  color: #999;
  background: none;
  border: none;
  cursor: pointer;
  line-height: 1;

  &:hover {
    color: #666;
  }
`;

const DropdownMenu = styled.div`
  position: absolute;
  top: 100%;
  right: 0;
  margin-top: 0.4rem;
  background: #fff;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  min-width: 10rem;
  z-index: 10;
`;

const MenuItem = styled.button`
  width: 100%;
  padding: 1rem 1.6rem;
  font-size: 1.4rem;
  color: #333;
  background: none;
  border: none;
  text-align: left;
  cursor: pointer;
  transition: background-color 0.2s;

  &:hover {
    background-color: #f5f5f5;
  }

  &:first-child {
    border-radius: 6px 6px 0 0;
  }

  &:last-child {
    border-radius: 0 0 6px 6px;
  }
`;

const CommentContent = styled.p`
  font-size: 1.4rem;
  line-height: 1.6;
  color: #333;
  word-break: break-word;
  white-space: pre-wrap;
`;

const Footer = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 1.2rem;
`;

const FooterRight = styled.div`
  display: flex;
  align-items: center;
  gap: 0.8rem;
`;

const OutlinedButton = styled.button`
  /* width: 66px; */
  height: 40px;
  padding: 0.6rem 1.4rem;
  font-size: 1.3rem;
  font-weight: 500;
  color: #333;
  background-color: #fff;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;

  &:hover:not(:disabled) {
    background-color: #f5f5f5;
  }

  &:disabled {
    color: #ccc;
    cursor: not-allowed;
  }
`;

const FilledDarkButton = styled.button`
  width: 66px;
  height: 40px;
  font-size: 1.3rem;
  font-weight: 500;
  color: #fff;
  background-color: #4a4a49;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;

  &:hover:not(:disabled) {
    background-color: #111;
  }

  &:disabled {
    background-color: #ccc;
    cursor: not-allowed;
  }
`;

const ReplySectionContainer = styled.div`
  margin-top: 1.6rem;
`;

const ReplyInputSection = styled.div`
  margin-top: 1.2rem;
  padding: 1.6rem;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
`;

const ReplyInput = styled.textarea`
  width: 100%;
  padding: 1rem;
  font-size: 1.3rem;
  color: #333;
  background-color: #fff;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  resize: vertical;
  min-height: 6rem;
  font-family: inherit;
  box-sizing: border-box;

  &:focus {
    outline: none;
    border-color: #999;
  }

  &::placeholder {
    color: #999;
  }
`;

const ReplyInputBottomRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 1rem;
`;

// @ts-expect-error TS6133: 비밀글 기능 임시 비활성화로 unused 상태
const SecretCheckboxLabel = styled.label`
  display: flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 1.3rem;
  font-weight: 500;
  color: #999;
  cursor: pointer;
  user-select: none;
`;

// @ts-expect-error TS6133: 비밀글 기능 임시 비활성화로 unused 상태
const SecretCheckbox = styled.input`
  width: 1.4rem;
  height: 1.4rem;
  accent-color: var(--primaryColor);
  cursor: pointer;
  margin: 0;
`;

const RepliesContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  margin-bottom: 1.6rem;
`;

const ReplyPermissionDenied = styled.div`
  padding: 1.6rem;
  margin-top: 1.2rem;
  background-color: var(--primaryColor);
  border-radius: 8px;
  text-align: center;
`;

const PermissionText = styled.p`
  font-size: 1.3rem;
  color: #fff;
  font-weight: 500;
  margin: 0;
`;

const GuestInfoSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-top: 1rem;
`;

const GuestInputGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 0.8rem;
`;

const GuestInputLabel = styled.label`
  font-size: 1.2rem;
  font-weight: 500;
  color: #666;
  white-space: nowrap;
  min-width: 8rem;
`;

const GuestInput = styled.input`
  flex: 1;
  padding: 0.6rem 0.8rem;
  font-size: 1.2rem;
  color: #333;
  background-color: #fff;
  border: 1px solid #e0e0e0;
  border-radius: 6px;

  &:focus {
    outline: none;
    border-color: #999;
  }

  &::placeholder {
    color: #999;
  }

  @media (max-width: 768px) {
    width: 100%;
  }
`;

const CharacterCount = styled.div<{ $isOver: boolean }>`
  text-align: right;
  font-size: 1.2rem;
  color: ${props => (props.$isOver ? "#e53e3e" : "#999")};
  margin-top: 0.4rem;
`;

// Admin 전용: 편집 모드 스타일
const EditSection = styled.div`
  margin-bottom: 1.2rem;
`;

const EditTextarea = styled.textarea`
  width: 100%;
  padding: 1rem;
  font-size: 1.4rem;
  line-height: 1.6;
  color: #333;
  background-color: #fff;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  resize: vertical;
  min-height: 8rem;
  font-family: inherit;
  margin-bottom: 0.8rem;
  box-sizing: border-box;

  &:focus {
    outline: none;
    border-color: #999;
  }

  &::placeholder {
    color: #999;
  }

  &:disabled {
    background-color: #f5f5f5;
    cursor: not-allowed;
  }
`;

const EditButtons = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 0.8rem;
`;
