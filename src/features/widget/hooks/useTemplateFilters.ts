import { useState, useMemo, useEffect, useRef, useCallback } from "react";
import { useQueryParams } from "@sellkit/shared_ui";
import {
  categoryToTabs,
  getDefaultCategoryValue,
} from "@/features/widget/utils/categoryToTabs";
import type { Board } from "@/features/board";
import { getSearchTypeOptions } from "@/features/widget/utils/getSearchTypeOptions";

export interface FilterParams {
  searchType?: string;
  searchValue?: string;
  sortBy?: string;
  status?: string;
  periodStatus?: string;
  category?: string;
  page?: number;
  limit?: number;
  hashtag?: string;
  startDate?: string;
  endDate?: string;
}

interface UseTemplateFiltersOptions {
  boardConfig?: Board | null;
  initialFilters?: FilterParams;
  onFilterChange?: (filters: FilterParams) => void;
  manualTabs?: Array<{ label: string; value: string }>; // config에서 수동으로 설정한 탭
}

/**
 * 템플릿 필터 공통 로직 훅
 * - 필터 상태 관리 (activeTab, searchType, searchValue, sortBy, status, periodStatus)
 * - URL 파라미터 동기화 (읽기/쓰기)
 * - boardConfig 파싱 (tabs, statusOptions, periodOptions)
 * - onFilterChange 콜백 호출
 */
export const useTemplateFilters = ({
  boardConfig,
  initialFilters,
  onFilterChange,
  manualTabs = [],
}: UseTemplateFiltersOptions) => {
  // useQueryParams 훅으로 URL 파라미터 관리
  const { getQueryParamObj, setPageParams } = useQueryParams();
  const queryParams = getQueryParamObj();

  // 게시판 카테고리를 탭으로 변환
  const tabs = useMemo(() => {
    if (boardConfig?.boardPostCategoryConfig) {
      const categoryConfig = boardConfig.boardPostCategoryConfig;
      if (
        categoryConfig.usePostCategory === "Y" &&
        categoryConfig.postCategoryValues &&
        categoryConfig.postCategoryValues.length > 0
      ) {
        return categoryToTabs(categoryConfig.postCategoryValues);
      }
    }
    return manualTabs;
  }, [boardConfig, manualTabs]);

  // 기본 탭 값 계산
  const defaultTabValue = useMemo(() => {
    if (boardConfig?.boardPostCategoryConfig) {
      const categoryConfig = boardConfig.boardPostCategoryConfig;
      if (
        categoryConfig.usePostCategory === "Y" &&
        categoryConfig.postCategoryValues &&
        categoryConfig.postCategoryValues.length > 0
      ) {
        return getDefaultCategoryValue(categoryConfig.postCategoryValues);
      }
    }
    return tabs?.[0]?.value || "all";
  }, [tabs, boardConfig]);

  // 상태 관리 - initialFilters 또는 queryParams에서 초기값 읽기
  const [activeTab, setActiveTab] = useState(() => {
    return initialFilters?.category || defaultTabValue;
  });
  const [searchType, setSearchType] = useState(
    initialFilters?.searchType || queryParams.searchType || "title",
  );
  const [searchValue, setSearchValue] = useState(
    initialFilters?.searchValue || queryParams.searchValue || "",
  );
  const [sortBy, setSortBy] = useState(
    initialFilters?.sortBy || queryParams.sortBy || "DESC",
  );
  const [status, setStatus] = useState(() => {
    const value = initialFilters?.status || queryParams.status || "";
    return value;
  });
  const [periodStatus, setPeriodStatus] = useState(() => {
    // initialFilters나 queryParams에 값이 있으면 그것을 사용
    if (initialFilters?.periodStatus || queryParams.periodStatus) {
      return initialFilters?.periodStatus || queryParams.periodStatus || "";
    }
    // 값이 없고 usePostPeriod가 "Y"이면 기본값 "ongoing"
    if (boardConfig?.boardPostPeriodConfig?.usePostPeriod === "Y") {
      return "ongoing";
    }
    return "";
  });
  const [hashtag, setHashtag] = useState(() => {
    const value = initialFilters?.hashtag || queryParams.hashtag || "";
    return value;
  });
  const [startDate, setStartDate] = useState(() => {
    const value = initialFilters?.startDate || queryParams.startDate || "";
    return value;
  });
  const [endDate, setEndDate] = useState(() => {
    const value = initialFilters?.endDate || queryParams.endDate || "";
    return value;
  });

  // 검색 타입 옵션 생성 (게시판 쓰기 권한 기반)
  const searchTypeOptions = useMemo(() => {
    const writePermission =
      boardConfig?.boardAuthConfig?.writeConfig?.postWritePermission;

    const options = getSearchTypeOptions(writePermission);

    // 상태 기능이 활성화된 경우 검색 타입에 추가
    if (boardConfig?.boardPostStatusConfig?.usePostStatus === "Y") {
      options.push({ label: "상태", value: "status" });
    }

    return options;
  }, [boardConfig]);

  const periodOptions = useMemo(() => {
    const options: Array<{ label: string; value: string }> = [];

    if (boardConfig?.boardPostPeriodConfig) {
      const periodConfig = boardConfig.boardPostPeriodConfig;
      if (
        periodConfig.usePostPeriod === "Y" &&
        periodConfig.periodStatusKeywords
      ) {
        const keywords = periodConfig.periodStatusKeywords;

        // 시작 전, 진행 중, 종료 키워드 모두 추가
        [keywords.beforeStart, keywords.inProgress, keywords.ended].forEach(
          keywordArray => {
            if (keywordArray && Array.isArray(keywordArray)) {
              keywordArray.forEach((item: any) => {
                if (item.value) {
                  options.push({ label: item.value, value: item.value });
                }
              });
            }
          },
        );
      }
    }

    return options;
  }, [boardConfig]);

  const usePeriodFilter = periodOptions.length > 0;

  // onFilterChange ref로 안정화 (무한루프 방지)
  const onFilterChangeRef = useRef(onFilterChange);
  useEffect(() => {
    onFilterChangeRef.current = onFilterChange;
  });

  // 필터 객체를 useMemo로 메모이제이션하여 안정적인 참조 유지
  const filters = useMemo<FilterParams>(
    () => ({
      searchType,
      searchValue,
      sortBy,
      category: activeTab,
      ...(status && { status }),
      ...(periodStatus && { periodStatus }),
      ...(hashtag && { hashtag }),
      ...(startDate && { startDate }),
      ...(endDate && { endDate }),
    }),
    [
      searchType,
      searchValue,
      sortBy,
      activeTab,
      status,
      periodStatus,
      hashtag,
      startDate,
      endDate,
    ],
  );

  // URL 업데이트 및 부모에게 필터 전달
  useEffect(() => {
    // setPageParams로 URL 업데이트
    setPageParams({
      searchType,
      searchValue,
      sortBy,
      status,
      periodStatus,
      category: activeTab,
      hashtag,
      startDate,
      endDate,
    });

    // 부모에게 필터 전달
    onFilterChangeRef.current?.(filters);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters]); // filters 객체만 의존성에 추가

  // 탭 변경 핸들러 (useCallback으로 메모이제이션)
  const handleTabChange = useCallback((value: string) => {
    setActiveTab(value);
  }, []);

  // 리셋 핸들러
  const handleReset = useCallback(() => {
    setSearchType("title");
    setSearchValue("");
    setSortBy("DESC");
    setStatus("");
    setPeriodStatus("");
    setActiveTab(defaultTabValue);
    setHashtag("");
    setStartDate("");
    setEndDate("");
  }, [defaultTabValue]);

  return {
    // 필터 상태
    filters,
    activeTab,
    searchType,
    searchValue,
    sortBy,
    status,
    periodStatus,
    hashtag,
    startDate,
    endDate,

    // 상태 setter
    setActiveTab,
    setSearchType,
    setSearchValue,
    setSortBy,
    setStatus,
    setPeriodStatus,
    setHashtag,
    setStartDate,
    setEndDate,

    // 파싱된 설정
    tabs,
    searchTypeOptions,
    periodOptions,
    usePeriodFilter,

    // 핸들러
    handleTabChange,
    // handleSearch,
    handleReset,
  };
};
