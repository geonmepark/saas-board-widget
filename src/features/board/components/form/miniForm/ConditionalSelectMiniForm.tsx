import { useEffect } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { FormSelect } from "@sellkit/shared_ui";

interface ConditionalSelectMiniFormProps {
  fieldName: string;
  watchField: string;
  watchValue?: string; // 활성화 조건 값 (기본값: "Y")
}

export const ConditionalSelectMiniForm = ({
  fieldName,
  watchField,
  watchValue = "Y",
}: ConditionalSelectMiniFormProps) => {
  const { control, setValue } = useFormContext();
  const currentValue = useWatch({
    control,
    name: watchField,
  });

  // watchValue와 일치할 때만 활성화
  const isEnabled = currentValue === watchValue;

  // 비활성화될 때 select 값 초기화
  useEffect(() => {
    if (!isEnabled) {
      setValue(fieldName, "N", { shouldDirty: true });
    }
  }, [isEnabled, fieldName, setValue]);

  return (
    <FormSelect
      field={fieldName}
      size="S"
      listData={[
        { label: "선택", value: "N" },
        { label: "필수", value: "Y" },
      ]}
      labelKey="label"
      valueKey="value"
      isDisabled={!isEnabled}
    />
  );
};

export default ConditionalSelectMiniForm;
