import type { ColumnDef, Column } from "@tanstack/react-table";
import { ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";
import { Button } from "../ui/Button";
import type { DataTableColumnMeta } from "./DataTable";

// 정렬 가능한 헤더 생성
export function createSortableHeader<TData>(
  column: Column<TData, unknown>,
  label: string,
  align?: "left" | "center" | "right",
) {
  const justifyContent =
    align === "right"
      ? "flex-end"
      : align === "center"
        ? "center"
        : "flex-start";

  if (!column.getCanSort()) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent }}>
        {label}
      </div>
    );
  }

  const sortState = column.getIsSorted();

  const handleSort = () => {
    if (sortState === false) {
      column.toggleSorting(false);
    } else if (sortState === "asc") {
      column.toggleSorting(true);
    } else {
      column.clearSorting();
    }
  };

  const SortIcon =
    sortState === "asc"
      ? ArrowUp
      : sortState === "desc"
        ? ArrowDown
        : ArrowUpDown;

  return (
    <Button type="button" variant="ghost" onClick={handleSort} style={{ justifyContent }}>
      {label}
      <SortIcon style={{ marginLeft: "8px" }} />
    </Button>
  );
}

// 컬럼 헬퍼
export function createColumnHelper<TData>() {
  return {
    accessor: <TValue = unknown,>(
      accessorKey: keyof TData & string,
      {
        header,
        cell,
        meta,
        ...rest
      }: Omit<ColumnDef<TData, TValue>, "accessorKey"> & {
        meta?: DataTableColumnMeta;
      },
    ): ColumnDef<TData, TValue> => {
      return {
        accessorKey,
        header: meta?.headerSort
          ? ({ column }) =>
              createSortableHeader(column, header as string, meta?.headerAlign)
          : header,
        cell,
        enableSorting: meta?.enableSorting ?? true,
        enableHiding: meta?.enableHiding ?? true,
        meta,
        ...rest,
      };
    },
    display: <TValue = unknown,>({
      id,
      header,
      cell,
      meta,
      ...rest
    }: Omit<ColumnDef<TData, TValue>, "accessorKey"> & {
      id: string;
      meta?: DataTableColumnMeta;
    }): ColumnDef<TData, TValue> => {
      return {
        id,
        header: meta?.headerSort
          ? ({ column }) =>
              createSortableHeader(column, header as string, meta?.headerAlign)
          : header,
        cell,
        enableSorting: meta?.enableSorting ?? false,
        enableHiding: meta?.enableHiding ?? true,
        meta,
        ...rest,
      };
    },
  };
}
