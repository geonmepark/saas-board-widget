import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import styled from "styled-components";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/shared/components/ui/Button";
import { Input } from "@/shared/components/ui/Input";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/Card";
// import { Checkbox } from "@/shared/components/ui/Checkbox";
import { useLogin } from "@/features/auth/hooks/useLogin";
import {
  AdminLoginDTO,
  AdminLoginDTOSchema,
} from "@/features/auth/api/auth.model";
import LogoIcon from "@/assets/icons/LogoIconV2.svg?react";

const LoginContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  padding: 24px;
  background-color: var(--gray-50);
`;

const LoginBox = styled.div`
  width: 100%;
  max-width: 420px;
  display: flex;
  flex-direction: column;
  gap: 24px;
`;

const LogoWrapper = styled.div`
  display: flex;
  justify-content: center;
  margin-bottom: 8px;

  svg {
    width: 200px;
    height: auto;
  }
`;

const FieldGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

const Field = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const FieldLabel = styled.label`
  font-size: 14px;
  font-weight: 500;
  color: var(--gray-700);
`;

const InputWrapper = styled.div`
  position: relative;
  width: 100%;
`;

const PasswordToggleButton = styled.button`
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--gray-500);
  transition: color 0.2s ease;

  &:hover {
    color: var(--gray-700);
  }

  svg {
    width: 18px;
    height: 18px;
  }
`;

const ErrorMessage = styled.p`
  font-size: 13px;
  color: var(--red-600);
  margin: 0;
`;

// const CheckboxWrapper = styled.div`
//   display: flex;
//   align-items: center;
//   gap: 8px;
// `;

// const CheckboxLabel = styled.label`
//   font-size: 14px;
//   color: var(--gray-700);
//   cursor: pointer;
//   user-select: none;
// `;

const LoginPage = () => {
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AdminLoginDTO>({
    resolver: zodResolver(AdminLoginDTOSchema),
  });

  const { mutate: login, isPending } = useLogin();

  const onSubmit = (data: AdminLoginDTO) => {
    login(data);
  };

  return (
    <LoginContainer>
      <LoginBox>
        {/* 로고 영역 */}
        <LogoWrapper>
          <LogoIcon />
        </LogoWrapper>

        <Card>
          <CardHeader>
            <CardTitle>관리자 로그인</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)}>
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="adminID">아이디</FieldLabel>
                  <Input
                    id="adminID"
                    type="text"
                    placeholder="아이디를 입력하세요"
                    autoComplete="username"
                    error={!!errors.adminID}
                    {...register("adminID")}
                  />
                  {errors.adminID && (
                    <ErrorMessage>{errors.adminID.message}</ErrorMessage>
                  )}
                </Field>

                <Field>
                  <FieldLabel htmlFor="password">비밀번호</FieldLabel>
                  <InputWrapper>
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="비밀번호를 입력하세요"
                      autoComplete="current-password"
                      error={!!errors.password}
                      {...register("password")}
                    />
                    <PasswordToggleButton
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={
                        showPassword ? "비밀번호 숨기기" : "비밀번호 보기"
                      }
                    >
                      {showPassword ? <EyeOff /> : <Eye />}
                    </PasswordToggleButton>
                  </InputWrapper>
                  {errors.password && (
                    <ErrorMessage>{errors.password.message}</ErrorMessage>
                  )}
                </Field>

                {/* <Field>
                  <CheckboxWrapper>
                    <Checkbox id="remember" />
                    <CheckboxLabel htmlFor="remember">
                      아이디 저장
                    </CheckboxLabel>
                  </CheckboxWrapper>
                </Field> */}

                <Field>
                  <Button type="submit" disabled={isPending}>
                    {isPending ? "로그인 중..." : "로그인"}
                  </Button>
                </Field>
              </FieldGroup>
            </form>
          </CardContent>
        </Card>
      </LoginBox>
    </LoginContainer>
  );
};

export default LoginPage;
