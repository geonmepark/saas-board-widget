import styled from "styled-components";
import { useEffect, useRef, useState } from "react";
import {
  Controller,
  RegisterOptions,
  useFormContext,
  useWatch,
} from "react-hook-form";
import Tagify from "@yaireo/tagify";
import "@yaireo/tagify/dist/tagify.css";
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
import DragSort from "@yaireo/dragsort";
import "@yaireo/dragsort/dist/dragsort.css";
// import toast from "react-hot-toast";

export interface IFormInputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  field: string;
  rules?: RegisterOptions;
}

const FormTags = ({ field, rules, ...rest }: IFormInputProps) => {
  const inputRef = useRef<HTMLInputElement | null>(null); // input을 위한 ref
  const tagifyRef = useRef<Tagify | null>(null); // Tagify 인스턴스를 위한 ref

  const {
    control,
    setValue,
    getValues,
    formState: { errors },
  } = useFormContext();

  // useWatch로 form의 값 변경 감지
  const watchedValue = useWatch({
    control,
    name: field,
    defaultValue: getValues(field) || [],
  });

  const initialTags: string[] = getValues(field) || [];
  const [tags, setTags] = useState<string[]>(initialTags); // 태그 상태

  useEffect(() => {
    if (inputRef.current) {
      // 초기 form 값 가져오기
      const currentFormValue = getValues(field) || [];
      const formTags = Array.isArray(currentFormValue) ? currentFormValue : [];

      const tagify = new Tagify(inputRef.current, {
        focusable: false,
        dropdown: {
          position: "input",
          enabled: 0,
        },
        placeholder: "콤마, 엔터로 선택지를 구분해주세요.",
      });

      tagifyRef.current = tagify; // Tagify 인스턴스 저장

      // 초기 form 값이 있으면 Tagify에 반영
      if (formTags.length > 0) {
        tagify.addTags(formTags);
        setTags(formTags);
      }

      // eslint-disable-next-line no-new
      new DragSort(tagify.DOM.scope, {
        // eslint-disable-next-line prefer-template
        selector: "." + tagify.settings.classNames.tag,
        callbacks: {
          dragEnd() {
            // 드래그 종료 후 Tagify의 값 업데이트
            tagify.updateValueByDOMTags();
            setTags(tagify.value.map((v: any) => v.value));
          },
        },
      });

      // 태그 추가 이벤트 리스너
      tagify.on("add", () => {
        setTags(tagify.value.map((v: any) => v.value));
      });

      // // 태그 제거 이벤트 리스너
      tagify.on("remove", () => {
        setTags(tagify.value.map((v: any) => v.value));
      });

      return () => {
        tagify.destroy(); // 컴포넌트 언마운트 시 Tagify 인스턴스 제거
        tagifyRef.current = null;
      };
    }
    return undefined;
  }, [field, getValues]);

  // form 값 변경 시 Tagify 동기화
  useEffect(() => {
    if (tagifyRef.current) {
      const formValue = Array.isArray(watchedValue) ? watchedValue : [];
      const currentTags = tagifyRef.current.value.map((v: any) => v.value);

      // form 값과 현재 Tagify 값이 다를 때만 동기화
      const formValueStr = JSON.stringify(formValue.sort());
      const currentTagsStr = JSON.stringify(currentTags.sort());

      if (formValueStr !== currentTagsStr) {
        // 무한 루프 방지를 위해 setValue 호출 없이 Tagify만 업데이트
        tagifyRef.current.removeAllTags();
        if (formValue.length > 0) {
          tagifyRef.current.addTags(formValue);
        }
        setTags(formValue);
      }
    }
  }, [watchedValue, field]);

  useEffect(() => {
    setValue(field, tags, { shouldDirty: false });
  }, [tags, field, setValue]);

  if (errors[field]) {
    console.log(errors[field]?.message, "errors");
  }

  return (
    <TagsContain>
      <Controller
        name={field}
        control={control}
        defaultValue={initialTags}
        rules={rules}
        render={({ field: { value, onChange, ...fieldProps } }) => {
          return (
            <input
              {...fieldProps}
              ref={inputRef}
              name={"tags-outside"}
              className={"tagify--outside"}
              placeholder={"콤마, 엔터로 선택지를 구분해주세요."}
              defaultValue={value || []}
              // value={value || ""} // value가 없으면 빈 문자열로 처리
              // value={tags.join(",")}
              onChange={() => {
                onChange(tags); // setTags로 갱신된 value 배열을 폼에 반영
              }}
              {...rest}
            />
          );
        }}
      />
    </TagsContain>
  );
};

const TagsContain = styled.div`
  width: 100%;
  display: flex;
  align-items: center;
  gap: 40px;
  /* &.textFiled {
    align-items: unset;
    padding-top: 5px;
    h4 {
      padding-top: 10px;
    }
  } */
  .tagify--outside {
    width: 100%;
    align-items: center;
    border-radius: 0.3rem;
  }
  .tagify--outside .tagify__input:hover {
    border: 1px solid #e6e5e6;
  }
  .tagify--outside .tagify__input::before {
    color: #898484;
    font-weight: normal;
  }

  .tagify--outside.tagify--focus .tagify__input {
    transition: 0s;
    border: 1px solid #e6e5e6;
  }

  /* 입력 필드가 비어있을 때 placeholder 표시 */
  .tagify--outside .tagify__input:empty::before {
    content: attr(data-placeholder);
    opacity: 1;
  }

  /* 포커스가 있어도 입력이 없으면 placeholder 표시 */
  .tagify--outside.tagify--focus .tagify__input:empty::before {
    content: attr(data-placeholder);
    opacity: 1;
  }

  /* 입력이 시작되면 placeholder 숨김 */
  .tagify--outside .tagify__input:not(:empty)::before {
    display: none;
  }

  .tagify--outside .tagify__input {
    border-radius: 2px;
    font-size: 13px;
    font-weight: 600;
    padding: 10px 10px;
    border: 1px solid #e6e5e6;
    margin: 5px;
    text-align: left;
    transition: 0.1s;
  }

  .tagify--focus {
    border: 1px solid #e6e5e6;
  }
  .tagify__tag > div::before {
    box-shadow: unset;
    background-color: #e6e5e6;
  }
`;

export default FormTags;
