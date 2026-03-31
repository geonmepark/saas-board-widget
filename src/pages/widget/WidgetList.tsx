import { useParams, useNavigate } from "react-router-dom";
import styled from "styled-components";
import { Badge } from "@radix-ui/themes";
import { DataTable } from "@/shared/components/table/DataTable";
import { createColumnHelper } from "@/shared/components/table/DataTableHelpers";
import type { ColumnDef } from "@tanstack/react-table";
import {
  Button,
  CommonCallout,
  Pagination,
  useQueryParams,
} from "@sellkit/shared_ui";
import { useWidgetList, useWidgetDelete } from "@/features/widget";
import type { Widget } from "@/features/widget";
import { PageLoadingSkeleton } from "@/shared/components/loading/PageLoadingSkeleton";
import toast from "react-hot-toast";

const WidgetList = () => {
  const { boardUID } = useParams<{ boardUID: string }>();
  const navigate = useNavigate();
  const { getQueryParamObj } = useQueryParams();
  const queryParams = getQueryParamObj();

  // 위젯 목록 조회
  const { data: widgetListData, isLoading } = useWidgetList(boardUID || "", {
    ...queryParams,
  });
  const widgets = widgetListData?.data?.items || [];

  // 위젯 삭제
  const { mutate: deleteWidget } = useWidgetDelete(boardUID || "");

  const handleDeleteWidget = (widgetUID: string | number) => {
    if (window.confirm("정말로 이 위젯을 삭제하시겠습니까?")) {
      deleteWidget(String(widgetUID));
    }
  };

  const handleCopy = async (widgetId: string | number) => {
    try {
      const text = `<div
    class="sellkit-widget"
    data-iframe-container
    data-kit="BOARD_KIT"
    data-widget-id="${widgetId}"></div>
      `;
      await navigator.clipboard.writeText(text);
      toast("위젯코드가 복사됐어요!");
    } catch (e) {
      toast("코드 복사 중 오류가 발생했습니다");
    }
  };

  // 컬럼 헬퍼 생성
  const columnHelper = createColumnHelper<Widget>();

  // 컬럼 정의
  const columns: ColumnDef<Widget, unknown>[] = [
    columnHelper.display({
      id: "number",
      header: "번호",
      cell: info => {
        const { totalCount = 0, currentPage = 1 } = widgetListData?.data || {};
        const limit = 10; // 기본 limit
        const { index } = info.row;
        // 역순 번호 계산: totalCount - ((currentPage - 1) * limit + index)
        const number = totalCount - ((currentPage - 1) * limit + index);
        return number > 0 ? number : "-";
      },
      size: 30,
      meta: {
        headerAlign: "center",
        enableSorting: false,
      },
    }),
    columnHelper.accessor("widgetName", {
      header: "위젯 이름",
      cell: info => info.getValue(),
      size: 400,
      meta: {
        headerSort: true,
        headerAlign: "left",
      },
    }),
    columnHelper.accessor("templateId", {
      header: "템플릿 타입",
      cell: info => {
        const typeMap: Record<string, string> = {
          gallery: "갤러리형",
          // list: "리스트형",
          table: "테이블형",
          community: "커뮤니티형",
        };
        const colorMap: Record<string, "blue" | "brown" | "gray"> = {
          gallery: "blue",
          table: "brown",
          community: "gray",
        };
        const value = info.getValue() as string;
        const label = typeMap[value] || value;
        const color = colorMap[value] || "gray";
        return <Badge color={color}>{label}</Badge>;
      },
      size: 50,
      meta: {
        headerAlign: "center",
        headerSort: true,
      },
    }),
    columnHelper.display({
      id: "actions",
      header: "관리",
      cell: props => {
        const { widgetUID } = props.row.original;
        return (
          <ActionButtons>
            {/* <Button
              onClick={e => {
                e.stopPropagation();
                // TODO: 위젯 미리보기
                window.open(`/widget/${widgetUID}/view`, "_blank");
              }}
            >
              미리보기
            </Button> */}
            <Button
              onClick={e => {
                e.stopPropagation();
                if (!widgetUID) {
                  toast("위젯 ID가 존재하지 않습니다.");
                  return;
                }
                handleCopy(widgetUID);
              }}
            >
              코드복사
            </Button>
            <Button
              onClick={e => {
                e.stopPropagation();
                handleDeleteWidget(widgetUID);
              }}
            >
              삭제
            </Button>
          </ActionButtons>
        );
      },
      size: 50,
      meta: {
        headerAlign: "center",
        rowClickable: false,
      },
    }),
  ];

  const handleRowClick = (row: Widget) => {
    // 위젯 상세/수정 페이지로 이동
    navigate(`/board/${boardUID}/widget/${row.widgetUID}`);
  };

  const handleDataChange = () => {
    // 데이터 변경 처리
  };

  const handleCreateWidget = () => {
    navigate(`/board/${boardUID}/widget/create`);
  };

  const handleBackToBoard = () => {
    navigate("/board");
  };

  if (isLoading) {
    return (
      <>
        <CommonCallout
          title={`게시판 위젯 관리`}
          textList={[
            "게시판에 사용할 위젯을 생성하고 관리할 수 있습니다.",
            "다양한 템플릿을 선택하여 원하는 스타일의 위젯을 만들어보세요.",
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
        title={`게시판 위젯 관리`}
        textList={[
          "게시판에 사용할 위젯을 생성하고 관리할 수 있습니다.",
          "다양한 템플릿을 선택하여 원하는 스타일의 위젯을 만들어보세요.",
        ]}
      />
      <ContentSection>
        <SectionTitle>
          <div>
            <Button onClick={handleBackToBoard} style={{ marginRight: "1rem" }}>
              ← 게시판 목록
            </Button>
            <h2 style={{ display: "inline" }}>
              위젯 목록 (총 {widgets.length}개)
            </h2>
          </div>
          <Button className="btn--primary" onClick={handleCreateWidget}>
            위젯 생성
          </Button>
        </SectionTitle>

        <DataTable
          columns={columns}
          data={widgets}
          enableScroll={false}
          // onSelectionChange={handleSelectionChange}
          selectable={false}
          enableRowDnd={false}
          onRowClick={handleRowClick}
          onDataChange={handleDataChange}
        />
        <Pagination
          dataList={
            widgetListData?.data || {
              totalCount: 0,
              currentPage: 1,
              totalPages: 1,
              items: [],
            }
          }
        />
      </ContentSection>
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

export default WidgetList;
