/**
 * postStatusValues의 isDefault를 문자열에서 boolean으로 변환하는 유틸리티 함수
 * API에서 "true"/"false" 문자열로 오는 경우 boolean으로 변환
 * @param postStatusValues - 게시글 상태 값 배열 (isDefault가 문자열일 수 있음)
 * @returns isDefault가 boolean으로 변환된 배열
 */
export const normalizePostStatusValues = (
  postStatusValues?: Array<{
    value?: string | null;
    isDefault?: boolean | string | null;
  }>,
):
  | Array<{
      value?: string | null;
      isDefault?: boolean | null;
    }>
  | undefined => {
  if (
    !postStatusValues ||
    !Array.isArray(postStatusValues) ||
    postStatusValues.length === 0
  ) {
    return postStatusValues as
      | Array<{
          value?: string | null;
          isDefault?: boolean | null;
        }>
      | undefined;
  }

  return postStatusValues.map(item => {
    let isDefault: boolean | null | undefined;

    // 문자열 "true"/"false"를 boolean으로 변환
    if (typeof item.isDefault === "string") {
      if (item.isDefault === "true" || item.isDefault === "Y") {
        isDefault = true;
      } else if (item.isDefault === "false" || item.isDefault === "N") {
        isDefault = false;
      } else {
        // 알 수 없는 문자열인 경우 false로 처리
        isDefault = false;
      }
    } else {
      // 이미 boolean이거나 null/undefined인 경우 그대로 사용
      isDefault = item.isDefault as boolean | null | undefined;
    }

    return {
      value: item.value,
      isDefault,
    };
  });
};

/**
 * postStatusValues에서 isDefault가 true인 항목의 value를 status로 변환하는 유틸리티 함수
 * @param postStatusValues - 게시글 상태 값 배열
 * @returns isDefault가 true인 항목의 value, 없으면 null
 */
export const getStatusFromPostStatusValues = (
  postStatusValues?: Array<{
    value?: string | null;
    isDefault?: boolean | null;
  }>,
): string | null => {
  if (
    !postStatusValues ||
    !Array.isArray(postStatusValues) ||
    postStatusValues.length === 0
  ) {
    return null;
  }
  const defaultStatus = postStatusValues.find(item => item.isDefault === true);
  return defaultStatus?.value || null;
};
