/**
 * 게시판 카테고리를 위젯 탭 형식으로 변환하는 유틸 함수
 */

interface CategoryValue {
  value?: string | null;
  isDefault?: "Y" | "N" | boolean | null;
}

interface Tab {
  label: string;
  value: string;
}

/**
 * postCategoryValues를 탭 형식으로 변환
 * @param categories - 게시판 카테고리 배열
 * @param includeAll - "전체" 탭을 추가할지 여부 (기본값: true)
 * @returns 탭 형식 배열
 */
export const categoryToTabs = (
  categories: CategoryValue[] | null | undefined,
  includeAll: boolean = true,
): Tab[] => {
  const tabs: Tab[] = [];

  // "전체" 탭 추가
  if (includeAll) {
    tabs.push({ label: "전체", value: "all" });
  }

  // 카테고리가 없으면 "전체"만 반환
  if (!categories || categories.length === 0) {
    return tabs;
  }

  // 카테고리를 탭으로 변환 (원본 값 그대로 사용)
  categories.forEach(category => {
    if (category.value) {
      tabs.push({
        label: category.value,
        value: category.value, // 원본 값 그대로 사용
      });
    }
  });

  return tabs;
};

/**
 * 기본값으로 설정된 카테고리의 value 반환
 * @param categories - 게시판 카테고리 배열
 * @returns 기본 카테고리의 value 또는 "all"
 */
export const getDefaultCategoryValue = (
  categories: CategoryValue[] | null | undefined,
): string => {
  if (!categories || categories.length === 0) {
    return "all";
  }

  // isDefault가 "Y" 또는 true인 카테고리 찾기
  const defaultCategory = categories.find(
    cat => cat.isDefault === "Y" || cat.isDefault === true,
  );

  if (defaultCategory?.value) {
    return defaultCategory.value; // 원본 값 그대로 사용
  }

  return "all";
};
