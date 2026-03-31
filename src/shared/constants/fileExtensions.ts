import type { Accept } from "react-dropzone";

/**
 * 지원하는 파일 확장자 목록
 */
export const SUPPORTED_FILE_EXTENSIONS = [
  "jpg",
  "jpeg",
  "png",
  "gif",
  "pdf",
  "docx",
  "xlsx",
  "hwp",
  "zip",
  "txt",
] as const;

export type SupportedFileExtension = (typeof SUPPORTED_FILE_EXTENSIONS)[number];

/**
 * 확장자를 MIME 타입으로 매핑
 */
export const EXTENSION_TO_MIME: Record<string, string> = {
  JPG: "image/jpeg",
  JPEG: "image/jpeg",
  PNG: "image/png",
  GIF: "image/gif",
  PDF: "application/pdf",
  DOCX: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  XLSX: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  HWP: "application/x-hwp",
  ZIP: "application/zip",
  TXT: "text/plain",
};

/**
 * 확장자 배열을 react-dropzone의 Accept 형식으로 변환
 */
export const convertExtensionsToAccept = (
  extensions?: string[],
): Accept | undefined => {
  if (!extensions?.length) return undefined;

  const accept: Record<string, string[]> = {};
  extensions.forEach(ext => {
    // 대소문자 관계없이 처리 (value는 "jpg", "png" 등 소문자로 저장됨)
    const upperExt = ext.toUpperCase();
    const mimeType = EXTENSION_TO_MIME[upperExt];

    if (mimeType) {
      if (!accept[mimeType]) {
        accept[mimeType] = [];
      }
      // 확장자는 소문자로 추가 (예: .jpg, .png)
      accept[mimeType].push(`.${ext.toLowerCase()}`);
    }
  });

  return Object.keys(accept).length > 0 ? (accept as Accept) : undefined;
};

/**
 * BoardManageForm에서 사용하는 파일 확장자 옵션
 */
export const FILE_EXTENSION_OPTIONS = [
  { label: "JPG", value: "jpg" },
  { label: "PNG", value: "png" },
  { label: "PDF", value: "pdf" },
  { label: "TXT", value: "txt" },
  { label: "XLSX", value: "xlsx" },
  { label: "ZIP", value: "zip" },
  { label: "HWP", value: "hwp" },
];
