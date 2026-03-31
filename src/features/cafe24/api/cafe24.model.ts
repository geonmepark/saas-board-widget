import { z } from "zod";

/**
 * Customer Tier (회원 등급) 스키마
 */
export const CustomerTierSchema = z.object({
  groupNo: z.number(),
  groupName: z.string(),
});

export type CustomerTier = z.infer<typeof CustomerTierSchema>;

/**
 * Customer Tiers API 응답 스키마
 */
export const CustomerTiersResponseSchema = z.object({
  success: z.boolean(),
  message: z.string(),
  statusCode: z.number(),
  data: z.array(CustomerTierSchema),
});

export type CustomerTiersResponse = z.infer<typeof CustomerTiersResponseSchema>;

/**
 * Product (카페24 상품) 스키마
 */
export const ProductSchema = z.object({
  shopNo: z.number(),
  productNo: z.number(),
  productCode: z.string(),
  customProductCode: z.string(),
  productName: z.string(),
  price: z.number(),
  detailImage: z.string().nullable(),
  listImage: z.string().nullable(),
  tinyImage: z.string().nullable(),
  smallImage: z.string().nullable(),
});

export type Product = z.infer<typeof ProductSchema>;

/**
 * KTS 상품 가격 정보 스키마
 */
export const KtsProductPriceInfoSchema = z.object({
  price: z.number(),
  discountPrice: z.number().nullable().optional(),
  currency: z.string().optional(),
});

export type KtsProductPriceInfo = z.infer<typeof KtsProductPriceInfoSchema>;

/**
 * KTS 상품 스키마 (타이어 전문 필드)
 */
export const KtsProductSchema = z.object({
  shopNo: z.number(),
  productNo: z.number(),
  patternCode: z.string(),
  standard: z.string(),
  tirePosition: z.string(),
  patternCategory: z.string().optional(),
  listImage: z.string().nullable(),
  detailImage: z.string().nullable().optional(),
  priceInfo: KtsProductPriceInfoSchema,
});

export type KtsProduct = z.infer<typeof KtsProductSchema>;

/**
 * 유니온 타입: tirepro 또는 KTS 상품
 */
export type AnyProduct = Product | KtsProduct;

/**
 * KTS 상품 타입 가드
 */
export function isKtsProduct(product: AnyProduct): product is KtsProduct {
  return "patternCode" in product;
}

/**
 * 상품 그룹 스키마 (그룹별 상품 지정 시 사용)
 */
export const ProductGroupSchema = z.object({
  groupId: z.string(), // UUID
  groupName: z.string(),
  products: z.array(ProductSchema),
});

export type ProductGroup = z.infer<typeof ProductGroupSchema>;

/**
 * CMS용 상품 그룹 (AnyProduct 지원)
 */
export interface AnyProductGroup {
  groupId: string;
  groupName: string;
  products: AnyProduct[];
}

/**
 * Products Search Params 스키마
 */
export const ProductsSearchParamsSchema = z.object({
  shopNo: z.number().optional(),
  limit: z.number().optional(),
  offset: z.number().optional(),
  page: z.number().optional(),
  searchType: z.string().optional(),
  searchValue: z.string().optional(),
});

export type ProductsSearchParams = z.infer<typeof ProductsSearchParamsSchema>;

/**
 * Products API 응답 스키마
 */
export const PaginatedProductsSchema = z.object({
  items: z.array(ProductSchema),
  totalCount: z.number(),
  currentPage: z.number(),
  totalPages: z.number(),
});

export type PaginatedProducts = z.infer<typeof PaginatedProductsSchema>;

export const ProductsResponseSchema = z.object({
  success: z.boolean(),
  message: z.string(),
  statusCode: z.number(),
  data: PaginatedProductsSchema,
});

export type ProductsResponse = z.infer<typeof ProductsResponseSchema>;

/**
 * KTS 상품 목록 페이지네이션 스키마
 */
export const KtsPaginatedProductsSchema = z.object({
  items: z.array(KtsProductSchema),
  totalCount: z.number(),
  currentPage: z.number(),
  totalPages: z.number(),
});

export type KtsPaginatedProducts = z.infer<typeof KtsPaginatedProductsSchema>;

export const KtsProductsResponseSchema = z.object({
  success: z.boolean(),
  message: z.string(),
  statusCode: z.number(),
  data: KtsPaginatedProductsSchema,
});

export type KtsProductsResponse = z.infer<typeof KtsProductsResponseSchema>;
