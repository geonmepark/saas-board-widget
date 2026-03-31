import { z } from "zod";

// ===== DTO / Request =====
export const LoginMiddewareDTOSchema = z.object({
  authCode: z.string().min(1),
});
export type LoginMiddewareDTO = z.infer<typeof LoginMiddewareDTOSchema>;

// ===== Admin Login DTO =====
export const AdminLoginDTOSchema = z.object({
  adminID: z.string().min(1, "아이디를 입력해주세요"),
  password: z.string().min(1, "비밀번호를 입력해주세요"),
});
export type AdminLoginDTO = z.infer<typeof AdminLoginDTOSchema>;

// ===== Response Data =====
export const UserAuthDataSchema = z.object({
  accessToken: z.string(),
  refreshToken: z.string(),
  lastPasswordChangedAt: z.string().optional(),
});
export type UserAuthData = z.infer<typeof UserAuthDataSchema>;

// ===== 기타 타입 (사용하지 않지만 보존) =====
export const UserLoginDTOSchema = z.object({
  userID: z.string().min(1),
  password: z.string().min(1),
});
export type UserLoginDTO = z.infer<typeof UserLoginDTOSchema>;

export const UserSignupDTOSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(6),
});
export type UserSignupDTO = z.infer<typeof UserSignupDTOSchema>;

export const UserEmailDTOSchema = z.object({
  email: z.string().email(),
});
export type UserEmailDTO = z.infer<typeof UserEmailDTOSchema>;

export const UserEmailDataSchema = z.object({
  expiredAt: z.string(),
});
export type UserEmailData = z.infer<typeof UserEmailDataSchema>;

export const UserEmailCodeDTOSchema = z.object({
  channel: z.string(),
  recipient: z.string(),
  code: z.string(),
});
export type UserEmailCodeDTO = z.infer<typeof UserEmailCodeDTOSchema>;

export const UserChangePasswordDataSchema = z.object({
  password: z.string().min(6),
  newPassword: z.string().min(6),
});
export type UserChangePasswordData = z.infer<
  typeof UserChangePasswordDataSchema
>;

export const UserFindPasswordDTOSchema = z.object({
  userId: z.string().min(1),
  email: z.string().email(),
});
export type UserFindPasswordDTO = z.infer<typeof UserFindPasswordDTOSchema>;

export const UserFindIdByManagerDTOSchema = z.object({
  email: z.string().email(),
  name: z.string().min(1),
  phone: z.string().min(1),
});
export type UserFindIdByManagerDTO = z.infer<
  typeof UserFindIdByManagerDTOSchema
>;

export const UserFindIdByBusinessDTOSchema = z.object({
  email: z.string().email(),
  businessName: z.string().min(1),
  businessNumber: z.string().min(1),
});
export type UserFindIdByBusinessDTO = z.infer<
  typeof UserFindIdByBusinessDTOSchema
>;

export const UserFindIdListDataSchema = z.object({
  userID: z.string(),
  createdAt: z.string(),
});
export type UserFindIdListData = z.infer<typeof UserFindIdListDataSchema>;

export const UserFindIdDataSchema = z.object({
  userIdList: z.array(UserFindIdListDataSchema),
});
export type UserFindIdData = z.infer<typeof UserFindIdDataSchema>;
