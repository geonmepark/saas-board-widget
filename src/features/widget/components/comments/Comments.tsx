import { useState, useMemo } from "react";
import styled from "styled-components";
import { ModalPagination } from "@sellkit/shared_ui";
import {
  useAdminCommentCreate,
  useAdminCommentList,
  useWebCommentCreate,
  useWebCommentList,
} from "@/features/comment";
import type { Comment } from "@/features/comment";
import type { CommentConfig } from "@/features/board";
import { useAuthStore } from "@/shared/stores/authStore";
import {
  checkCommentPermission,
  getCommentPermissionMessage,
} from "@/features/comment/utils/checkCommentPermission";
import CommentItem from "./CommentItem";

interface CommentsProps {
  boardUID: string;
  postUID: string;
  commentConfig?: CommentConfig;
  widgetUID?: string;
  apiVariant?: "web" | "admin";
}

/**
 * 댓글 섹션 컴포넌트
 * - 댓글 작성 폼 (상단)
 * - 댓글 개수 표시
 * - 댓글 목록
 */
const Comments = ({
  boardUID,
  postUID,
  commentConfig,
  widgetUID,
  apiVariant = "web",
}: CommentsProps) => {
  const [commentText, setCommentText] = useState("");
  const [guestName, setGuestName] = useState("");
  const [guestPassword, setGuestPassword] = useState("");
  const [isSecret, setIsSecret] = useState(false);

  // 로컬 페이지 상태 (쿼리스트링 영향 안줌)
  const [page, setPage] = useState(1);

  const { memberID, groupNo, isAdmin, isInitialized } = useAuthStore();

  // 1:1 문의 모드 여부 (관리자만 답변 가능한 게시판)
  const isInquiryMode = commentConfig?.commentWritePermission === "ADMIN";

  // 비회원 여부 확인 (초기화 완료 후에만 판단)
  const isGuest = isInitialized && memberID === null;

  // 댓글 작성 권한 체크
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

  // 댓글 목록 조회
  const useCommentList =
    apiVariant === "admin" ? useAdminCommentList : useWebCommentList;
  const { data: commentsData, isLoading } = useCommentList(boardUID, postUID, {
    page,
  });

  // 댓글 작성
  const useCommentCreate =
    apiVariant === "admin" ? useAdminCommentCreate : useWebCommentCreate;
  const { mutate: createComment, isPending: isCreating } = useCommentCreate(
    boardUID,
    postUID,
    {
      onSuccess: () => {
        setCommentText("");
        setIsSecret(false);
        setPage(1); // 새 댓글이 표시되는 첫 페이지로 이동
        if (isGuest) {
          setGuestName("");
          setGuestPassword("");
        }
      },
    },
  );

  const handleSubmit = () => {
    if (!commentText.trim()) return;

    // 비회원일 경우 이름과 비밀번호 필수 체크
    if (isGuest) {
      if (!guestName.trim()) {
        alert("이름을 입력해주세요.");
        return;
      }
      if (!guestPassword.trim()) {
        alert("비밀번호를 입력해주세요.");
        return;
      }
    }

    createComment({
      comment: commentText,
      isSecret,
      ...(memberID && { memberId: memberID }),
      ...(isGuest && {
        commenterName: guestName,
        password: guestPassword,
      }),
    });
  };

  const comments = commentsData?.data?.items || [];
  const totalCount = commentsData?.data?.totalCount || 0;
  const displayComments = comments;

  // 관리자 댓글이 있는지 확인 (답변이 달렸으면 대기 메시지 숨김)
  const hasAdminComment = comments.some(
    (comment: Comment) => comment.isAdmin === true,
  );

  if (isLoading) {
    return (
      <Container>
        <EmptyMessage>댓글을 불러오는 중...</EmptyMessage>
      </Container>
    );
  }

  return (
    <Container>
      {/* 댓글 작성 폼 (상단) */}
      {hasCommentPermission ? (
        <>
          <InputSectionHeader>
            {isInquiryMode ? "답글달기" : "댓글달기"}
          </InputSectionHeader>
          <CommentInputSection>
            <CommentInput
              placeholder="댓글을 남겨보세요"
              value={commentText}
              onChange={e => setCommentText(e.target.value)}
              maxLength={500}
            />
            <CharacterCount $isOver={commentText.length >= 500}>
              {commentText.length}/500
            </CharacterCount>
            {isGuest && (
              <GuestInfoSection>
                <GuestInputGroup>
                  <GuestInputLabel>이름(닉네임)</GuestInputLabel>
                  <GuestInput
                    type="text"
                    value={guestName}
                    onChange={e => setGuestName(e.target.value)}
                    placeholder="닉네임을 입력해주세요"
                  />
                </GuestInputGroup>
                <GuestInputGroup>
                  <GuestInputLabel>비밀번호</GuestInputLabel>
                  <GuestInput
                    type="password"
                    value={guestPassword}
                    onChange={e => setGuestPassword(e.target.value)}
                    placeholder="비밀번호를 입력해주세요"
                  />
                </GuestInputGroup>
              </GuestInfoSection>
            )}
            <InputBottomRow>
              {/* <SecretCheckboxLabel>
                <SecretCheckbox
                  type="checkbox"
                  checked={isSecret}
                  onChange={e => setIsSecret(e.target.checked)}
                />
                비밀글
              </SecretCheckboxLabel> */}
              <CommentSubmitButton
                onClick={handleSubmit}
                disabled={
                  !commentText.trim() || isCreating || commentText.length > 500
                }
              >
                {isCreating ? "등록 중..." : "등록"}
              </CommentSubmitButton>
            </InputBottomRow>
          </CommentInputSection>
        </>
      ) : (
        // 관리자 댓글(답변)이 있으면 대기 메시지 숨김
        !hasAdminComment && (
          <PermissionDeniedSection>
            <PermissionMessage>{permissionMessage}</PermissionMessage>
          </PermissionDeniedSection>
        )
      )}

      {/* 댓글 개수 */}
      <CommentsCountSection>
        <CommentsCountText>
          {isInquiryMode ? "답글" : "댓글"}{" "}
          <CountAccent>{totalCount}개</CountAccent>
        </CommentsCountText>
      </CommentsCountSection>

      {/* 댓글 목록 */}
      <CommentsList>
        {displayComments.length > 0 ? (
          displayComments.map((comment: Comment) => (
            <CommentItem
              key={comment.commentUID}
              {...comment}
              boardUID={boardUID}
              postUID={postUID}
              commentConfig={commentConfig}
              widgetUID={widgetUID}
              apiVariant={apiVariant}
            />
          ))
        ) : (
          <EmptyMessage>
            {isInquiryMode
              ? "등록된 답글이 없습니다."
              : "등록된 댓글이 없습니다."}
          </EmptyMessage>
        )}
      </CommentsList>
      <ModalPagination
        dataList={
          commentsData?.data || {
            totalCount: 0,
            currentPage: 1,
            totalPages: 1,
            items: [],
          }
        }
        onPageChange={setPage}
      />
    </Container>
  );
};

export default Comments;

const Container = styled.div`
  width: 100%;
  margin-top: 8rem;
`;

const CommentInputSection = styled.div`
  padding: 2rem;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
`;

const InputSectionHeader = styled.h3`
  font-size: 1.6rem;
  font-weight: 700;
  color: #000;
  margin: 0 0 1rem 0;
`;

const CommentInput = styled.textarea`
  width: 100%;
  padding: 1.2rem;
  font-size: 1.4rem;
  color: #333;
  background-color: #fff;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  resize: vertical;
  min-height: 8rem;
  font-family: inherit;
  box-sizing: border-box;

  &:focus {
    outline: none;
    border-color: #999;
  }

  &::placeholder {
    color: #999;
  }

  @media (max-width: 768px) {
    min-height: 10rem;
  }
`;

const CharacterCount = styled.div<{ $isOver: boolean }>`
  text-align: right;
  font-size: 1.2rem;
  color: ${props => (props.$isOver ? "#e53e3e" : "#999")};
  margin-top: 0.4rem;
`;

const InputBottomRow = styled.div`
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

const CommentSubmitButton = styled.button`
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

const CommentsCountSection = styled.div`
  padding: 1.6rem 0;
  margin-top: 2rem;
  border-bottom: 1px solid #e0e0e0;
`;

const CommentsCountText = styled.span`
  font-size: 1.6rem;
  font-weight: 400;
  color: #000;
`;

const CountAccent = styled.span`
  font-weight: 700;
  color: var(--primaryColor);
`;

const CommentsList = styled.div`
  margin: 1rem 0 3rem;
`;

const EmptyMessage = styled.div`
  text-align: center;
  padding: 6rem 2rem;
  font-size: 1.5rem;
  color: #999;
`;

const PermissionDeniedSection = styled.div`
  padding: 2rem;
  background-color: var(--primaryColor);
  border-radius: 8px;
  text-align: center;
`;

const PermissionMessage = styled.p`
  font-size: 1.4rem;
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
  font-size: 1.3rem;
  font-weight: 500;
  color: #666;
  white-space: nowrap;
  min-width: 8rem;
`;

const GuestInput = styled.input`
  flex: 1;
  padding: 0.8rem 1rem;
  font-size: 1.3rem;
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
