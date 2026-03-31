import { z } from "zod";
import { PostStatusValueSchema } from "@/features/board";
import {
  ProductSchema,
  ProductGroupSchema,
} from "@/features/cafe24";

// =====================
// Post 타입 정의 (임시 - 백엔드 스펙에 맞춰 수정 예정)
// =====================

export const PostSchema = z
  .object({
    postUID: z.number(),
    boardUID: z.number(),
    title: z.string().nullable(),
    content: z.string().optional().nullable(),
    subTitle: z.string().optional().nullable(),
    user: z.any().nullable(),
    memberId: z.string().optional().nullable(), // 작성자 회원 ID
    category: z.string().nullable(), // 문자열로 변경
    relationProductCount: z.number().optional(),
    relationProducts: z.array(ProductSchema).optional(), // 일반형 연관상품
    groupRelationProducts: z.array(ProductGroupSchema).optional(), // 그룹형 연관상품
    rating: z.any().nullable(),
    commentCount: z.number().optional(),
    viewCount: z.number().nullable(),
    isDisplayed: z.any().nullable(),
    displayStartDate: z.string().optional().nullable(),
    displayEndDate: z.string().optional().nullable(),
    status: z.string().nullable(), // 문자열 유지
    isNew: z.string().optional(),
    isMyPost: z.boolean().optional(), // 본인이 작성한 게시글인지 여부
    isAdmin: z.boolean().optional(), // 관리자가 작성한 게시글인지 여부
    createdAt: z.string(),
    updatedAt: z.string(),
    // 비회원 작성 시 추가 정보
    writerName: z.string().optional().nullable(), // 비회원 작성자 이름
    email: z.string().optional().nullable(), // 비회원 작성 시 이메일
    password: z.string().optional().nullable(), // 게시글 비밀번호
  })
  .passthrough(); // API 응답이 계속 변경될 수 있으므로 추가 필드 허용

export type Post = z.infer<typeof PostSchema>;

// Post 생성/수정용 스키마
const PostFormBaseSchema = PostSchema.omit({
  postUID: true,
  viewCount: true,
  createdAt: true,
  updatedAt: true,
});

export const PostFormSchema = PostFormBaseSchema.extend({
  attachments: z
    .array(
      z
        .object({
          fileUrl: z.string().optional(),
          fileName: z.string().optional(),
          thumbnailUrl: z.string().optional(),
          fileSize: z.number().optional(),
          fileType: z.string().optional(),
          file: z.any().optional(),
        })
        .passthrough(),
    )
    .optional(),
  thumbnail: z
    .array(
      z
        .object({
          fileUrl: z.string().optional(),
          fileName: z.string().optional(),
          thumbnailUrl: z.string().optional(),
          fileSize: z.number().optional(),
          fileType: z.string().optional(),
          file: z.any().optional(),
        })
        .passthrough(),
    )
    .optional(),
  postStatusValues: z.array(PostStatusValueSchema).optional(),
});

export type PostForm = z.infer<typeof PostFormSchema>;

// Post 목록 응답 스키마 (페이지네이션)
export const PostListResponseSchema = z.object({
  items: z.array(PostSchema),
  totalCount: z.number(),
  currentPage: z.number(),
  totalPages: z.number(),
});
export type PostListResponse = z.infer<typeof PostListResponseSchema>;
