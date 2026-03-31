import { Button, Flex, ScrollArea } from "@radix-ui/themes";
import dayjs from "dayjs";
import { useEffect, useState, useCallback } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.min.css";
import { ko } from "date-fns/locale/ko";

import {
  Controller,
  ControllerRenderProps,
  RegisterOptions,
  useFormContext,
  useWatch,
} from "react-hook-form";
import Select, { StylesConfig } from "react-select";
import styled from "styled-components";

interface IFormDatePicker {
  field: string;
  field2?: string;
  isSingle?: boolean;
  keyColor?: string;
  useTimeOption?: boolean;
  usePeriodButton?: boolean;
  rules?: RegisterOptions;
  isDisabled?: boolean;
  placeholder?: string;
  placeholder2?: string;
  portalId?: string;
  timeSelectPortalTarget?: HTMLElement | null;
}

interface ISelectOptions {
  value: number;
  label: string;
}

const CustomMenuList = ({ children }: { children: React.ReactNode }) => {
  return <ScrollArea style={{ maxHeight: 200 }}>{children}</ScrollArea>;
};

// 시간/분 옵션을 컴포넌트 외부에서 한 번만 생성 (성능 최적화)
const HOUR_OPTIONS: ISelectOptions[] = Array.from({ length: 24 }, (_, i) => ({
  value: i,
  label: String(i).padStart(2, "0"),
}));

const MINUTE_OPTIONS: ISelectOptions[] = Array.from({ length: 60 }, (_, i) => ({
  value: i,
  label: String(i).padStart(2, "0"),
}));

// TimeSelect 기본 스타일 (성능 최적화를 위해 컴포넌트 외부에서 정의)
const TIME_SELECT_STYLES: StylesConfig<ISelectOptions, false> = {
  menuPortal: base => ({ ...base, zIndex: 9999, pointerEvents: "auto" }),
  dropdownIndicator: (styles, { selectProps }) => ({
    ...styles,
    transform: selectProps.menuIsOpen ? "rotate(180deg)" : "none",
    color: selectProps.menuIsOpen ? "var(--primaryColor)" : "var(--gray-300)",
    ":hover": {
      color: selectProps.menuIsOpen ? "var(--primaryColor)" : "var(--gray-300)",
    },
  }),
  indicatorSeparator: base => ({
    ...base,
    display: "none",
  }),
  container: base => ({
    ...base,
    boxShadow: "none",
    width: "6rem",
  }),
  control: (base, { menuIsOpen }) => ({
    ...base,
    height: 36,
    minHeight: 36,
    borderRadius: 3,
    boxShadow: "none",
    fontSize: "1.4rem",
    fontWeight: 500,
    ":hover": {
      backgroundColor: menuIsOpen ? "var(--gray-0)" : "var(--hoverColor)",
      borderColor: menuIsOpen ? "var(--primaryColor)" : "var(--gray-300)",
    },
    borderColor: menuIsOpen ? "var(--primaryColor)" : "var(--gray-300)",
    transition: "all 0.2s ease",
  }),
  option: (base, { isSelected, isFocused }) => ({
    ...base,
    fontSize: "1.4rem",
    fontWeight: isSelected ? 600 : 500,
    color: isSelected ? "var(--primaryColor)" : "var(--gray-700)",
    backgroundColor:
      isFocused || isSelected ? "var(--gray-0)" : "var(--gray-0)",
    ":hover": {
      backgroundColor: "var(--gray-200-80)",
    },
    ":active": {
      color: "var(--primaryColor)",
    },
    transition: "all 0.2s ease",
  }),
  singleValue: (provided, { selectProps }) => ({
    ...provided,
    color: selectProps.menuIsOpen ? "var(--primaryColor)" : "var(--gray-900)",
    fontWeight: 500,
    fontSize: "14px",
    lineHeight: "1",
    transition: "all 0.2s ease",
  }),
};

// Select theme 메모이제이션 (성능 최적화)
const SELECT_THEME = (theme: any) => ({
  ...theme,
  colors: {
    ...theme.colors,
    primary25: "#EDF0F4",
    primary: "var(--primaryColor)",
  },
});

// DropdownIndicator 컴포넌트 메모이제이션
const HourDropdownIndicator = () => (
  <div
    style={{
      padding: "0 0.8rem 0 0",
      display: "flex",
      alignItems: "center",
      fontSize: "1.2rem",
    }}
  >
    시
  </div>
);

const MinuteDropdownIndicator = () => (
  <div
    style={{
      padding: "0 0.8rem 0 0",
      display: "flex",
      alignItems: "center",
      fontSize: "1.2rem",
    }}
  >
    분
  </div>
);

// Select components 객체 메모이제이션
const HOUR_SELECT_COMPONENTS = {
  DropdownIndicator: HourDropdownIndicator,
  MenuList: CustomMenuList,
};

const MINUTE_SELECT_COMPONENTS = {
  DropdownIndicator: MinuteDropdownIndicator,
  MenuList: CustomMenuList,
};

// 시간과 분 선택 컴포넌트
const TimeSelect = ({
  field,
  isDisabled = true,
  handleUpdateDate,
  timeSelectPortalTarget,
}: {
  isDisabled?: boolean;
  field: ControllerRenderProps;
  timeSelectPortalTarget?: HTMLElement | null;
  handleUpdateDate: (
    type: "hour" | "minute",
    value: number,
    field: ControllerRenderProps,
  ) => void;
}) => {
  const defaultTime = dayjs(field.value).hour();
  const defaultMinute = dayjs(field.value).minute();

  return (
    <StyledTimeSelectWrapper>
      <Select
        theme={SELECT_THEME}
        components={HOUR_SELECT_COMPONENTS}
        options={HOUR_OPTIONS}
        value={field.value ? HOUR_OPTIONS[defaultTime] : HOUR_OPTIONS[0]}
        styles={TIME_SELECT_STYLES}
        onChange={option => {
          if (option) handleUpdateDate("hour", option.value, field);
        }}
        isDisabled={isDisabled}
        isSearchable={false}
        // & select 포탈
        menuPortalTarget={timeSelectPortalTarget || document.body || null}
        menuPlacement="auto"
        menuPosition={"fixed"}
        menuShouldScrollIntoView={false}
      />
      <Select
        theme={SELECT_THEME}
        components={MINUTE_SELECT_COMPONENTS}
        options={MINUTE_OPTIONS}
        value={field.value ? MINUTE_OPTIONS[defaultMinute] : MINUTE_OPTIONS[0]}
        styles={TIME_SELECT_STYLES}
        onChange={option => {
          if (option) handleUpdateDate("minute", option.value, field);
        }}
        isDisabled={isDisabled}
        isSearchable={false}
        // & select 포탈
        menuPortalTarget={timeSelectPortalTarget || document.body || null}
        menuPosition={"fixed"}
        menuPlacement="auto"
        menuShouldScrollIntoView={false}
      />
    </StyledTimeSelectWrapper>
  );
};

const FormDatepicker = ({
  field,
  field2,
  isSingle = false,
  keyColor = "#a8afb8",
  useTimeOption = false,
  usePeriodButton = false,
  isDisabled = false,
  rules,
  placeholder = isSingle ? "날짜 선택" : "시작일",
  placeholder2 = "종료일",
  portalId,
  timeSelectPortalTarget,
}: IFormDatePicker) => {
  const { control, setValue } = useFormContext();

  // useWatch로 리렌더링 최적화 - 값이 실제로 변경될 때만 리렌더링
  const fieldValue = useWatch({ control, name: field });
  const field2Value = useWatch({
    control,
    name: field2 || "",
    disabled: !field2,
  });

  const [start, setStart] = useState<Date | undefined>(
    fieldValue ? dayjs(fieldValue).toDate() : undefined,
  );
  const [end, setEnd] = useState<Date | undefined>(
    field2Value ? dayjs(field2Value).toDate() : undefined,
  );

  // fieldValue 변경 시에만 start 업데이트
  useEffect(() => {
    if (fieldValue) {
      setStart(dayjs(fieldValue).toDate());
    } else {
      setStart(undefined);
    }
  }, [fieldValue]);

  // field2Value 변경 시에만 end 업데이트
  useEffect(() => {
    if (field2Value) {
      setEnd(dayjs(field2Value).toDate());
    } else {
      setEnd(undefined);
    }
  }, [field2Value]);

  // 날짜 포맷 통일 (useTimeOption에 따라 결정)
  const getDateFormat = useCallback(() => {
    return useTimeOption ? "YYYY-MM-DD HH:mm:ss" : "YYYY-MM-DD";
  }, [useTimeOption]);

  // 시와 분을 선택할 경우 데이트피커 값을 업데이트
  const handleUpdateDate = useCallback(
    (type: "hour" | "minute", value: number, field: ControllerRenderProps) => {
      const currentDate = dayjs(field.value);
      const updatedDate =
        type === "hour"
          ? currentDate.set("hour", value)
          : currentDate.set("minute", value);
      setStart(updatedDate.toDate());
      field.onChange(updatedDate.format(getDateFormat()));
    },
    [getDateFormat],
  );

  // 기간 버튼 클릭 핸들러
  const handlePeriodClick = useCallback(
    (period: "1day" | "1week" | "1month" | "6month" | "1year") => {
      const today = dayjs();
      let newStart: dayjs.Dayjs;
      switch (period) {
        case "1day":
          newStart = today.subtract(1, "day");
          break;
        case "1week":
          newStart = today.subtract(1, "week");
          break;
        case "1month":
          newStart = today.subtract(1, "month");
          break;
        case "6month":
          newStart = today.subtract(6, "month");
          break;
        case "1year":
          newStart = today.subtract(1, "year");
          break;
        default:
          newStart = today;
      }

      const newEnd = today;
      setStart(newStart.toDate());
      setEnd(newEnd.toDate());
      // 폼 값 업데이트
      setValue(field, newStart.format("YYYY-MM-DD"), {
        shouldDirty: true,
      });
      if (field2) {
        setValue(field2, newEnd.format("YYYY-MM-DD"), {
          shouldDirty: true,
        });
      }
    },
    [field, field2, setValue],
  );

  // 오늘 버튼 (startDate = today, endDate = today)
  const handleTodayClick = useCallback(() => {
    const today = dayjs();
    setStart(today.toDate());
    setEnd(today.toDate());
    setValue(field, today.format("YYYY-MM-DD"), { shouldDirty: true });
    if (field2) {
      setValue(field2, today.format("YYYY-MM-DD"), {
        shouldDirty: true,
      });
    }
  }, [field, field2, setValue]);

  // 기간 버튼 핸들러들 메모이제이션
  const handleWeekClick = useCallback(
    () => handlePeriodClick("1week"),
    [handlePeriodClick],
  );
  const handleMonthClick = useCallback(
    () => handlePeriodClick("1month"),
    [handlePeriodClick],
  );
  const handleSixMonthClick = useCallback(
    () => handlePeriodClick("6month"),
    [handlePeriodClick],
  );

  // DatePicker onChange 핸들러들 메모이제이션
  const handleSingleDateChange = useCallback(
    (date: Date | null, fieldOnChange: (value: string | null) => void) => {
      if (date === null) {
        setStart(undefined);
        fieldOnChange(null);
      } else {
        setStart(dayjs(date).toDate());
        fieldOnChange(dayjs(date).format(getDateFormat()));
      }
    },
    [getDateFormat],
  );

  const handleStartDateChange = useCallback(
    (date: Date | null, fieldOnChange: (value: string | null) => void) => {
      if (date === null) {
        setStart(undefined);
        fieldOnChange(null);
      } else {
        setStart(dayjs(date).toDate());
        fieldOnChange(dayjs(date).format(getDateFormat()));
      }
    },
    [getDateFormat],
  );

  const handleEndDateChange = useCallback(
    (date: Date | null, fieldOnChange: (value: string | null) => void) => {
      if (date === null) {
        setEnd(undefined);
        fieldOnChange(null);
      } else {
        setEnd(date as Date);
        fieldOnChange(dayjs(date).format(getDateFormat()));
      }
    },
    [getDateFormat],
  );

  // dayClassName 메모이제이션
  const getDayClassName = useCallback((date: Date) => {
    return date.getDay() === 0 || date.getDay() === 6
      ? "react-datepicker__day--weekend"
      : "";
  }, []);

  return (
    <StyledDatePickerWrapper $color={keyColor}>
      {isSingle ? (
        <Controller
          name={field}
          control={control}
          defaultValue={null}
          rules={rules}
          render={({ field }) => {
            return (
              <StyledDatePickedInnerWrapper className="StyledDatePickedInnerWrapper">
                <DatePicker
                  locale={ko}
                  popperPlacement={"bottom-start"}
                  dateFormatCalendar={"yyyy년MM월"}
                  portalId={portalId}
                  onKeyDown={e => {
                    e.preventDefault();
                  }}
                  showIcon
                  selected={start || undefined}
                  dateFormat={"yyyy / MM / dd"}
                  placeholderText={placeholder}
                  onChange={date =>
                    handleSingleDateChange(date, field.onChange)
                  }
                  dayClassName={getDayClassName}
                />
                {useTimeOption && (
                  <TimeSelect
                    field={field}
                    handleUpdateDate={handleUpdateDate}
                    timeSelectPortalTarget={timeSelectPortalTarget}
                  />
                )}
              </StyledDatePickedInnerWrapper>
            );
          }}
        />
      ) : (
        <>
          {/* 기간 버튼: isSingle이 false이고 usePeriodButton가 true일 때만 노출 */}
          {/* 임시로 만듦 추후에 변경 부탁드립니다. */}
          {usePeriodButton && (
            <Flex gap={"2"}>
              <Button
                type={"button"}
                variant={"outline"}
                color={"gray"}
                onClick={handleTodayClick}
              >
                오늘
              </Button>
              <Button
                type={"button"}
                variant={"outline"}
                color={"gray"}
                onClick={handleWeekClick}
              >
                1주일
              </Button>
              <Button
                type={"button"}
                variant={"outline"}
                color={"gray"}
                onClick={handleMonthClick}
              >
                1개월
              </Button>
              <Button
                type={"button"}
                variant={"outline"}
                color={"gray"}
                onClick={handleSixMonthClick}
              >
                6개월
              </Button>
            </Flex>
          )}
          <div style={{ paddingLeft: usePeriodButton ? "2rem" : "" }}>
            <Controller
              name={field}
              control={control}
              defaultValue={null}
              rules={rules}
              render={({ field }) => {
                return (
                  <StyledDatePickedInnerWrapper className="StyledDatePickedInnerWrapper">
                    <DatePicker
                      locale={ko}
                      popperPlacement={"bottom-start"}
                      dateFormatCalendar={"yyyy년 MM월"}
                      portalId={portalId}
                      showIcon
                      selected={start || undefined}
                      dateFormat={"yyyy / MM / dd"}
                      placeholderText={placeholder}
                      onChange={date =>
                        handleStartDateChange(date, field.onChange)
                      }
                      selectsStart
                      startDate={start || undefined}
                      endDate={end || undefined}
                      maxDate={end || undefined}
                      monthsShown={2}
                      disabled={isDisabled}
                      dayClassName={getDayClassName}
                    />
                    {useTimeOption && (
                      <TimeSelect
                        field={field}
                        isDisabled={!start || isDisabled}
                        handleUpdateDate={handleUpdateDate}
                        timeSelectPortalTarget={timeSelectPortalTarget}
                      />
                    )}
                  </StyledDatePickedInnerWrapper>
                );
              }}
            />
          </div>
          <Flex style={{ padding: "0 1rem" }}> ~ </Flex>
          {field2 && (
            <div>
              <Controller
                name={field2}
                control={control}
                defaultValue={null}
                rules={rules}
                render={({ field }) => {
                  return (
                    <StyledDatePickedInnerWrapper className="StyledDatePickedInnerWrapper">
                      <DatePicker
                        locale={ko}
                        popperPlacement={"bottom-start"}
                        portalId={portalId}
                        showIcon
                        selected={end || undefined}
                        dateFormat={"yyyy / MM / dd"}
                        dateFormatCalendar={"yyyy년 MM월"}
                        placeholderText={placeholder2}
                        onChange={date =>
                          handleEndDateChange(date, field.onChange)
                        }
                        selectsEnd
                        startDate={start || undefined}
                        endDate={end || undefined}
                        minDate={start || undefined}
                        monthsShown={2}
                        disabled={isDisabled}
                        dayClassName={getDayClassName}
                      />
                      {useTimeOption && (
                        <TimeSelect
                          field={field}
                          handleUpdateDate={handleUpdateDate}
                          isDisabled={!end || isDisabled}
                          timeSelectPortalTarget={timeSelectPortalTarget}
                        />
                      )}
                    </StyledDatePickedInnerWrapper>
                  );
                }}
              />
            </div>
          )}
        </>
      )}
    </StyledDatePickerWrapper>
  );
};
const StyledDatePickerWrapper = styled.div<{ $color: string }>`
  display: flex;
  align-items: center;

  .react-datepicker-wrapper {
    svg {
      padding: 10px;
      right: 0;
    }
    input {
      padding: 8px;
      border-radius: 4px;
      border: solid 1px #ddd;
      min-height: 3.6rem;
      width: 130px;
      outline: none;
    }
  }

  .react-datepicker-popper[data-placement^="bottom"]
    .react-datepicker__triangle {
    fill: #fff;
  }
  .react-datepicker__navigation {
    width: 20px;
    height: 20px;
    top: 22px;
    margin: 0 20px;
  }
  .react-datepicker__navigation-icon::before {
    /* display: none; */
  }
  .react-datepicker__month-container {
    padding: 10px;
    .react-datepicker__header {
      background-color: transparent;
    }
  }
  .react-datepicker {
    border: none;
    box-shadow: 0px 4px 12px rgba(0, 0, 0, 0.1);
    border-radius: 0.5rem;
  }

  .react-datepicker__day--weekend {
    color: red;
    font-weight: 500;
  }

  .react-datepicker__header {
    background-color: transparent;
    color: white;
    padding: 10px 0;
    border-bottom: none;
    border-top-left-radius: 8px;
    border-top-right-radius: 8px;
  }

  .react-datepicker__current-month,
  .react-datepicker-time__header {
    font-size: 16px;
    font-weight: bold;
    padding-bottom: 10px;
  }

  .react-datepicker__day-name,
  .react-datepicker__day,
  .react-datepicker__time-name {
    font-size: 14px;
    width: 2.5rem;
    line-height: 2.5rem;
    display: inline-block;
  }

  .react-datepicker__day--selected,
  .react-datepicker__day--keyboard-selected {
    background-color: transparent;
    /* border-radius: 50%; */
  }

  .react-datepicker__day--today {
    font-weight: bold;
  }

  .react-datepicker__day:hover {
    background-color: var(--primaryColor);
    color: #fff;
    border-radius: 0.2rem;
    /* border-radius: 50%; */
  }

  .react-datepicker__time-container .react-datepicker__time {
    background-color: #f5f5f5;
    border-left: 1px solid #ddd;
  }

  .react-datepicker__time-container
    .react-datepicker__time
    .react-datepicker__time-box
    ul.react-datepicker__time-list
    li.react-datepicker__time-list-item {
    height: 2.5rem;
    line-height: 2.5rem;
    font-size: 14px;
    color: #333;
  }

  .react-datepicker__time-container
    .react-datepicker__time
    .react-datepicker__time-box
    ul.react-datepicker__time-list
    li.react-datepicker__time-list-item--selected {
    background-color: #007bff;
    color: white;
  }
  .react-datepicker__day--selected,
  .react-datepicker__day--in-selecting-range,
  .react-datepicker__day--in-range,
  .react-datepicker__month-text--selected,
  .react-datepicker__month-text--in-selecting-range,
  .react-datepicker__month-text--in-range,
  .react-datepicker__quarter-text--selected,
  .react-datepicker__quarter-text--in-selecting-range,
  .react-datepicker__quarter-text--in-range,
  .react-datepicker__year-text--selected,
  .react-datepicker__year-text--in-selecting-range,
  .react-datepicker__year-text--in-range {
    background-color: rgba(0, 0, 0, 0.8);
    ${({ $color }) => {
      return `
    background-color:${$color}
  `;
      return ``;
    }}
  }
`;
const StyledDatePickedInnerWrapper = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
`;
const StyledTimeSelectWrapper = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  /* padding-right: 1rem; */
`;
export default FormDatepicker;
