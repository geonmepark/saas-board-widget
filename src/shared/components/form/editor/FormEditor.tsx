import { Controller, RegisterOptions, useFormContext } from "react-hook-form";
import Editor from "@/shared/components/form/editor/Editor";

export interface IFormEditorProps {
  field: string;
  rules?: RegisterOptions;
  isEdit?: boolean;
}

const FormEditor = ({ field, isEdit = true, rules }: IFormEditorProps) => {
  const {
    control,
    formState: { errors },
  } = useFormContext();

  if (errors[field]) {
    console.log(errors[field]?.message, "errors");
  }

  return (
    <Controller
      name={field}
      control={control}
      rules={rules}
      render={({ field }) => {
        return (
          <Editor
            onChange={field.onChange}
            content={field.value}
            isEdit={isEdit}
          />
        );
      }}
    />
  );
};

export default FormEditor;
