import { useState } from "react";
import {
  shopFileUploadService,
  adminFileUploadService,
  type AdminFileUploadResult,
} from "@/shared/api/fileUpload";
import type { SingleFileUploadData } from "@/shared/components/form/fileUpload/FormFileUpload";

export interface FileItem extends SingleFileUploadData {
  file?: File;
}

export type AttachmentItem = FileItem & Partial<AdminFileUploadResult>;

/**
 * 파일 업로드 훅
 * @param uploadType "shop" (웹 뷰어용) | "admin" (관리자용)
 */
export const useFileUpload = (uploadType: "shop" | "admin" = "shop") => {
  const [isUploading, setIsUploading] = useState(false);

  /**
   * 파일 객체를 추출하는 헬퍼 함수
   */
  const extractFileFromItem = (item: AttachmentItem): File | undefined => {
    if (!item || typeof item !== "object") return undefined;
    const candidate = item.file;
    if (candidate instanceof File) return candidate;

    const values = Object.values(item) as unknown[];
    return values.find(
      (value: unknown): value is File => value instanceof File,
    );
  };

  /**
   * 첨부 파일들을 업로드하고 업로드된 파일 정보를 반환
   */
  const uploadAttachments = async (
    attachments?: AttachmentItem[],
  ): Promise<AttachmentItem[] | undefined> => {
    if (!attachments?.length) {
      return attachments;
    }

    setIsUploading(true);

    try {
      const uploaded = await Promise.all(
        attachments.map(async attachment => {
          const file = extractFileFromItem(attachment);

          // 파일이 없으면 기존 데이터 그대로 반환 (이미 업로드된 파일)
          if (!file) {
            return attachment;
          }

          // 파일 타입 자동 감지 (이미지 vs 일반 파일)
          const fileType = file.type.startsWith("image/") ? "image" : "file";

          // 업로드 서비스 선택
          const response =
            uploadType === "admin"
              ? await adminFileUploadService.upload(file, "image")
              : await shopFileUploadService.upload(file, fileType);

          const uploadedFile = response.data?.[0];

          if (!uploadedFile) {
            throw new Error("파일 업로드 응답에 데이터가 없습니다.");
          }

          // file 속성 제거 후 업로드 결과와 병합
          const { file: _unusedFile, ...restAttachment } = attachment;

          return {
            ...restAttachment,
            ...uploadedFile,
          } as AttachmentItem;
        }),
      );

      return uploaded;
    } finally {
      setIsUploading(false);
    }
  };

  /**
   * 업로드된 첨부 파일에서 file 속성을 제거 (API 전송 전 sanitize)
   */
  const sanitizeAttachments = (attachments?: AttachmentItem[]) => {
    return attachments?.map(({ file: _unusedFile, ...rest }) => rest);
  };

  return {
    isUploading,
    uploadAttachments,
    sanitizeAttachments,
    extractFileFromItem,
  };
};
