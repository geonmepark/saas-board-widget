import { useState } from "react";
import { useNavigate } from "react-router-dom";
import styled from "styled-components";
import { Badge } from "@radix-ui/themes";
import { DataTable } from "@/shared/components/table/DataTable";
import { createColumnHelper } from "@/shared/components/table/DataTableHelpers";
import type { ColumnDef } from "@tanstack/react-table";
import {
  Button,
  CommonCallout,
  Pagination,
  // useAuth,
  useQueryParams,
} from "@sellkit/shared_ui";
import { useBoardList, useBoardDelete } from "@/features/board";
import type { Board } from "@/features/board";
import BoardDetailModal from "@/features/board/components/modal/BoardDetailModal";
import { PageLoadingSkeleton } from "@/shared/components/loading/PageLoadingSkeleton";
import toast from "react-hot-toast";
// Dashboard feature removed - these hooks should be removed or replaced
// import {
//   useServiceSubscribe,
//   useApiKeyList,
// } from "@/features/dashboard/queries/dashboard.query";
// import { cookieNames } from "@/shared/api/client";

const BoardManage = () => {
  const navigate = useNavigate();
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedBoardUID, setSelectedBoardUID] = useState<string | undefined>(
    undefined,
  );
  // const { decodedToken } = useAuth(cookieNames);
  const { getQueryParamObj } = useQueryParams();
  const queryParams = getQueryParamObj();

  // 클립보드 복사 유틸리티 함수
  // const copyToClipboard = (text: string, successMessage: string) => {
  //   if (navigator.clipboard && window.isSecureContext) {
  //     navigator.clipboard
  //       .writeText(text)
  //       .then(() => {
  //         toast(successMessage);
  //       })
  //       .catch(() => {
  //         toast(`${successMessage}\n※ 클립보드 복사 실패`);
  //       });
  //   } else {
  //     toast(
  //       `${successMessage}\n※ 로컬 환경에서는 클립보드 복사가 지원되지 않습니다.`,
  //     );
  //   }
  // };

  // 게시판 목록 조회
  const { data: boardListData, isLoading } = useBoardList({
    ...queryParams,
  });
  const boards = boardListData?.data?.items || [];

  // 게시판 삭제
  const { mutate: deleteBoard } = useBoardDelete({
    onSuccess: () => {
      toast("게시판이 삭제되었습니다.");
    },
    onError: (error: Error) => {
      toast(`게시판 삭제 실패: ${error.message}`);
    },
  });

  // 서비스 구독 발급 (Dashboard feature removed - 주석 처리)
  // const { mutate: createSubscription, isPending: isSubscribing } =
  //   useServiceSubscribe({
  //     onSuccess: response => {
  //       const subscriptionId = response.data?.subscriptionUID;
  //       if (subscriptionId) {
  //         copyToClipboard(
  //           String(subscriptionId),
  //           `보드킷 서비스 구독이 발급되었습니다.\nID: ${subscriptionId}`,
  //         );
  //       } else {
  //         toast("보드킷 서비스 구독이 발급되었습니다.");
  //       }
  //     },
  //     onError: (error: Error) => {
  //       toast(`서비스 구독 발급 실패: ${error.message}`);
  //     },
  //   });

  const handleDeleteBoard = (boardUID: number) => {
    // eslint-disable-next-line no-restricted-globals
    if (confirm("정말로 이 게시판을 삭제하시겠습니까?")) {
      deleteBoard(String(boardUID));
    }
  };

  // 컬럼 헬퍼 생성
  const columnHelper = createColumnHelper<Board>();

  // 컬럼 정의
  const columns: ColumnDef<Board, unknown>[] = [
    columnHelper.display({
      id: "number",
      header: "번호",
      cell: info => {
        const { totalCount = 0, currentPage = 1 } = boardListData?.data || {};
        const limit = 10; // 기본 limit
        const { index } = info.row;
        // 역순 번호 계산: totalCount - ((currentPage - 1) * limit + index)
        const number = totalCount - ((currentPage - 1) * limit + index);
        return number > 0 ? number : "-";
      },
      size: 30,
      meta: {
        headerAlign: "center",
        enableSorting: true,
      },
    }),
    columnHelper.accessor("boardName", {
      header: "게시판 제목",
      cell: info => info.getValue(),
      size: 500,
      meta: {
        headerSort: true,
        headerAlign: "left",
      },
    }),

    columnHelper.display({
      id: "permissions",
      header: "권한(읽기/쓰기)",
      cell: info => {
        const board = info.row.original;
        const { boardAuthConfig } = board;
        const readPerm = boardAuthConfig?.readConfig?.postReadPermission;
        const writePerm = boardAuthConfig?.writeConfig?.postWritePermission;

        const getPermissionLabel = (permission?: string) => {
          switch (permission) {
            case "ADMIN":
              return "관리자";
            case "GROUP_MEMBER":
              return "특정 등급 회원";
            case "MEMBER":
              return "회원";
            case "ALL_MEMBER":
              return "전체";
            default:
              return "-";
          }
        };

        const getPermissionColor = (
          permission?: string,
        ): "red" | "purple" | "blue" | "green" | "gray" => {
          switch (permission) {
            case "ADMIN":
              return "red";
            case "GROUP_MEMBER":
              return "purple";
            case "MEMBER":
              return "blue";
            case "ALL_MEMBER":
              return "green";
            default:
              return "gray";
          }
        };

        return (
          <PermissionBadges>
            <Badge color={getPermissionColor(readPerm)}>
              {getPermissionLabel(readPerm)}
            </Badge>
            <Badge color={getPermissionColor(writePerm)}>
              {getPermissionLabel(writePerm)}
            </Badge>
          </PermissionBadges>
        );
      },
      size: 150,
      meta: {
        headerAlign: "center",
      },
    }),
    columnHelper.display({
      id: "commentPermission",
      header: "댓글 권한",
      cell: info => {
        const board = info.row.original;
        const { boardAuthConfig } = board;
        const useComment = boardAuthConfig?.commentConfig?.useComment;
        const commentPerm =
          boardAuthConfig?.commentConfig?.commentWritePermission;

        // 댓글 미사용인 경우
        if (useComment === "N") {
          return <Badge color="gray">댓글 미사용</Badge>;
        }

        // 댓글 사용 중인 경우 권한 뱃지 표시
        const getPermissionLabel = (permission?: string) => {
          switch (permission) {
            case "ADMIN":
              return "관리자";
            case "GROUP_MEMBER":
              return "특정 등급 회원";
            case "MEMBER":
              return "회원";
            case "ALL_MEMBER":
              return "전체";
            default:
              return "-";
          }
        };

        const getPermissionColor = (
          permission?: string,
        ): "red" | "purple" | "blue" | "green" | "gray" => {
          switch (permission) {
            case "ADMIN":
              return "red";
            case "GROUP_MEMBER":
              return "purple";
            case "MEMBER":
              return "blue";
            case "ALL_MEMBER":
              return "green";
            default:
              return "gray";
          }
        };

        return (
          <Badge color={getPermissionColor(commentPerm ?? "")}>
            {getPermissionLabel(commentPerm ?? "")}
          </Badge>
        );
      },
      size: 100,
      meta: {
        headerAlign: "center",
      },
    }),
    columnHelper.display({
      id: "createdAt",
      header: "생성일",
      cell: info => {
        const board = info.row.original;
        const date = new Date(board.createdAt);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");
        const hours = String(date.getHours()).padStart(2, "0");
        const minutes = String(date.getMinutes()).padStart(2, "0");
        return `${year}-${month}-${day} ${hours}:${minutes}`;
      },
      size: 120,
      meta: {
        headerSort: true,
        headerAlign: "left",
      },
    }),

    columnHelper.display({
      id: "actions",
      header: "게시판 관리",
      cell: info => {
        const board = info.row.original;
        return (
          <ActionButtons>
            <Button
              onClick={e => {
                e.stopPropagation();
                navigate(`/board/${board.boardUID}/post`);
              }}
            >
              게시글 관리
            </Button>
            <Button
              onClick={e => {
                e.stopPropagation();
                navigate(`/board/${board.boardUID}/widget`);
              }}
            >
              위젯 설정
            </Button>
            <Button
              onClick={e => {
                e.stopPropagation();
                handleDeleteBoard(board.boardUID);
              }}
            >
              삭제
            </Button>
          </ActionButtons>
        );
      },
      size: 100,
      meta: {
        headerAlign: "center",
        rowClickable: false,
      },
    }),
  ];

  const handleRowClick = (row: Board) => {
    setSelectedBoardUID(String(row.boardUID));
    setModalOpen(true);
  };

  const handleDataChange = () => {
    // 데이터 변경 처리
  };

  const handleAddBoard = () => {
    setSelectedBoardUID(undefined);
    setModalOpen(true);
  };

  // const handleSubscribe = () => {
  //   if (!decodedToken?.userShopUID || !decodedToken?.userUID) {
  //     toast("사용자 정보를 불러올 수 없습니다.");
  //     return;
  //   }
  //   // return;
  //   createSubscription({
  //     userShopUID: decodedToken.userShopUID,
  //     userUID: decodedToken.userUID,
  //     serviceType: "BOARD_KIT",
  //     planType: "테스트 요금제",
  //   });
  // };

  // API 키 조회 (Dashboard feature removed - 주석 처리)
  // const { mutate: getApiKeys, isPending: isGettingApiKeys } = useApiKeyList({
  //   onSuccess: response => {
  //     const { clientId } = response.data;
  //     const scriptTag = `<script src="https://d11gzvxdrvgeb9.cloudfront.net/js/sellkit_board_SDK.js" defer data-client-id="${clientId}"></script>`;

  //     copyToClipboard(
  //       scriptTag,
  //       `스크립트 태그가 클립보드에 복사되었습니다!\nClient ID: ${clientId}`,
  //     );
  //   },
  //   onError: (error: Error) => {
  //     toast(`API 키 조회 실패: ${error.message}`);
  //   },
  // });

  if (isLoading) {
    return (
      <>
        <CommonCallout
          title="게시판 관리"
          textList={[
            "쇼핑몰에서 활용 가능한 다양한 게시판 생성 및 게시판 뷰어 화면(게시판 위젯)의 커스텀 설정이 가능한 페이지입니다.",
            "쇼핑몰 정책 및 디자인 컨셉, 마케팅에 적합한 게시판을 생성하여 설치해 보세요.",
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
        title="게시판 관리"
        textList={[
          "쇼핑몰에서 활용 가능한 다양한 게시판 생성 및 게시판 뷰어 화면(게시판 위젯)의 커스텀 설정이 가능한 페이지입니다.",
          "쇼핑몰 정책 및 디자인 컨셉, 마케팅에 적합한 게시판을 생성하여 설치해 보세요.",
        ]}
      />
      <ContentSection>
        <SectionTitle>
          <h2>게시판 목록 (총 {boards.length}개)</h2>
          <ButtonGroup>
            {/* Dashboard feature removed - API 키 조회 버튼 주석 처리 */}
            {/* <Button
              className="btn--secondary"
              onClick={() => getApiKeys()}
              disabled={isGettingApiKeys}
            >
              {isGettingApiKeys ? "조회 중..." : "API 키 조회"}
            </Button> */}
            {/* <Button
              className="btn--secondary"
              onClick={handleSubscribe}
              disabled={isSubscribing}
            >
              {isSubscribing ? "발급 중..." : "보드킷 서비스 발급"}
            </Button> */}
            <Button className="btn--primary" onClick={handleAddBoard}>
              게시판 추가
            </Button>
          </ButtonGroup>
        </SectionTitle>

        <DataTable
          columns={columns}
          data={boards}
          enableScroll={false}
          // onSelectionChange={handleSelectionChange}
          selectable={false}
          enableRowDnd={false}
          onRowClick={handleRowClick}
          onDataChange={handleDataChange}
        />
        <Pagination
          dataList={
            boardListData?.data || {
              totalCount: 0,
              currentPage: 1,
              totalPages: 1,
              items: [],
            }
          }
        />
      </ContentSection>

      {/* 게시판 생성/수정 모달 */}
      <BoardDetailModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        boardUID={selectedBoardUID}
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
`;

const ActionButtons = styled.div`
  display: flex;
  gap: 8px;

  align-items: center;
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 12px;
  align-items: center;
`;

const PermissionBadges = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;

  flex-wrap: wrap;
`;

export default BoardManage;
