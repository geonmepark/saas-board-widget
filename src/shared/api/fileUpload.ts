import { publicClient } from "./client";
import { httpPostForm, ApiResponse } from "./https";

/** 단일 파일 업로드 응답 데이터 */
export interface SingleFileUploadData {
  url: string;
  fileName: string;
  fileSize?: number;
  mimeType?: string;
}

export interface AdminFileUploadResult {
  fileUrl?: string;
  fileName?: string;
  thumbnailUrl?: string;
  fileSize?: number;
  mimeType?: string;
  [key: string]: unknown;
}

export type AdminFileUploadResponse = ApiResponse<AdminFileUploadResult[]>;

/** 파일 업로드 API 응답 */
export interface FileUploadResponse
  extends ApiResponse<SingleFileUploadData[]> {
  success: boolean;
  data: SingleFileUploadData[];
  message?: string;
}

/**
 * S3 파일 업로드 서비스 (레거시)
 * - 단일 파일 업로드만 제공
 * - 새로운 코드에서는 shopFileUploadService 또는 adminFileUploadService 사용 권장
 */
export const s3FileService = {
  /**
   * 단일 파일을 S3에 업로드
   * @param file - 업로드할 파일
   * @returns 업로드된 파일 정보
   */
  upload: (file: File): Promise<FileUploadResponse> => {
    const formData = new FormData();
    formData.append("file", file);

    // 동영상 파일인 경우 별도 엔드포인트 사용
    const isVideo = file.type.startsWith("video/");
    const endpoint = isVideo ? "/upload/s3/video" : "/uploads";

    return httpPostForm<FileUploadResponse>(publicClient, endpoint, formData);
  },
};

type AdminUploadType = "image" | "excel" | string;
type ShopUploadType = "image" | "file" | string;

export const adminFileUploadService = {
  upload: (
    file: File,
    type: AdminUploadType = "image",
  ): Promise<AdminFileUploadResponse> => {
    const formData = new FormData();
    formData.append("file", file);

    return httpPostForm<AdminFileUploadResponse>(
      publicClient,
      `/uploads/${type}`,
      formData,
    );
  },
};

/**
 * Shop(Web 뷰어) 파일 업로드 서비스
 * - publicClient 사용 (인증 불필요)
 * - 비회원도 파일 업로드 가능
 */
export const shopFileUploadService = {
  upload: (
    file: File,
    type: ShopUploadType = "image",
  ): Promise<AdminFileUploadResponse> => {
    const formData = new FormData();
    formData.append("file", file);

    return httpPostForm<AdminFileUploadResponse>(
      publicClient,
      `/uploads/${type}`,
      formData,
    );
  },
};
