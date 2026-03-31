import { Button } from "@radix-ui/themes";
import dayjs from "dayjs";
import { useState, useEffect, useCallback } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.min.css";
import { ko } from "date-fns/locale/ko";
import styled from "styled-components";

interface DateRangePickerProps {
  startDate: string;
  endDate: string;
  onStartDateChange: (date: string) => void;
  onEndDateChange: (date: string) => void;
  usePeriodButton?: boolean;
}

const DateRangePicker = ({
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
  usePeriodButton = false,
}: DateRangePickerProps) => {
  const [start, setStart] = useState<Date | undefined>(
    startDate ? dayjs(startDate).toDate() : undefined,
  );
  const [end, setEnd] = useState<Date | undefined>(
    endDate ? dayjs(endDate).toDate() : undefined,
  );

  // startDate prop 변경 시 로컬 상태 동기화
  useEffect(() => {
    if (startDate) {
      setStart(dayjs(startDate).toDate());
    } else {
      setStart(undefined);
    }
  }, [startDate]);

  // endDate prop 변경 시 로컬 상태 동기화
  useEffect(() => {
    if (endDate) {
      setEnd(dayjs(endDate).toDate());
    } else {
      setEnd(undefined);
    }
  }, [endDate]);

  // 기간 버튼 클릭 핸들러
  const handlePeriodClick = useCallback(
    (period: "1day" | "1week" | "1month" | "6month") => {
      const today = dayjs();
      let newStart: dayjs.Dayjs;
      switch (period) {
        case "1day":
          newStart = today;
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
        default:
          newStart = today;
      }

      const newEnd = today;
      setStart(newStart.toDate());
      setEnd(newEnd.toDate());
      onStartDateChange(newStart.format("YYYY-MM-DD"));
      onEndDateChange(newEnd.format("YYYY-MM-DD"));
    },
    [onStartDateChange, onEndDateChange],
  );

  // 오늘 버튼
  const handleTodayClick = useCallback(() => {
    handlePeriodClick("1day");
  }, [handlePeriodClick]);

  // 기간 버튼 핸들러들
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

  // 시작일 변경 핸들러
  const handleStartDateChange = useCallback(
    (date: Date | null) => {
      if (date === null) {
        setStart(undefined);
        onStartDateChange("");
      } else {
        setStart(date);
        onStartDateChange(dayjs(date).format("YYYY-MM-DD"));
      }
    },
    [onStartDateChange],
  );

  // 종료일 변경 핸들러
  const handleEndDateChange = useCallback(
    (date: Date | null) => {
      if (date === null) {
        setEnd(undefined);
        onEndDateChange("");
      } else {
        setEnd(date);
        onEndDateChange(dayjs(date).format("YYYY-MM-DD"));
      }
    },
    [onEndDateChange],
  );

  // dayClassName
  const getDayClassName = useCallback((date: Date) => {
    return date.getDay() === 0 || date.getDay() === 6
      ? "react-datepicker__day--weekend"
      : "";
  }, []);

  return (
    <StyledDateRangeWrapper>
      {usePeriodButton && (
        <PeriodButtonWrapper>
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
        </PeriodButtonWrapper>
      )}
      <DatePickerRow>
        <DatePicker
          locale={ko}
          popperPlacement={"bottom-start"}
          dateFormatCalendar={"yyyy년 MM월"}
          showIcon
          selected={start || undefined}
          dateFormat={"yyyy / MM / dd"}
          placeholderText="시작일"
          onChange={handleStartDateChange}
          selectsStart
          startDate={start || undefined}
          endDate={end || undefined}
          maxDate={end || undefined}
          monthsShown={2}
          dayClassName={getDayClassName}
        />
        <Separator>~</Separator>
        <DatePicker
          locale={ko}
          popperPlacement={"bottom-start"}
          dateFormatCalendar={"yyyy년 MM월"}
          showIcon
          selected={end || undefined}
          dateFormat={"yyyy / MM / dd"}
          placeholderText="종료일"
          onChange={handleEndDateChange}
          selectsEnd
          startDate={start || undefined}
          endDate={end || undefined}
          minDate={start || undefined}
          monthsShown={2}
          dayClassName={getDayClassName}
        />
      </DatePickerRow>
    </StyledDateRangeWrapper>
  );
};

export default DateRangePicker;

const StyledDateRangeWrapper = styled.div`
  width: 100%;
  display: flex;
  /* flex-direction: column; */
  align-items: center;
  gap: 1rem;
  @container (max-width: 768px) {
    flex-direction: column;
    align-items: flex-start;
  }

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
      font-size: 1.4rem;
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
  }

  .react-datepicker__day--today {
    font-weight: bold;
  }

  .react-datepicker__day:hover {
    background-color: var(--primaryColor);
    color: #fff;
    border-radius: 0.2rem;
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
    background-color: var(--primaryColor);
  }
`;

const PeriodButtonWrapper = styled.div`
  display: flex;
  gap: 0.8rem;
  flex-wrap: wrap;

  @container (max-width: 768px) {
    gap: 0.6rem;

    button {
      font-size: 1.3rem;
      padding: 0.6rem 1rem;
      flex: 1;
      min-width: 60px;
    }
  }
`;

const DatePickerRow = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  flex-wrap: wrap;

  @container (max-width: 768px) {
    gap: 0.8rem;
    width: 100%;

    .react-datepicker-wrapper {
      /* flex: 1; */
      /* min-width: 130px; */
    }
  }
`;

const Separator = styled.span`
  padding: 0 0.5rem;
  font-size: 1.4rem;
  color: var(--gray-600);

  @container (max-width: 768px) {
    font-size: 1.3rem;
  }
`;
