export const formatPriceNumber = (
  event: React.ChangeEvent<HTMLInputElement>,
) => {
  const input = event.target;
  let { value } = input;

  // 숫자만 남기기 (콤마 제외)
  value = value.replace(/[^0-9]/g, "");

  // 값이 비었을 경우 0을 설정하지 않도록 처리
  if (value === "") {
    input.value = "";
    return;
  }

  // 숫자에 콤마 추가
  const formattedValue = Number(value).toLocaleString();

  // 입력란에 다시 설정
  input.value = formattedValue;
};
