import { useCallback, useEffect, useMemo } from "react";
import styled from "styled-components";
import { useLocation, useNavigate } from "react-router-dom";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  DoubleArrowLeftIcon,
  DoubleArrowRightIcon,
} from "@radix-ui/react-icons";
import { IconButton } from "@radix-ui/themes";

interface IWidgetPaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange?: (page: number) => void;
  pagesPerBlock?: number;
}

/**
 * 위젯 뷰어용 페이지네이션 컴포넌트
 * - iframe 환경에서 부모 URL과 동기화
 * - navigate로 URL 업데이트 시 useParentUrlSync가 자동으로 부모 페이지 URL 동기화
 */
const WidgetPagination = (props: IWidgetPaginationProps) => {
  const { currentPage, totalPages, onPageChange, pagesPerBlock = 5 } = props;
  const location = useLocation();
  const navigate = useNavigate();

  // 현재 블록 계산 (useMemo로 최적화)
  const currentBlock = useMemo(() => {
    return Math.ceil(currentPage / pagesPerBlock);
  }, [currentPage, pagesPerBlock]);

  // 총 블록 수 계산
  const totalBlocks = useMemo(() => {
    return Math.ceil(totalPages / pagesPerBlock);
  }, [totalPages, pagesPerBlock]);

  // 현재 블록의 페이지 배열 계산 (useMemo로 최적화)
  const pageArray = useMemo(() => {
    const startPage = (currentBlock - 1) * pagesPerBlock + 1;
    const endPage = Math.min(currentBlock * pagesPerBlock, totalPages);
    return Array.from(
      { length: endPage - startPage + 1 },
      (_, i) => startPage + i,
    );
  }, [currentBlock, pagesPerBlock, totalPages]);

  // URL 파라미터 업데이트 헬퍼 함수
  const updatePageInUrl = useCallback(
    (page: number) => {
      // 유효성 검사
      if (page < 1 || page > totalPages || page === currentPage) {
        return;
      }

      const searchParams = new URLSearchParams(location.search);
      searchParams.set("page", String(page));

      // React Router로 URL 업데이트 (useParentUrlSync가 자동으로 부모 URL 동기화)
      navigate(`${location.pathname}?${searchParams.toString()}`, {
        replace: true,
      });

      // 외부 콜백 호출
      onPageChange?.(page);
    },
    [
      currentPage,
      totalPages,
      location.pathname,
      location.search,
      navigate,
      onPageChange,
    ],
  );

  // 페이지네이션 arrow 클릭
  const pagingArrowHandler = useCallback(
    (direct: "prev" | "next") => {
      let targetBlock: number;

      if (direct === "prev") {
        if (currentBlock <= 1) return;
        targetBlock = currentBlock - 1;
      } else {
        if (currentBlock >= totalBlocks) return;
        targetBlock = currentBlock + 1;
      }

      const startPage = (targetBlock - 1) * pagesPerBlock + 1;
      const endPage = Math.min(targetBlock * pagesPerBlock, totalPages);

      // 페이지 이동
      updatePageInUrl(direct === "prev" ? endPage : startPage);
    },
    [currentBlock, totalBlocks, pagesPerBlock, totalPages, updatePageInUrl],
  );

  // currentPage가 totalPages를 초과하면 마지막 페이지로 이동
  useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) {
      updatePageInUrl(totalPages);
    }
  }, [currentPage, totalPages, updatePageInUrl]);

  return (
    <PagingList>
      {/* 맨 처음 버튼 */}
      <IconButton
        type={"button"}
        variant={"ghost"}
        color={"gray"}
        highContrast
        disabled={currentPage === 1}
        onClick={() => updatePageInUrl(1)}
        title="첫 페이지"
      >
        <DoubleArrowLeftIcon />
      </IconButton>

      {/* 이전 블록 버튼 */}
      <IconButton
        type={"button"}
        variant={"ghost"}
        color={"gray"}
        highContrast
        disabled={currentBlock === 1}
        onClick={() => pagingArrowHandler("prev")}
        title="이전"
      >
        <ChevronLeftIcon />
      </IconButton>

      {/* 페이지 번호 버튼들 */}
      {pageArray.map((btn: number) => {
        return (
          <CstIconButton
            key={`page-${btn}`}
            variant={currentPage === btn ? "solid" : "ghost"}
            color={"gray"}
            highContrast
            type={"button"}
            onClick={() => {
              updatePageInUrl(btn);
            }}
            // 뒤로가기에 쿼리스트링 쌓임 방지
            disabled={currentPage === btn || false}
            style={{
              fontWeight: currentPage === btn ? "bold" : "normal",
              fontSize: "1.4rem",
              padding: "0.8rem 1.4rem",
            }}
          >
            {btn}
          </CstIconButton>
        );
      })}

      {/* 다음 블록 버튼 */}
      <IconButton
        type={"button"}
        variant={"ghost"}
        color={"gray"}
        highContrast
        onClick={() => pagingArrowHandler("next")}
        disabled={currentBlock === totalBlocks}
        title="다음"
      >
        <ChevronRightIcon />
      </IconButton>

      {/* 맨 끝 버튼 */}
      <IconButton
        type={"button"}
        variant={"ghost"}
        color={"gray"}
        highContrast
        disabled={currentPage === totalPages}
        onClick={() => updatePageInUrl(totalPages)}
        title="마지막 페이지"
      >
        <DoubleArrowRightIcon />
      </IconButton>
    </PagingList>
  );
};

const PagingList = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 30px 0 0;
`;

const CstIconButton = styled(IconButton)`
  &:disabled {
    cursor: default;
    /* background-color: var(--primaryColor); */
    background-color: unset;
    color: var(--primaryColor);
  }
`;

export default WidgetPagination;
