import { ColumnDef } from "@tanstack/react-table";
import styled from "styled-components";
import type { AnyProduct, Product, KtsProduct } from "@/features/cafe24";
import { isKtsProduct } from "@/features/cafe24";
import { createColumnHelper } from "@/shared/components/table/DataTableHelpers";
import FallbackImg from "@/shared/components/img/FallbackImg";

const tireproHelper = createColumnHelper<Product>();
const ktsHelper = createColumnHelper<KtsProduct>();
const anyHelper = createColumnHelper<AnyProduct>();

/**
 * Tirepro(카페24) 전용 컬럼
 */
const getTireproColumns = (): ColumnDef<AnyProduct, unknown>[] => {
  return [
    // 이미지
    anyHelper.display({
      id: "image",
      header: "이미지",
      cell: info => {
        const product = info.row.original;
        const src = isKtsProduct(product)
          ? product.listImage || product.detailImage || ""
          : product.listImage ||
            product.smallImage ||
            product.detailImage ||
            product.tinyImage ||
            "";
        const alt = isKtsProduct(product) ? "" : product.productName;
        return (
          <ImageCell>
            <FallbackImg src={src} alt={alt} loading="lazy" />
          </ImageCell>
        );
      },
      size: 80,
      meta: {
        headerAlign: "center",
        enableSorting: false,
      },
    }),

    // 상품번호
    anyHelper.accessor("productNo", {
      header: "상품번호",
      cell: info => info.getValue(),
      size: 80,
      meta: {
        headerSort: true,
        headerAlign: "center",
      },
    }),

    // 상품명
    tireproHelper.accessor("productName", {
      header: "상품명",
      cell: info => (
        <div
          style={{
            wordBreak: "break-all",
            whiteSpace: "pre-wrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
          }}
        >
          {info.getValue() as string}
        </div>
      ),
      size: 250,
      meta: {
        headerSort: true,
        headerAlign: "left",
      },
    }) as ColumnDef<AnyProduct, unknown>,

    // 가격
    tireproHelper.accessor("price", {
      header: "가격",
      cell: info => `₩${info.getValue()?.toLocaleString()}`,
      size: 100,
      meta: {
        headerSort: true,
        headerAlign: "center",
      },
    }) as ColumnDef<AnyProduct, unknown>,
  ];
};

/**
 * KTS 전용 컬럼
 */
const getKtsColumns = (): ColumnDef<AnyProduct, unknown>[] => {
  return [
    // 이미지
    anyHelper.display({
      id: "image",
      header: "이미지",
      cell: info => {
        const product = info.row.original as KtsProduct;
        return (
          <ImageCell>
            <FallbackImg
              src={product.listImage || product.detailImage || ""}
              alt={product.patternCode}
              loading="lazy"
            />
          </ImageCell>
        );
      },
      size: 80,
      meta: {
        headerAlign: "center",
        enableSorting: false,
      },
    }),

    // 라인업(패턴코드)
    ktsHelper.accessor("patternCode", {
      header: "라인업",
      cell: info => info.getValue(),
      size: 100,
      meta: {
        headerSort: true,
        headerAlign: "center",
      },
    }) as ColumnDef<AnyProduct, unknown>,

    // 타이어 규격
    ktsHelper.accessor("standard", {
      header: "타이어 규격",
      cell: info => info.getValue(),
      size: 100,
      meta: {
        headerSort: true,
        headerAlign: "center",
      },
    }) as ColumnDef<AnyProduct, unknown>,

    // 장착위치
    ktsHelper.accessor("tirePosition", {
      header: "장착위치",
      cell: info => info.getValue(),
      size: 80,
      meta: {
        headerSort: true,
        headerAlign: "center",
      },
    }) as ColumnDef<AnyProduct, unknown>,

    // 패턴카테고리
    ktsHelper.accessor("patternCategory", {
      header: "패턴카테고리",
      cell: info => info.getValue() || "-",
      size: 100,
      meta: {
        headerSort: true,
        headerAlign: "center",
      },
    }) as ColumnDef<AnyProduct, unknown>,

    // NOTE: 판매가 컬럼 임시 주석처리 (추후 사용 가능성 있음)
    // anyHelper.display({
    //   id: "price",
    //   header: "판매가",
    //   cell: info => {
    //     const product = info.row.original as KtsProduct;
    //     return `₩${product.priceInfo.price?.toLocaleString()}`;
    //   },
    //   size: 100,
    //   meta: {
    //     headerAlign: "center",
    //   },
    // }),
  ];
};

/**
 * clientId 기반 컬럼 팩토리
 */
export const getProductTableColumns = (
  clientId?: string | null,
): ColumnDef<AnyProduct, unknown>[] => {
  if (clientId === "kts") return getKtsColumns();
  return getTireproColumns();
};

/**
 * 삭제 버튼 컬럼 (SimpleProductTable, GroupProductTable에서 사용)
 */
export const getDeleteColumn = (
  onDelete: (productNo: number) => void,
): ColumnDef<AnyProduct, unknown> => {
  return anyHelper.display({
    id: "actions",
    header: "삭제",
    cell: info => {
      const product = info.row.original;
      return (
        <DeleteButton
          type="button"
          onClick={e => {
            e.stopPropagation();
            onDelete(product.productNo);
          }}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
          </svg>
        </DeleteButton>
      );
    },
    size: 80,
    meta: {
      headerAlign: "center",
      rowClickable: false,
    },
  });
};

// Styled Components
const ImageCell = styled.div`
  width: 50px;
  height: 50px;
  display: flex;
  align-items: center;
  justify-content: center;

  img,
  svg {
    width: 100%;
    height: 100%;
    object-fit: cover;
    border-radius: 4px;
    display: block;
  }
`;

const DeleteButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0.5rem;
  background: transparent;
  border: none;
  color: var(--gray-400);
  cursor: pointer;
  transition: color 0.2s;

  &:hover {
    color: var(--red-500);
  }
`;
