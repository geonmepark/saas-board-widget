import styled from "styled-components";
import { Controller, RegisterOptions, useFormContext } from "react-hook-form";
import { Checkbox, CheckboxGroup, Flex, Text } from "@radix-ui/themes";

export interface ISelectableItemProps {
  label: string;
  value: string;
}

export interface IFormCheckBoxProps {
  field: string;
  type: "single" | "group";
  listdata: ISelectableItemProps[];
  rules?: RegisterOptions;
}

const FormCheckBox = ({ field, rules, listdata, type }: IFormCheckBoxProps) => {
  const { control } = useFormContext();

  return (
    <Controller
      name={field}
      control={control}
      defaultValue={type === "single" ? "N" : []}
      rules={rules}
      render={({ field }) => {
        // type="single"일 때: listdata의 value 값 또는 "N" 문자열로 처리
        // 기존 데이터가 boolean(false/true) 또는 string("N"/"Y")일 수 있으므로 둘 다 처리
        if (type === "single") {
          const checkboxValue = listdata[0]?.value || "Y";
          // 체크 상태 판단: checkboxValue와 같거나 true이면 체크됨
          // 미체크 상태: "N", false, undefined, null, ""이면 미체크
          const isChecked =
            field.value === checkboxValue ||
            field.value === true ||
            (field.value !== "N" &&
              field.value !== false &&
              field.value !== null &&
              field.value !== undefined &&
              field.value !== "");

          return (
            <Container>
              <Text as={"label"} size={"2"}>
                <Flex gap={"2"}>
                  <CustomCheckbox
                    checked={isChecked}
                    onCheckedChange={(checked: boolean) => {
                      // 체크 시 listdata의 value 값, 미체크 시 "N"으로 변환
                      // boolean(false)도 "N"으로 변환하여 일관성 유지
                      field.onChange(checked ? checkboxValue : "N");
                    }}
                  />
                  {listdata[0].label}
                </Flex>
              </Text>
            </Container>
          );
        }

        // type="group"일 때: 배열로 처리 (기존 동작 유지)
        // field.value가 null, undefined, 또는 배열이 아닌 경우 빈 배열로 변환
        const checkboxValue = Array.isArray(field.value) ? field.value : [];
        return (
          <Container>
            <CustomCheckboxGroupRoot
              value={checkboxValue}
              onValueChange={field.onChange}
              style={{ flexDirection: "row", gap: "2rem" }}
            >
              {listdata.map(checkbox => (
                <CheckboxGroup.Item key={checkbox.label} value={checkbox.value}>
                  {checkbox.label}
                </CheckboxGroup.Item>
              ))}
            </CustomCheckboxGroupRoot>
          </Container>
        );
      }}
    />
  );
};

export default FormCheckBox;

const Container = styled.div`
  display: flex;
  /* padding: 1rem 0; */
`;

const CustomCheckbox = styled(Checkbox)`
  &.rt-BaseCheckboxRoot:where(.rt-variant-surface):where(
      [data-state="checked"],
      [data-state="indeterminate"]
    )::before {
    background-color: var(--primaryColor);
  }
`;
const CustomCheckboxGroupRoot = styled(CheckboxGroup.Root)`
  .rt-BaseCheckboxRoot:where(.rt-variant-surface):where(
      [data-state="checked"],
      [data-state="indeterminate"]
    )::before {
    background-color: var(--primaryColor);
  }
`;
