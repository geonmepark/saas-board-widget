/* eslint-disable react/jsx-props-no-spreading */
import { useCallback, useEffect, useMemo } from "react";
import styled from "styled-components";
import { useDropzone, type Accept } from "react-dropzone";
import { Cross1Icon } from "@radix-ui/react-icons";
import {
  Controller,
  RegisterOptions,
  useFormContext,
  useWatch,
} from "react-hook-form";
import toast from "react-hot-toast";

import { Button, ErrMsg } from "@sellkit/shared_ui";

export interface SingleFileUploadData {
  fileUrl: string;
  fileName: string;
  fileSize?: number;
  fileType?: string;
}

export interface FileItem extends SingleFileUploadData {
  file?: File;
}

export interface FormFileUploadProps {
  field: string;
  rules?: RegisterOptions;
  width?: string;
  height?: string;
  useMultiple?: boolean;
  useReadonly?: boolean;
  accept?: Accept;
  maxFiles?: number;
  maxSize?: number; // 바이트 단위 (예: 5MB = 5 * 1024 * 1024)
  helperText?: string;
}

const DEFAULT_ACCEPT: Accept = {
  "image/jpeg": [".jpeg", ".jpg"],
  "image/png": [".png"],
};

const FormFileUpload = ({
  field,
  rules,
  width = "100%",
  height = "100%",
  useMultiple = false,
  useReadonly = false,
  accept = DEFAULT_ACCEPT,
  maxFiles,
  maxSize,
  helperText,
}: FormFileUploadProps) => {
  const {
    control,
    setValue,
    formState: { errors, isSubmitted },
  } = useFormContext();

  // ! 필드 데이터
  const defaultItems = useWatch({
    control,
    name: field,
    defaultValue: [],
  });

  // null/undefined일 경우 빈 배열로 대체

  const fileItems: FileItem[] = useMemo(
    () => (Array.isArray(defaultItems) ? defaultItems : []),
    [defaultItems],
  );

  const resolvedMaxFiles = useMultiple ? (maxFiles ?? 5) : 1;
  const helperMessage =
    helperText ||
    (useMultiple
      ? `파일은 최대 ${resolvedMaxFiles}개까지 첨부할 수 있습니다.`
      : "파일은 1개만 첨부할 수 있습니다.");

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      // useReadonly가 true이면 파일 업로드 비활성화
      if (useReadonly) return;

      const newItems = acceptedFiles.map(file => {
        const url = URL.createObjectURL(file);
        return {
          file,
          fileUrl: url,
          fileName: file.name,
          fileSize: file.size,
          fileType: file.type,
        } as FileItem;
      });

      const updated = useMultiple ? [...fileItems, ...newItems] : newItems;
      if (updated.length > resolvedMaxFiles) {
        toast(`파일은 최대 ${resolvedMaxFiles}개까지 업로드 가능합니다.`, {
          duration: 2000,
        });
        return;
      }
      setValue(field, updated, { shouldValidate: true, shouldDirty: true });
    },
    [fileItems, field, setValue, useMultiple, useReadonly, resolvedMaxFiles],
  );

  const onDropRejected = useCallback(
    (fileRejections: any[]) => {
      if (useReadonly) return;

      fileRejections.forEach(rejection => {
        const { file, errors } = rejection;
        errors.forEach((error: any) => {
          if (error.code === "file-too-large") {
            const maxSizeMB = maxSize ? (maxSize / (1024 * 1024)).toFixed(1) : "제한";
            toast(`${file.name}의 용량이 너무 큽니다. (최대: ${maxSizeMB}MB)`, {
              duration: 3000,
            });
          } else if (error.code === "file-invalid-type") {
            toast(`${file.name}은(는) 지원하지 않는 파일 형식입니다.`, {
              duration: 3000,
            });
          } else if (error.code === "too-many-files") {
            toast(`파일은 최대 ${resolvedMaxFiles}개까지 업로드 가능합니다.`, {
              duration: 3000,
            });
          } else {
            toast(`${file.name} 업로드 실패: ${error.message}`, {
              duration: 3000,
            });
          }
        });
      });
    },
    [useReadonly, maxSize, resolvedMaxFiles],
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    onDropRejected,
    accept,
    multiple: useMultiple,
    maxFiles: resolvedMaxFiles,
    maxSize,
  });

  // Blob URL 해제 (메모리 누수 방지)
  useEffect(() => {
    return () => {
      fileItems.forEach(item => {
        if (item.file) {
          URL.revokeObjectURL(item.fileUrl);
          //   URL.revokeObjectURL(item.thumbnailUrl);
        }
      });
    };
  }, [fileItems]);

  return (
    <FileDropContainer>
      <Inner>
        <Dropzone
          {...(useReadonly ? {} : getRootProps())}
          $dropChecked={isDragActive}
          $size={[width, height]}
          $readonly={useReadonly}
          style={{
            display: fileItems.length > 0 ? "none" : "flex",
            cursor: useReadonly ? "default" : "pointer",
          }}
        >
          <TextArea>
            <input {...getInputProps()} />
            <p>{helperMessage}</p>
          </TextArea>
          <UploadBtn
            type="button"
            className="btn--primary"
            disabled={useReadonly}
          >
            파일첨부
          </UploadBtn>
        </Dropzone>
        <Controller
          name={field}
          control={control}
          rules={rules}
          render={() => (
            <PreviewContain>
              {fileItems.map((item, idx) => (
                // eslint-disable-next-line react/no-array-index-key
                <Preview key={idx} $readonly={useReadonly}>
                  {!useReadonly && (
                    <CloseArea>
                      <p>{item.fileName}</p>
                      <Cross1Icon
                        color="#fff"
                        width={14}
                        height={14}
                        cursor="pointer"
                        onClick={() =>
                          setValue(
                            field,
                            fileItems.filter((_, i) => i !== idx),
                            { shouldValidate: true, shouldDirty: true },
                          )
                        }
                      />
                    </CloseArea>
                  )}
                  <PreviewContent
                    onClick={() =>
                      window.open(item.fileUrl, "_blank", "noopener,noreferrer")
                    }
                    onKeyDown={e => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        window.open(
                          item.fileUrl,
                          "_blank",
                          "noopener,noreferrer",
                        );
                      }
                    }}
                    tabIndex={0}
                    role="button"
                    aria-label={`${item.fileName} 파일 새창에서 보기`}
                  >
                    {isImageFile(item) ? (
                      <img src={item.fileUrl} alt={item.fileName} />
                    ) : (
                      <FilePlaceholder>
                        <span>{item.fileName}</span>
                      </FilePlaceholder>
                    )}
                  </PreviewContent>
                </Preview>
              ))}
              {!useReadonly && (
                <PreviewInfoText
                  style={{
                    display: fileItems.length === 0 ? "none" : "flex",
                  }}
                >
                  <p>{helperMessage}</p>
                  <UploadBtn
                    className="preview"
                    type="button"
                    onClick={getRootProps().onClick}
                  >
                    파일변경
                  </UploadBtn>
                </PreviewInfoText>
              )}
            </PreviewContain>
          )}
        />
      </Inner>
      {isSubmitted && errors[field] && (
        <ErrMsg msg={String(errors[field]?.message)} />
      )}
    </FileDropContainer>
  );
};

const isImageFile = (item: FileItem) => {
  if (item.file?.type) {
    return item.file.type.startsWith("image/");
  }
  return /\.(gif|jpe?g|png|webp|bmp|svg)$/i.test(item.fileName || "");
};

// Styled Components
const FileDropContainer = styled.div`
  position: relative;
`;
const Inner = styled.div`
  position: relative;
  width: 100%;
  display: flex;
`;
const Dropzone = styled.div<{
  $dropChecked: boolean;
  $size: string[];
  $readonly: boolean;
}>`
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  padding: 30px 20px;
  gap: 10px;
  cursor: ${({ $readonly }) => ($readonly ? "default" : "pointer")};
  background-color: ${({ $readonly }) =>
    $readonly ? "rgba(128, 128, 128, 0.1)" : "rgba(91, 147, 255, 0.07)"};
  opacity: ${({ $dropChecked, $readonly }) =>
    $readonly ? 0.5 : $dropChecked ? 0.6 : 1};
  width: ${({ $size }) => $size[0]};
  height: ${({ $size }) => $size[1]};
  min-height: 100px;
  border: 2px dashed
    ${({ $readonly }) =>
      $readonly ? "rgba(128, 128, 128, 0.5)" : "rgba(221, 221, 221, 1)"};
`;
const TextArea = styled.div`
  p {
    color: #8f8585;
    text-align: center;
    font-size: 1.4rem;
  }
`;
const PreviewContain = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
`;
const Preview = styled.div<{ $readonly?: boolean }>`
  position: relative;
  width: 100%;
  max-width: 200px;
  height: 200px;
  aspect-ratio: 1/1;
  opacity: ${({ $readonly }) => ($readonly ? 0.8 : 1)};
`;
const CloseArea = styled.div`
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 3px 5px;
  background-color: rgba(0, 0, 0, 0.5);
  p {
    flex: 1;
    color: #fff;
    font-size: 14px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
`;
const UploadBtn = styled(Button)`
  &.preview {
    margin-top: 10px;
    background-color: #fff;
    color: rgba(102, 102, 102, 1);
    border: 1px solid rgba(221, 221, 221, 1);
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
    background-color: rgba(128, 128, 128, 0.3);
  }
`;
const PreviewInfoText = styled.div`
  font-weight: 500;
  font-size: 14px;
  color: rgba(153, 153, 153, 1);
  flex-direction: column;
  justify-content: center;

  button {
    width: fit-content;
  }
`;

const PreviewContent = styled.div`
  cursor: pointer;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center;
  }
`;

const FilePlaceholder = styled.div`
  width: 100%;
  height: 100%;
  border: 1px dashed rgba(221, 221, 221, 1);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 10px;
  text-align: center;
  font-size: 1.3rem;
  line-height: 1.4;
  color: rgba(102, 102, 102, 1);
  word-break: break-all;
`;

export default FormFileUpload;
