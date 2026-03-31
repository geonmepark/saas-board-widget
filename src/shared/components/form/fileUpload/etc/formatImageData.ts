export const formatImageData = (imageData: any) => {
  if (!imageData) return [];

  // fileUrl이 null인 경우 (이미지가 없는 경우) 빈 배열 반환
  if (imageData.fileUrl === null && imageData.fileName === null) {
    return [];
  }

  // 단일 이미지 객체인 경우
  if (imageData.fileUrl && imageData.fileName) {
    return [
      {
        fileUrl: imageData.fileUrl,
        fileName: imageData.fileName,
      },
    ];
  }

  // 배열인 경우 (기존 데이터가 이미 배열 형태)
  if (Array.isArray(imageData)) {
    return imageData.map((item: any) => ({
      fileUrl: item.fileUrl,
      fileName: item.fileName,
    }));
  }

  return [];
};
