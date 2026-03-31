type AnyRecord = Record<string, unknown>;

const isRecord = (value: unknown): value is AnyRecord =>
  typeof value === "object" && value !== null;

const ynToBoolean = (value: unknown): boolean | undefined => {
  if (value === "Y") return true;
  if (value === "N") return false;
  if (typeof value === "boolean") return value;
  return undefined;
};

const normalizeKeywordList = (list: unknown) => {
  if (!Array.isArray(list)) return list;

  return list.map(item => {
    if (!isRecord(item)) return item;
    const normalizedItem: AnyRecord = { ...item };
    const converted = ynToBoolean(item.isInitialDefault);

    if (converted === undefined) {
      delete normalizedItem.isInitialDefault;
    } else {
      normalizedItem.isInitialDefault = converted;
    }

    return normalizedItem;
  });
};

const normalizePeriodStatusKeywords = (keywords: unknown) => {
  if (!isRecord(keywords)) return keywords;

  return {
    ...keywords,
    beforeStart: normalizeKeywordList(keywords.beforeStart),
    inProgress: normalizeKeywordList(keywords.inProgress),
    ended: normalizeKeywordList(keywords.ended),
  };
};

const normalizeBoardPostPeriodConfig = (config: unknown) => {
  if (!isRecord(config)) return config;

  const normalized: AnyRecord = { ...config };
  normalized.periodStatusKeywords = normalizePeriodStatusKeywords(
    config.periodStatusKeywords,
  );
  return normalized;
};

const normalizeBoardSecretPostConfig = (config: unknown) => {
  if (!isRecord(config)) {
    return {
      useSecretPostFeature: "N",
    };
  }

  const normalized: AnyRecord = { ...config };
  const { useSecretPostFeature } = normalized;

  if (useSecretPostFeature !== "Y" && useSecretPostFeature !== "N") {
    normalized.useSecretPostFeature = "N";
  }

  return normalized;
};

const normalizeYNFlag = (value: unknown): "Y" | "N" => {
  // 이미 "Y" 또는 "N"인 경우
  if (value === "Y" || value === "N") {
    return value;
  }

  // boolean인 경우
  if (typeof value === "boolean") {
    return value ? "Y" : "N";
  }

  // 배열인 경우 (하위 호환성)
  if (Array.isArray(value)) {
    if (value.length > 0 && value[0] === "Y") {
      return "Y";
    }
    return "N";
  }

  // 기본값 "N" 반환 (undefined, null, 기타 타입)
  return "N";
};

const normalizeBoardRatingConfig = (config: unknown) => {
  if (!isRecord(config)) {
    return {
      useRatingFeature: "N",
      requireRating: "N",
    };
  }

  const normalized: AnyRecord = { ...config };

  // useRatingFeature 정규화
  if (
    normalized.useRatingFeature !== "Y" &&
    normalized.useRatingFeature !== "N"
  ) {
    normalized.useRatingFeature = normalizeYNFlag(normalized.useRatingFeature);
  }

  // requireRating 정규화
  if (normalized.requireRating !== "Y" && normalized.requireRating !== "N") {
    normalized.requireRating = normalizeYNFlag(normalized.requireRating);
  }

  return normalized;
};

const normalizeBoardHashtagConfig = (config: unknown) => {
  if (!isRecord(config)) {
    return {
      useHashtag: "N",
      requireHashtag: "N",
    };
  }

  const normalized: AnyRecord = { ...config };

  // useHashtag 정규화
  if (normalized.useHashtag !== "Y" && normalized.useHashtag !== "N") {
    normalized.useHashtag = normalizeYNFlag(normalized.useHashtag);
  }

  // requireHashtag 정규화
  if (normalized.requireHashtag !== "Y" && normalized.requireHashtag !== "N") {
    normalized.requireHashtag = normalizeYNFlag(normalized.requireHashtag);
  }

  return normalized;
};

const normalizeBoardFileAttachmentConfig = (config: unknown) => {
  if (!isRecord(config)) return config;

  const normalized: AnyRecord = { ...config };

  // fileAllowedExtensions 정규화: 대문자를 소문자로 변환
  if (Array.isArray(normalized.fileAllowedExtensions)) {
    normalized.fileAllowedExtensions = normalized.fileAllowedExtensions.map(
      (ext: unknown) => {
        if (typeof ext === "string") {
          return ext.toLowerCase();
        }
        return ext;
      },
    );
  }

  return normalized;
};

const normalizeBoardManageStatusConfig = (config: unknown) => {
  if (!isRecord(config)) {
    return {
      useManageStatus: "N",
    };
  }

  const normalized: AnyRecord = { ...config };

  if (normalized.useManageStatus !== "Y" && normalized.useManageStatus !== "N") {
    normalized.useManageStatus = normalizeYNFlag(normalized.useManageStatus);
  }

  return normalized;
};

const normalizeBoardConfig = (boardConfig: unknown) => {
  if (!isRecord(boardConfig)) return boardConfig;

  const normalized: AnyRecord = { ...boardConfig };

  normalized.boardPostPeriodConfig = normalizeBoardPostPeriodConfig(
    boardConfig.boardPostPeriodConfig,
  );
  normalized.boardSecretPostConfig = normalizeBoardSecretPostConfig(
    boardConfig.boardSecretPostConfig,
  );
  normalized.boardRatingConfig = normalizeBoardRatingConfig(
    boardConfig.boardRatingConfig,
  );
  normalized.boardHashtagConfig = normalizeBoardHashtagConfig(
    boardConfig.boardHashtagConfig,
  );
  normalized.boardFileAttachmentConfig = normalizeBoardFileAttachmentConfig(
    boardConfig.boardFileAttachmentConfig,
  );
  normalized.boardManageStatusConfig = normalizeBoardManageStatusConfig(
    boardConfig.boardManageStatusConfig,
  );

  return normalized;
};

export const normalizeWebWidgetConfigResponse = <T extends AnyRecord>(
  data: T,
): T => {
  if (!isRecord(data)) return data;

  const normalized: AnyRecord = { ...data };

  if ("boardConfig" in normalized) {
    normalized.boardConfig = normalizeBoardConfig(normalized.boardConfig);
  }

  return normalized as T;
};
