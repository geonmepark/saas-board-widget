import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import styled from "styled-components";
import { DataTable } from "@/shared/components/table/DataTable";
import { createColumnHelper } from "@/shared/components/table/DataTableHelpers";
import type { ColumnDef } from "@tanstack/react-table";
import {
  Button,
  CommonCallout,
  Pagination,
  useQueryParams,
} from "@sellkit/shared_ui";
import { usePostList, usePostDelete } from "@/features/post";
import type { Post } from "@/features/post";
import { PageLoadingSkeleton } from "@/shared/components/loading/PageLoadingSkeleton";
import PostDetailModal from "@/features/post/components/modal/PostDetailModal";
import AdminCommentModal from "@/features/comment/modal/AdminCommentModal";
import toast from "react-hot-toast";
import { Badge } from "@radix-ui/themes";

const PostList = () => {
  const { boardUID } = useParams<{ boardUID: string }>();
  const navigate = useNavigate();
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedPostUID, setSelectedPostUID] = useState<string | undefined>(
    undefined,
  );
  const [commentModalOpen, setCommentModalOpen] = useState(false);
  const [commentModalTarget, setCommentModalTarget] = useState<{
    postUID?: string;
    title?: string | null;
  }>({});

  const { getQueryParamObj } = useQueryParams();
  const queryParams = getQueryParamObj();

  // 게시글 목록 조회
  const { data: postListData, isLoading } = usePostList(boardUID || "", {
    ...queryParams,
  });
  const posts = postListData?.data?.items || [];

  // 게시글 삭제
  const { mutate: deletePost } = usePostDelete(boardUID || "", {
    onSuccess: () => {
      toast("게시글이 삭제되었습니다.");
    },
    onError: (error: Error) => {
      toast(`게시글 삭제 실패: ${error.message}`);
    },
  });

  const handleDeletePost = (postUID: number) => {
    if (window.confirm("정말로 이 게시글을 삭제하시겠습니까?")) {
      deletePost(String(postUID));
    }
  };

  // 컬럼 헬퍼 생성
  const columnHelper = createColumnHelper<Post>();

  // 컬럼 정의
  const columns: ColumnDef<Post, unknown>[] = [
    columnHelper.display({
      id: "number",
      header: "번호",
      cell: info => {
        const post = info.row.original;

        // pinned 게시글은 "공지" 뱃지 표시
        if (post.pinned === "Y") {
          return <Badge color="blue">공지</Badge>;
        }

        // 일반 게시글은 번호 계산
        const { totalCount = 0, currentPage = 1 } = postListData?.data || {};
        const limit = 10;
        const rowIndex = info.row.index;

        // 현재 row보다 앞에 있는 pinned 개수 세기
        const pinnedCountBefore = posts
          .slice(0, rowIndex)
          .filter(p => p.pinned === "Y").length;

        // pinned 제외한 실제 index
        const actualIndex = rowIndex - pinnedCountBefore;

        // 번호 계산
        const number = totalCount - ((currentPage - 1) * limit + actualIndex);
        return number > 0 ? number : "-";
      },
      size: 30,
      meta: {
        headerAlign: "center",
        enableSorting: false,
      },
    }),
    columnHelper.accessor("title", {
      header: "제목",
      cell: info => (
        <div
          style={{
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
            wordBreak: "break-word",
            whiteSpace: "pre-wrap",
          }}
        >
          {String(info.getValue() ?? "-")}
        </div>
      ),
      size: 400,
      meta: {
        headerSort: true,
        headerAlign: "left",
      },
    }),

    columnHelper.accessor("category", {
      header: "분류",
      cell: info => {
        const value = info.getValue();
        return value ? <Badge color="gray">{value as string}</Badge> : "-";
      },
      size: 60,
      meta: {
        headerAlign: "center",
        headerSort: false,
      },
    }),
    columnHelper.accessor("status", {
      header: "상태",
      cell: info => {
        const value = info.getValue();
        return value ? <Badge color="blue">{value as string}</Badge> : "-";
      },
      size: 60,
      meta: {
        headerAlign: "center",
      },
    }),
    columnHelper.accessor("createdAt", {
      header: "작성일",
      cell: info => {
        const value = info.getValue();
        return new Date(value as string).toLocaleDateString("ko-KR");
      },
      size: 60,
      meta: {
        headerSort: true,
        headerAlign: "center",
      },
    }),
    columnHelper.display({
      id: "actions",
      header: "",
      cell: props => {
        const { postUID, commentCount } = props.row.original;
        return (
          <ActionButtons>
            <Button
              variant="outline"
              onClick={e => {
                e.stopPropagation();
                handleOpenCommentModal(props.row.original);
              }}
              style={{ minWidth: "95px" }}
            >
              댓글 ({commentCount ?? 0})
            </Button>
            <Button
              onClick={e => {
                e.stopPropagation();
                handleDeletePost(postUID);
              }}
            >
              삭제
            </Button>
          </ActionButtons>
        );
      },
      size: 120,
      meta: {
        rowClickable: false,
        headerSort: false,
        enableHiding: false,
      },
    }),
  ];

  const handleRowClick = (row: Post) => {
    setSelectedPostUID(String(row.postUID));
    setModalOpen(true);
  };

  const handleDataChange = () => {
    // 데이터 변경 처리
  };

  const handleCreatePost = () => {
    setSelectedPostUID(undefined);
    setModalOpen(true);
  };

  const handleOpenCommentModal = (post: Post) => {
    setCommentModalTarget({
      postUID: String(post.postUID),
      title: post.title,
    });
    setCommentModalOpen(true);
  };

  const handleBackToBoard = () => {
    navigate("/board");
  };

  if (isLoading) {
    return (
      <>
        <CommonCallout
          title="게시글 관리"
          textList={[
            "게시판의 게시글을 조회하고 관리할 수 있습니다.",
            "게시글을 작성, 수정, 삭제할 수 있습니다.",
          ]}
        />
        <ContentSection>
          <PageLoadingSkeleton />
        </ContentSection>
      </>
    );
  }

  return (
    <>
      <CommonCallout
        title="게시글 관리"
        textList={[
          "게시판의 게시글을 조회하고 관리할 수 있습니다.",
          "게시글을 작성, 수정, 삭제할 수 있습니다.",
        ]}
      />
      <ContentSection>
        <SectionTitle>
          <div>
            <Button onClick={handleBackToBoard} style={{ marginRight: "1rem" }}>
              ← 게시판 목록
            </Button>
            <h2 style={{ display: "inline" }}>
              게시글 목록 (총 {posts.length}개)
            </h2>
          </div>
          <Button className="btn--primary" onClick={handleCreatePost}>
            게시글 작성
          </Button>
        </SectionTitle>

        <DataTable
          columns={columns}
          data={posts}
          enableScroll={false}
          getRowId={row => String(row.postUID)}
          selectable={false}
          enableRowDnd={false}
          onRowClick={handleRowClick}
          onDataChange={handleDataChange}
          enableColumnDnd={false}
        />
        <Pagination
          dataList={
            postListData?.data || {
              totalCount: 0,
              currentPage: 1,
              totalPages: 1,
              items: [],
            }
          }
        />
      </ContentSection>

      {/* 게시글 생성/수정 모달 */}
      <PostDetailModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        boardUID={boardUID || ""}
        postUID={selectedPostUID}
      />
      <AdminCommentModal
        open={commentModalOpen}
        onOpenChange={setCommentModalOpen}
        boardUID={boardUID || ""}
        postUID={commentModalTarget.postUID}
        postTitle={commentModalTarget.title ?? undefined}
      />
    </>
  );
};

const ContentSection = styled.div`
  background-color: var(--gray-0);
  padding: 24px;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
`;

const SectionTitle = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 1.8rem;
  font-weight: 600;
  margin-bottom: 2rem;
`;

const ActionButtons = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
`;

export default PostList;
