import { useCallback } from "react";
// todo 파일업로드 연동
// import { useFileUpload, useMultiFileUpload } from "@/hooks/useFileUpload";

export const useCheckImageUpload = () => {
  // todo 파일업로드 연동
  // const { mutateAsync: uploadFile } = useFileUpload();
  // const { mutateAsync: multiUploadFile } = useMultiFileUpload();

  // 단일 이미지 업로드 확인 및 처리 (썸네일용)
  const checkSingleUpload = useCallback(
    async (imageData: any[]) => {
      if (!imageData || !Array.isArray(imageData) || imageData.length === 0) {
        return {};
      }

      // 실제 파일이 있는 항목만 필터링
      const filesWithFile = imageData.filter((item: any) => item.file);
      // 기존 이미지 객체들만 필터링
      const existingImages = imageData.filter(
        (item: any) => !item.file && item.fileUrl,
      );

      if (filesWithFile.length > 0) {
        // todo 파일업로드 연동
        // try {
        //   const { data } = await uploadFile(filesWithFile[0].file);
        //   // 새로 업로드된 파일만 할당 (단일 이미지)
        //   const [uploadedFile] = data;
        //   return uploadedFile;
        // } catch (error) {
        //   console.error("단일 이미지 업로드 실패", error);
        //   throw error;
        // }
        return {};
      } else if (existingImages.length > 0) {
        // 파일이 없고 기존 이미지만 있는 경우, 첫 번째 이미지만 선택
        const [firstImage] = existingImages;
        return firstImage;
      } else {
        // 파일도 없고 기존 이미지도 없는 경우 (모두 삭제된 경우) 빈 객체로 설정
        return {};
      }
    },
    [],
  );

  // 다중 이미지 업로드 확인 및 처리 (스토어 이미지용)
  const checkMultiUpload = useCallback(
    async (imageData: any[]) => {
      if (!imageData || !Array.isArray(imageData) || imageData.length === 0) {
        return imageData;
      }

      // 새로 추가된 파일들만 필터링
      const newFiles = imageData.filter((item: any) => item.file);

      if (newFiles.length > 0) {
        // todo 파일업로드 연동
        // try {
        //   // 새 파일들만 업로드
        //   const uploadedData = await multiUploadFile(newFiles);

        //   // 기존 이미지 + 새로 업로드된 이미지로 교체
        //   return imageData.map((item: any) => {
        //     if (item.file) {
        //       // 새로 업로드된 파일인 경우, 업로드 결과로 교체
        //       const uploadedItem = uploadedData.find(
        //         (uploaded: any) => uploaded.fileName === item.fileName,
        //       );
        //       return uploadedItem || item;
        //     }
        //     // 기존 이미지인 경우 그대로 유지
        //     return item;
        //   });
        // } catch (error) {
        //   console.error("다중 이미지 업로드 실패", error);
        //   throw error;
        // }
        return imageData;
      }

      return imageData;
    },
    [],
  );

  return {
    checkSingleUpload,
    checkMultiUpload,
  };
};
