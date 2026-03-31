import { ModalShell } from "@sellkit/shared_ui";
import styled from "styled-components";
import Comments from "@/features/widget/components/comments/Comments";

interface AdminCommentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  boardUID: string;
  postUID?: string;
  postTitle?: string;
}

const AdminCommentModal = ({
  open,
  onOpenChange,
  boardUID,
  postUID,
  postTitle,
}: AdminCommentModalProps) => {
  return (
    <ModalShell
      open={open}
      onOpenChange={onOpenChange}
      title={
        postTitle
          ? `댓글 관리 - ${postTitle}`
          : postUID
            ? `댓글 관리 - 게시글 ${postUID}`
            : "댓글 관리"
      }
      maxWidth="800px"
    >
      {postUID ? (
        <CommentsWrapper>
          <Comments boardUID={boardUID} postUID={postUID} apiVariant="admin" />
        </CommentsWrapper>
      ) : (
        <EmptyState>
          댓글을 조회할 게시글을 선택한 후 다시 시도해주세요.
        </EmptyState>
      )}
    </ModalShell>
  );
};

export default AdminCommentModal;

const CommentsWrapper = styled.div`
  max-height: 70vh;
  overflow-y: auto;
`;

const EmptyState = styled.div`
  padding: 4rem 0;
  text-align: center;
  color: var(--gray-500);
  font-size: 1.4rem;
`;
