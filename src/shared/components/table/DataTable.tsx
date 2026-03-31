import * as React from "react";
import styled from "styled-components";
import {
  type ColumnDef,
  type ColumnFiltersState,
  type Header,
  type Row,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  type SortingState,
  useReactTable,
  type VisibilityState,
  type ColumnOrderState,
  type RowSelectionState,
  type ExpandedState,
  getExpandedRowModel,
} from "@tanstack/react-table";
import { ChevronDown, GripVertical, Maximize2, Minimize2 } from "lucide-react";
import {
  DndContext,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  closestCenter,
  type DragEndEvent,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  restrictToHorizontalAxis,
  restrictToVerticalAxis,
} from "@dnd-kit/modifiers";
import {
  arrayMove,
  SortableContext,
  horizontalListSortingStrategy,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

import { Button } from "../ui/Button";
import { Checkbox } from "../ui/Checkbox";
import { DropdownWrapper, DropdownMenuCheckboxItem } from "../ui/DropdownMenu";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "../ui/Table";

/**
 * 컬럼 메타데이터 타입 정의 - 커스텀 옵션만 관리
 *
 * 사용법:
 * - headerSort: true → 정렬 가능한 헤더 버튼으로 렌더링
 * - headerAlign: "left" | "center" | "right" → 헤더 정렬
 * - enableSorting: boolean → 컬럼 정렬 기능 활성화/비활성화 (기본값: true)
 * - enableHiding: boolean → 컬럼 숨기기 기능 활성화/비활성화 (기본값: true)
 * - rowClickable: boolean → row 클릭 시 onRowClick 동작 여부 (기본값: true)
 * - editable: boolean → 셀 편집 가능 여부 (기본값: false)
 * - editType: "text" | "number" | "select" | "date" → 편집 입력 타입
 * - selectOptions: { label: string; value: string }[] → select 타입일 때 옵션 목록
 * - onCellEdit: (rowData, newValue) => boolean | Promise<boolean> → 셀 편집 검증 콜백
 *
 * 참고: size, minSize, maxSize는 ColumnDef에서 직접 제공하므로 여기서 제외
 */

/**
 * ! 테이블에서 커스텀 가상화를 선택한 이유
 * TanStack Virtual의 window 스크롤 문제 - scrollMargin 설정이 복잡하고 제대로 작동하지 않았음
 * react-virtuoso의 통합 복잡도 - 기존 DnD, 편집 가능한 셀, 정렬 등 많은 기능과 통합이 어려움
 * 간단하고 명확한 로직 - 500줄 이하의 코드로 두 가지 케이스 모두 지원 가능
 * 완전한 제어 - 모든 로직을 직접 제어할 수 있어 디버깅과 커스터마이징이 쉬움
 * 장점
 * ✅ 의존성 없음 (TanStack Virtual을 설치했지만 사용 안 함)
 * ✅ enableScroll true/false 모두 지원
 * ✅ 기존 기능 100% 유지 (DnD, 편집, 정렬 등)
 * ✅ 가볍고 빠름
 * ✅ 이해하기 쉬운 로직
 */

/**
 * 컬럼 메타데이터 타입 정의 (export for helpers)
 */
export interface DataTableColumnMeta<TData = unknown> {
  headerSort?: boolean;
  headerAlign?: "left" | "center" | "right";
  enableSorting?: boolean;
  enableHiding?: boolean;
  rowClickable?: boolean;
  editable?: boolean;
  editType?: "text" | "number" | "select" | "date";
  selectOptions?: { label: string; value: string }[];
  onCellEdit?: (
    rowData: TData,
    newValue: unknown,
  ) => boolean | Promise<boolean>;
}

// EditableCell 컴포넌트
interface EditableCellProps<TData> {
  value: unknown;
  rowData: TData;
  columnId: string;
  meta?: DataTableColumnMeta<TData>;
  onSave: (columnId: string, newValue: unknown) => void;
}

function EditableCell<TData>({
  value,
  rowData,
  columnId,
  meta,
  onSave,
}: EditableCellProps<TData>) {
  const [isEditing, setIsEditing] = React.useState(false);
  const [editValue, setEditValue] = React.useState(value);
  const [isLoading, setIsLoading] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const selectRef = React.useRef<HTMLSelectElement>(null);

  const editType = meta?.editType || "text";
  const selectOptions = meta?.selectOptions || [];

  const handleStartEdit = () => {
    if (!meta?.editable) return;
    setIsEditing(true);
    setEditValue(value);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditValue(value);
  };

  const handleSave = async () => {
    if (editValue === value) {
      setIsEditing(false);
      return;
    }

    if (meta?.onCellEdit) {
      setIsLoading(true);
      try {
        const isValid = await meta.onCellEdit(rowData, editValue);
        if (!isValid) {
          setIsLoading(false);
          return;
        }
      } catch (error) {
        console.error("Cell edit validation failed:", error);
        setIsLoading(false);
        return;
      }
      setIsLoading(false);
    }

    onSave(columnId, editValue);
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSave();
    } else if (e.key === "Escape") {
      e.preventDefault();
      handleCancel();
    }
  };

  const handleBlur = () => {
    if (isEditing) {
      handleSave();
    }
  };

  React.useEffect(() => {
    if (isEditing) {
      if (editType === "select" && selectRef.current) {
        selectRef.current.focus();
      } else if (inputRef.current) {
        inputRef.current.focus();
        inputRef.current.select();
      }
    }
  }, [isEditing, editType]);

  if (!meta?.editable) {
    return <div>{String(value ?? "")}</div>;
  }

  if (isEditing) {
    if (editType === "select") {
      return (
        <EditSelect
          ref={selectRef}
          value={String(editValue ?? "")}
          onChange={e => setEditValue(e.target.value)}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          disabled={isLoading}
        >
          {selectOptions.map(option => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </EditSelect>
      );
    }

    if (editType === "date") {
      return (
        <EditInput
          ref={inputRef}
          type="date"
          value={String(editValue ?? "")}
          onChange={e => setEditValue(e.target.value)}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          disabled={isLoading}
        />
      );
    }

    return (
      <EditInput
        ref={inputRef}
        type={editType}
        value={String(editValue ?? "")}
        onChange={e => {
          const newValue =
            editType === "number" ? parseFloat(e.target.value) : e.target.value;
          setEditValue(newValue);
        }}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        disabled={isLoading}
      />
    );
  }

  return (
    <EditableContainer
      onDoubleClick={handleStartEdit}
      title="더블클릭하여 편집"
    >
      {String(value ?? "")}
    </EditableContainer>
  );
}

// DnD용 TableHead
interface DraggableTableHeaderProps<TData> {
  header: Header<TData, unknown>;
  isDraggable: boolean;
}

function DraggableTableHeader<TData>({
  header,
  isDraggable,
}: DraggableTableHeaderProps<TData>) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: header.column.id,
  });

  const isSelectColumn = header.column.id === "select";
  const isDragHandleColumn = header.column.id === "drag-handle";
  const showDragHandle = isDraggable && !isSelectColumn && !isDragHandleColumn;

  const style: React.CSSProperties = {
    opacity: isDragging ? 0.8 : 1,
    position: "relative",
    transform: CSS.Translate.toString(transform),
    transition,
    whiteSpace: "nowrap",
    width: header.column.getSize(),
    zIndex: isDragging ? 1 : 0,
  };

  return (
    <TableHead ref={setNodeRef} style={style}>
      {header.isPlaceholder ? null : (
        <HeaderContent>
          {showDragHandle && (
            <DragHandle type="button" {...attributes} {...listeners}>
              <GripVertical />
            </DragHandle>
          )}
          <HeaderInner>
            {flexRender(header.column.columnDef.header, header.getContext())}
          </HeaderInner>
        </HeaderContent>
      )}
    </TableHead>
  );
}

// DnD용 TableRow
interface DraggableTableRowProps<TData> {
  row: Row<TData>;
  isDraggable: boolean;
  onRowClick?: (row: TData) => void;
  handleCellSave: (
    rowIndex: number,
    columnId: string,
    newValue: unknown,
  ) => void;
  tableType?: "default" | "dropdown";
  dropdownColumn?: keyof TData;
  visibleColumnsCount: number;
}

function DraggableTableRow<TData>({
  row,
  isDraggable,
  onRowClick,
  handleCellSave,
  tableType = "default",
  dropdownColumn,
  visibleColumnsCount,
}: DraggableTableRowProps<TData>) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: row.id,
  });

  const style: React.CSSProperties = {
    opacity: isDragging ? 0.5 : 1,
    transform: CSS.Translate.toString(transform),
    transition,
    zIndex: isDragging ? 1 : 0,
  };

  // 클릭 핸들러 결정: dropdown 모드면 토글, 아니면 onRowClick
  const handleClick = () => {
    if (tableType === "dropdown") {
      row.toggleExpanded();
    } else if (onRowClick) {
      onRowClick(row.original);
    }
  };

  const isRowClickable = tableType === "dropdown" || onRowClick !== undefined;

  return (
    <>
      <StyledExpandableRow
        ref={setNodeRef}
        style={style}
        data-state={row.getIsSelected() && "selected"}
        data-expanded={row.getIsExpanded()}
        $clickable={isRowClickable}
        {...(isDraggable ? attributes : {})}
      >
        {row.getVisibleCells().map(cell => {
          const meta = cell.column.columnDef.meta as DataTableColumnMeta<TData>;
          const isClickable = meta?.rowClickable !== false;
          const isEditable = meta?.editable === true;
          const isDragHandleCell = cell.column.id === "drag-handle";

          const CellComponent =
            isDraggable && isDragHandleCell ? DragHandleTableCell : TableCell;

          return (
            <CellComponent
              key={cell.id}
              onClick={
                isClickable && !isEditable && !isDragHandleCell
                  ? handleClick
                  : undefined
              }
              {...(isDraggable && isDragHandleCell
                ? { ...listeners, ...attributes }
                : {})}
              style={
                isDraggable && isDragHandleCell ? { cursor: "grab" } : undefined
              }
              $isDragHandle={isDraggable && isDragHandleCell}
            >
              {isEditable ? (
                <EditableCell<TData>
                  value={cell.getValue()}
                  rowData={row.original}
                  columnId={cell.column.id}
                  meta={meta}
                  onSave={(columnId, newValue) =>
                    handleCellSave(row.index, columnId, newValue)
                  }
                />
              ) : (
                flexRender(cell.column.columnDef.cell, cell.getContext())
              )}
            </CellComponent>
          );
        })}
        {tableType === "dropdown" && (
          <TableCell
            style={{
              width: "40px",
              textAlign: "center",
              cursor: "pointer",
            }}
            onClick={handleClick}
          >
            <DropdownArrow $isExpanded={row.getIsExpanded()}>
              <ChevronDown size={16} />
            </DropdownArrow>
          </TableCell>
        )}
      </StyledExpandableRow>
      {row.getIsExpanded() && tableType === "dropdown" && dropdownColumn && (
        <DropdownRow data-dropdown="true">
          <TableCell colSpan={visibleColumnsCount + 1}>
            <DropdownContent
              dangerouslySetInnerHTML={{
                __html: String(row.original[dropdownColumn] || ""),
              }}
            />
          </TableCell>
        </DropdownRow>
      )}
    </>
  );
}

// Row DnD 핸들 컬럼
function createDragHandleColumn<TData>(): ColumnDef<TData> {
  return {
    id: "drag-handle",
    header: () => null,
    cell: () => (
      <DragHandleCell>
        <GripVertical />
      </DragHandleCell>
    ),
    enableSorting: false,
    enableHiding: false,
    size: 20,
    meta: {
      rowClickable: false,
    },
  };
}

// 체크박스 컬럼
function createSelectColumn<TData>(): ColumnDef<TData> {
  return {
    id: "select",
    header: ({ table }) => (
      <Checkbox
        checked={
          table.getIsAllPageRowsSelected() ||
          (table.getIsSomePageRowsSelected() && "indeterminate")
        }
        onCheckedChange={value => table.toggleAllPageRowsSelected(!!value)}
        aria-label="Select all"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={value => row.toggleSelected(!!value)}
        aria-label="Select row"
      />
    ),
    enableSorting: false,
    enableHiding: false,
    size: 40,
    meta: {
      rowClickable: false,
    },
  };
}

export interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  showColumnVisibility?: boolean;
  selectable?: boolean;
  enableColumnDnd?: boolean;
  enableRowDnd?: boolean;
  enableFullscreen?: boolean;
  enableScroll?: boolean;
  maxHeight?: string;
  enableSorting?: boolean;
  enableVirtualization?: boolean;
  estimateSize?: number;
  getRowId?: (row: TData, index: number) => string;
  initialRowSelection?: Record<string, boolean>; // 초기 선택 상태 (uncontrolled)
  rowSelection?: Record<string, boolean>; // 외부 제어 선택 상태 (controlled)
  onRowSelectionChange?: (rowSelection: Record<string, boolean>) => void; // controlled용
  onSelectionChange?: (selectedRows: TData[]) => void;
  onColumnOrderChange?: (columnOrder: string[]) => void;
  onRowClick?: (row: TData) => void;
  onDataChange?: (updatedData: TData[]) => void;
  tableType?: "default" | "dropdown"; // 테이블 형식
  dropdownColumn?: keyof TData; // 드롭다운 시 표시할 컬럼
}

export function DataTable<TData, TValue>({
  columns,
  data: initialData,
  showColumnVisibility = true,
  selectable = true,
  enableColumnDnd = true,
  enableRowDnd = true,
  enableFullscreen = true,
  enableScroll = true,
  maxHeight = "500px",
  enableSorting = true,
  enableVirtualization = true,
  estimateSize = 50,
  getRowId,
  initialRowSelection,
  rowSelection: controlledRowSelection,
  onRowSelectionChange,
  onSelectionChange,
  onColumnOrderChange,
  onRowClick,
  onDataChange,
  tableType = "default",
  dropdownColumn,
}: DataTableProps<TData, TValue>) {
  const [internalData, setInternalData] = React.useState<TData[]>(initialData);
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>(
    [],
  );
  const [columnVisibility, setColumnVisibility] =
    React.useState<VisibilityState>({});
  const [expanded, setExpanded] = React.useState<ExpandedState>({});

  // Controlled vs Uncontrolled 판단
  const isControlled = controlledRowSelection !== undefined;

  // 내부 state (uncontrolled일 때만 사용)
  const [internalRowSelection, setInternalRowSelection] =
    React.useState<RowSelectionState>(initialRowSelection ?? {});

  // 실제 사용할 state (메모이제이션하여 불필요한 리렌더링 방지)
  const actualRowSelection = React.useMemo(
    () => (isControlled ? controlledRowSelection : internalRowSelection),
    [isControlled, controlledRowSelection, internalRowSelection],
  );

  const [columnOrder, setColumnOrder] = React.useState<ColumnOrderState>([]);
  const [isFullscreen, setIsFullscreen] = React.useState(false);

  // 페이지 전체에서 선택된 항목들을 추적하는 Map (rowId -> rowData)
  const [selectedItemsMap, setSelectedItemsMap] = React.useState<
    Map<string, TData>
  >(new Map());

  const tableContainerRef = React.useRef<HTMLDivElement>(null);
  const tableBodyRef = React.useRef<HTMLTableSectionElement>(null);

  const onSelectionChangeRef = React.useRef(onSelectionChange);
  const onColumnOrderChangeRef = React.useRef(onColumnOrderChange);

  React.useEffect(() => {
    setInternalData(initialData);
  }, [initialData]);

  React.useEffect(() => {
    onSelectionChangeRef.current = onSelectionChange;
    onColumnOrderChangeRef.current = onColumnOrderChange;
  });

  const finalColumns = React.useMemo(() => {
    const result: ColumnDef<TData, TValue>[] = [];

    // Row DnD 핸들 컬럼 (맨 앞)
    if (enableRowDnd) {
      const hasDragHandleColumn = columns.some(col => col.id === "drag-handle");
      if (!hasDragHandleColumn) {
        result.push(createDragHandleColumn<TData>());
      }
    }

    // 체크박스 컬럼
    if (selectable) {
      const hasSelectColumn = columns.some(col => col.id === "select");
      if (!hasSelectColumn) {
        result.push(createSelectColumn<TData>());
      }
    }

    // 기타 컬럼
    result.push(...columns);

    return result;
  }, [columns, selectable, enableRowDnd]);

  const table = useReactTable({
    data: internalData,
    columns: finalColumns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: enableSorting ? getSortedRowModel() : undefined,
    getFilteredRowModel: getFilteredRowModel(),
    getExpandedRowModel: getExpandedRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onExpandedChange: setExpanded,
    onRowSelectionChange: updater => {
      const newValue =
        typeof updater === "function" ? updater(actualRowSelection) : updater;

      if (isControlled) {
        onRowSelectionChange?.(newValue);
      } else {
        setInternalRowSelection(newValue);
      }
    },
    onColumnOrderChange: setColumnOrder,
    enableSorting,
    getRowId,
    autoResetPageIndex: false, // 무한루프 방지
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection: actualRowSelection,
      columnOrder,
      expanded,
    },
  });

  const sensors = useSensors(
    useSensor(MouseSensor, {}),
    useSensor(TouchSensor, {}),
    useSensor(KeyboardSensor, {}),
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!active || !over || active.id === over.id) {
      return;
    }

    const activeId = String(active.id);
    const overId = String(over.id);

    // Column DnD 처리
    if (
      columnOrder.includes(activeId) &&
      columnOrder.includes(overId) &&
      activeId !== "select" &&
      overId !== "select" &&
      activeId !== "drag-handle" &&
      overId !== "drag-handle"
    ) {
      const oldIndex = columnOrder.indexOf(activeId);
      const newIndex = columnOrder.indexOf(overId);
      let newColumnOrder = arrayMove(columnOrder, oldIndex, newIndex);

      // select와 drag-handle은 항상 앞에 유지
      const fixedColumns: string[] = [];
      if (newColumnOrder.includes("drag-handle")) {
        fixedColumns.push("drag-handle");
      }
      if (newColumnOrder.includes("select")) {
        fixedColumns.push("select");
      }

      newColumnOrder = [
        ...fixedColumns,
        ...newColumnOrder.filter(id => id !== "select" && id !== "drag-handle"),
      ];

      setColumnOrder(newColumnOrder);

      if (onColumnOrderChangeRef.current) {
        const orderableColumns = newColumnOrder.filter(
          id => id !== "select" && id !== "drag-handle",
        );
        onColumnOrderChangeRef.current(orderableColumns);
      }
      return;
    }

    // Row DnD 처리
    if (enableRowDnd) {
      const rowIds = rows.map(row => row.id);
      const activeRowIndex = rowIds.indexOf(activeId);
      const overRowIndex = rowIds.indexOf(overId);

      if (activeRowIndex !== -1 && overRowIndex !== -1) {
        const newData = arrayMove(internalData, activeRowIndex, overRowIndex);
        setInternalData(newData);
        onDataChange?.(newData);
      }
    }
  }

  React.useEffect(() => {
    const columnIds = finalColumns
      .map(col => {
        if ("id" in col && col.id) return col.id;
        if ("accessorKey" in col && col.accessorKey)
          return String(col.accessorKey);
        return "";
      })
      .filter(Boolean);

    const currentHasSelect = columnOrder.includes("select");
    const shouldHaveSelect = columnIds.includes("select");

    if (
      columnOrder.length === 0 ||
      currentHasSelect !== shouldHaveSelect ||
      columnIds.length !== columnOrder.length
    ) {
      setColumnOrder(columnIds);
    }
  }, [columnOrder, finalColumns, selectable]);

  React.useEffect(() => {
    if (!selectable) return;

    // selectedItemsMap 업데이트: 현재 페이지의 선택 상태 반영
    setSelectedItemsMap(prevMap => {
      const newMap = new Map(prevMap);

      // 현재 페이지의 각 항목에 대해 선택 상태 확인
      internalData.forEach((item, index) => {
        const rowId = getRowId ? getRowId(item, index) : String(index);

        if ((actualRowSelection as Record<string, boolean>)[rowId]) {
          // 선택된 경우 Map에 추가
          newMap.set(rowId, item);
        } else if (newMap.has(rowId)) {
          // 선택 해제된 경우 Map에서 제거
          newMap.delete(rowId);
        }
      });

      return newMap;
    });
  }, [actualRowSelection, selectable, internalData, getRowId]);

  // selectedItemsMap이 변경될 때 onSelectionChange 호출
  React.useEffect(() => {
    if (selectable && onSelectionChangeRef.current) {
      const selectedRows = Array.from(selectedItemsMap.values());
      onSelectionChangeRef.current(selectedRows);
    }
  }, [selectedItemsMap, selectable]);

  const handleCellSave = React.useCallback(
    (rowIndex: number, columnId: string, newValue: unknown) => {
      const updatedData = [...internalData];
      const rowData = updatedData[rowIndex] as Record<string, unknown>;
      rowData[columnId] = newValue;

      setInternalData(updatedData);
      onDataChange?.(updatedData);
    },
    [internalData, onDataChange],
  );

  const { rows } = table.getRowModel();

  const [visibleRange, setVisibleRange] = React.useState({
    start: 0,
    end: 50,
  });

  React.useEffect(() => {
    if (!enableVirtualization) {
      return undefined;
    }

    let rafId: number | null = null;
    let cachedTableOffsetTop: number | null = null;
    let cachedViewportHeight: number | null = null;

    // 캐시된 값 업데이트 (resize 시에만 호출)
    const updateCachedValues = () => {
      let viewportHeight: number;
      let scrollTarget: HTMLElement | Window;

      if (enableScroll || isFullscreen) {
        viewportHeight = tableContainerRef.current?.clientHeight || 0;
        scrollTarget = tableContainerRef.current as HTMLElement;
      } else {
        const dashboardContent = document.getElementById("dashboard-content");

        if (dashboardContent) {
          const viewport = dashboardContent.querySelector(
            "[data-radix-scroll-area-viewport]",
          ) as HTMLElement;

          if (viewport) {
            viewportHeight = viewport.clientHeight;
            scrollTarget = viewport;
          } else {
            viewportHeight = dashboardContent.clientHeight;
            scrollTarget = dashboardContent;
          }
        } else {
          viewportHeight = window.innerHeight;
          scrollTarget = window;
        }
      }

      cachedViewportHeight = viewportHeight;

      // tableOffsetTop 계산
      const tableRect = tableContainerRef.current?.getBoundingClientRect();
      if (!tableRect) {
        return;
      }

      if (enableScroll || isFullscreen) {
        cachedTableOffsetTop = 0;
      } else if (scrollTarget instanceof Window) {
        cachedTableOffsetTop = tableRect.top + window.scrollY;
      } else {
        const scrollRect = scrollTarget.getBoundingClientRect();
        const scrollTop =
          scrollTarget instanceof HTMLElement ? scrollTarget.scrollTop : 0;
        cachedTableOffsetTop = tableRect.top - scrollRect.top + scrollTop;
      }
    };

    const handleScroll = () => {
      // 이미 예약된 RAF가 있으면 취소하고 새로 예약
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
      }

      rafId = requestAnimationFrame(() => {
        let scrollTop: number;

        if (enableScroll || isFullscreen) {
          scrollTop = tableContainerRef.current?.scrollTop || 0;
        } else {
          const dashboardContent = document.getElementById("dashboard-content");

          if (dashboardContent) {
            const viewport = dashboardContent.querySelector(
              "[data-radix-scroll-area-viewport]",
            ) as HTMLElement;

            if (viewport) {
              scrollTop = viewport.scrollTop;
            } else {
              scrollTop = dashboardContent.scrollTop;
            }
          } else {
            scrollTop = window.scrollY;
          }
        }

        // 캐시된 값이 없으면 업데이트
        if (cachedTableOffsetTop === null || cachedViewportHeight === null) {
          updateCachedValues();
        }

        const scrollOffset = Math.max(
          0,
          scrollTop - (cachedTableOffsetTop || 0),
        );
        const overscan = 5; // overscan을 줄여서 렌더링 부담 감소
        const startIndex = Math.max(
          0,
          Math.floor(scrollOffset / estimateSize) - overscan,
        );
        const endIndex = Math.min(
          rows.length,
          Math.ceil(
            (scrollOffset + (cachedViewportHeight || 0)) / estimateSize,
          ) + overscan,
        );

        setVisibleRange(prev => {
          // 변경이 없으면 state 업데이트하지 않음 (불필요한 리렌더링 방지)
          if (prev.start === startIndex && prev.end === endIndex) {
            return prev;
          }
          return { start: startIndex, end: endIndex };
        });

        rafId = null;
      });
    };

    // 초기화
    updateCachedValues();
    handleScroll();

    let scrollTarget: HTMLElement | Window | null = null;
    if (enableScroll || isFullscreen) {
      scrollTarget = tableContainerRef.current;
    } else {
      const dashboardContent = document.getElementById("dashboard-content");
      if (dashboardContent) {
        const viewport = dashboardContent.querySelector(
          "[data-radix-scroll-area-viewport]",
        ) as HTMLElement;
        scrollTarget = viewport || dashboardContent;
      } else {
        scrollTarget = window;
      }
    }

    const handleResize = () => {
      updateCachedValues();
      handleScroll();
    };

    scrollTarget?.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleResize);

    return () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
      }
      scrollTarget?.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleResize);
    };
  }, [
    enableVirtualization,
    enableScroll,
    isFullscreen,
    rows.length,
    estimateSize,
  ]);

  const virtualizedRows = enableVirtualization
    ? rows.slice(visibleRange.start, visibleRange.end)
    : rows;

  // 정수로 반올림하여 미세한 떨림 방지
  const paddingTop = enableVirtualization
    ? Math.round(visibleRange.start * estimateSize)
    : 0;
  const paddingBottom = enableVirtualization
    ? Math.round((rows.length - visibleRange.end) * estimateSize)
    : 0;

  return (
    <DataTableWrapper $isFullscreen={isFullscreen}>
      {(showColumnVisibility || enableFullscreen) && (
        <TableControls>
          {showColumnVisibility && (
            <DropdownWrapper
              align="end"
              trigger={
                <Button
                  variant="outline"
                  style={{ marginLeft: "auto", padding: "0 16px" }}
                >
                  노출유무 <ChevronDown />
                </Button>
              }
            >
              {table
                .getAllColumns()
                .filter(column => column.getCanHide())
                .map(column => {
                  // 헤더 텍스트 추출
                  let headerText = column.id;

                  if (typeof column.columnDef.header === "string") {
                    headerText = column.columnDef.header;
                  } else if (typeof column.columnDef.header === "function") {
                    // 함수형 헤더인 경우 실행해서 결과 가져오기
                    try {
                      const headerResult = column.columnDef.header({
                        column,
                        // eslint-disable-next-line @typescript-eslint/no-explicit-any
                        header: column as any,
                        table,
                      });

                      // React Element에서 텍스트 추출
                      if (
                        headerResult &&
                        typeof headerResult === "object" &&
                        "props" in headerResult
                      ) {
                        const { children } = headerResult.props;
                        if (typeof children === "string") {
                          headerText = children;
                        } else if (Array.isArray(children)) {
                          // children이 배열이면 첫 번째 문자열 요소 찾기
                          const textChild = children.find(
                            (child: unknown) => typeof child === "string",
                          );
                          if (textChild) {
                            headerText = textChild;
                          }
                        }
                      } else if (typeof headerResult === "string") {
                        headerText = headerResult;
                      }
                    } catch (e) {
                      console.error("Error executing header function:", e);
                    }
                  }

                  return (
                    <DropdownMenuCheckboxItem
                      key={column.id}
                      checked={column.getIsVisible()}
                      onCheckedChange={value =>
                        column.toggleVisibility(!!value)
                      }
                    >
                      {headerText}
                    </DropdownMenuCheckboxItem>
                  );
                })}
            </DropdownWrapper>
          )}
          {enableFullscreen && (
            <Button
              variant="outline"
              size="icon"
              onClick={() => setIsFullscreen(!isFullscreen)}
              style={{
                marginLeft: showColumnVisibility ? "8px" : "auto",
              }}
            >
              {isFullscreen ? <Minimize2 /> : <Maximize2 />}
            </Button>
          )}
        </TableControls>
      )}
      <TableBorder className="table-border" $isFullscreen={isFullscreen}>
        <DndContext
          collisionDetection={closestCenter}
          modifiers={
            enableColumnDnd && !enableRowDnd
              ? [restrictToHorizontalAxis]
              : enableRowDnd && !enableColumnDnd
                ? [restrictToVerticalAxis]
                : [] // 둘 다 활성화되면 modifier 없이 처리 (handleDragEnd에서 구분)
          }
          onDragEnd={(event: DragEndEvent) => handleDragEnd(event)}
          sensors={sensors}
        >
          <ScrollContainer
            ref={tableContainerRef}
            $enableScroll={enableScroll}
            $maxHeight={maxHeight}
            $isFullscreen={isFullscreen}
          >
            <Table>
              <StickyTableHeader $sticky={enableScroll || isFullscreen}>
                {table.getHeaderGroups().map(headerGroup => (
                  <TableRow key={headerGroup.id}>
                    <SortableContext
                      items={columnOrder}
                      strategy={horizontalListSortingStrategy}
                    >
                      {headerGroup.headers.map(header => (
                        <DraggableTableHeader<TData>
                          key={header.id}
                          header={header}
                          isDraggable={enableColumnDnd}
                        />
                      ))}
                    </SortableContext>
                  </TableRow>
                ))}
              </StickyTableHeader>
              <TableBody ref={tableBodyRef}>
                {rows.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={table.getAllColumns().length}
                      style={{ height: "96px", textAlign: "center" }}
                    >
                      데이터가 없습니다.
                    </TableCell>
                  </TableRow>
                ) : (
                  <SortableContext
                    items={rows.map(row => row.id)}
                    strategy={verticalListSortingStrategy}
                    disabled={!enableRowDnd}
                  >
                    {enableVirtualization ? (
                      <>
                        {paddingTop > 0 && (
                          <tr>
                            <td
                              colSpan={table.getAllColumns().length}
                              style={{ height: `${paddingTop}px` }}
                              aria-hidden="true"
                            />
                          </tr>
                        )}
                        {virtualizedRows.map(row => (
                          <DraggableTableRow<TData>
                            key={row.id}
                            row={row}
                            isDraggable={enableRowDnd}
                            onRowClick={onRowClick}
                            handleCellSave={handleCellSave}
                            tableType={tableType}
                            dropdownColumn={dropdownColumn}
                            visibleColumnsCount={
                              table.getVisibleLeafColumns().length
                            }
                          />
                        ))}
                        {paddingBottom > 0 && (
                          <tr>
                            <td
                              colSpan={table.getAllColumns().length}
                              style={{ height: `${paddingBottom}px` }}
                              aria-hidden="true"
                            />
                          </tr>
                        )}
                      </>
                    ) : (
                      rows.map(row => (
                        <DraggableTableRow<TData>
                          key={row.id}
                          row={row}
                          isDraggable={enableRowDnd}
                          onRowClick={onRowClick}
                          handleCellSave={handleCellSave}
                          tableType={tableType}
                          dropdownColumn={dropdownColumn}
                          visibleColumnsCount={
                            table.getVisibleLeafColumns().length
                          }
                        />
                      ))
                    )}
                  </SortableContext>
                )}
              </TableBody>
            </Table>
          </ScrollContainer>
        </DndContext>
      </TableBorder>
      {/* <TableFooter>
        <FooterText>
          {table.getFilteredSelectedRowModel().rows.length} of{" "}
          {table.getFilteredRowModel().rows.length} row(s) selected.
        </FooterText>
      </TableFooter> */}
    </DataTableWrapper>
  );
}

// Styled Components
const DataTableWrapper = styled.div<{ $isFullscreen: boolean }>`
  width: 100%;
  ${props =>
    props.$isFullscreen &&
    `
    position: fixed;
    inset: 0;
    z-index: 50;
    background-color: var(--gray-0);
    padding: 24px;
    display: flex;
    flex-direction: column;
  `}
`;

const TableControls = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding: 16px 0;
`;

const TableBorder = styled.div<{ $isFullscreen: boolean }>`
  /* border: 1px solid var(--gray-300); */
  border-top: 1px solid var(--gray-300);
  border-bottom: 1px solid var(--gray-300);
  /* border-radius: 8px; */
  overflow: hidden;
  ${props =>
    props.$isFullscreen &&
    `
    flex: 1;
    display: flex;
    flex-direction: column;
  `}
`;

const ScrollContainer = styled.div<{
  $enableScroll: boolean;
  $maxHeight?: string;
  $isFullscreen: boolean;
}>`
  position: relative;
  ${props =>
    props.$isFullscreen
      ? `
    overflow: auto;
    flex: 1;
  `
      : props.$enableScroll
        ? `
    overflow: auto;
  `
        : `
    overflow: auto;
  `}

  ${props =>
    props.$enableScroll && props.$maxHeight && !props.$isFullscreen
      ? `max-height: ${props.$maxHeight};`
      : ""}

  /* 성능 최적화 */
  ${props =>
    props.$enableScroll || props.$isFullscreen
      ? `
    will-change: scroll-position;
    contain: layout style paint;
    transform: translateZ(0);
  `
      : ""}
`;

const StickyTableHeader = styled(TableHeader)<{
  $sticky: boolean;
}>`
  ${props =>
    props.$sticky &&
    `
    position: sticky;
    top: 0;
    z-index: 10;
    background-color: var(--gray-0);
    border-bottom: 1px solid var(--gray-300);
  `}
`;

const DragHandle = styled.button`
  cursor: grab;
  flex-shrink: 0;
  background: none;
  border: none;
  padding: 0;
  margin: 0;
  display: flex;
  align-items: center;

  &:active {
    cursor: grabbing;
  }

  svg {
    width: 16px;
    height: 16px;
    color: var(--gray-400);
  }
`;

// Drag handle용 TableCell 확장
const DragHandleTableCell = styled(TableCell)<{ $isDragHandle?: boolean }>`
  ${props =>
    props.$isDragHandle &&
    `
    padding: 8px;
    position: relative;
    
    &:hover {
      background-color: var(--gray-50);
    }
  `}
`;

const DragHandleCell = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  min-height: 2.7rem;
  padding: 0 0.375rem;
  cursor: grab;
  color: var(--gray-400);
  border-radius: 6px;
  border: 1px solid transparent;
  background-color: transparent;

  &:hover {
    background-color: var(--gray-200);
    color: var(--gray-600);
  }

  svg {
    width: 1.4rem;
    height: 1.4rem;
  }
`;

const HeaderContent = styled.div`
  display: flex;
  align-items: center;
  gap: 5px;
`;

const HeaderInner = styled.div`
  flex: 1;
  min-width: 0;
  font-weight: 500;
  color: #111;
`;

const EditInput = styled.input`
  width: 100%;
  padding: 4px 8px;
  border: 1px solid var(--gray-300);
  border-radius: 4px;
  font-size: 14px;

  &:focus {
    outline: none;
    border-color: var(--primaryColor);
    box-shadow: 0 0 0 2px var(--primaryColor-10);
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const EditSelect = styled.select`
  width: 100%;
  padding: 4px 8px;
  border: 1px solid var(--gray-300);
  border-radius: 4px;
  font-size: 14px;

  &:focus {
    outline: none;
    border-color: var(--primaryColor);
    box-shadow: 0 0 0 2px var(--primaryColor-10);
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const EditableContainer = styled.div`
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 4px;
  min-height: 32px;
  display: flex;
  align-items: center;

  &:hover {
    background-color: var(--gray-100);
  }
`;

const StyledExpandableRow = styled(TableRow)<{ $clickable?: boolean }>`
  /* 드롭다운이 확장된 경우 하단 border 제거 */
  &[data-expanded="true"] {
    border-bottom: none;
  }

  /* 클릭 가능한 행 스타일 */
  ${props =>
    props.$clickable &&
    `
    cursor: pointer;
    &:hover {
      background-color: var(--gray-50);
    }
  `}
`;

const DropdownRow = styled(TableRow)`
  /* 드롭다운 행은 상단 border 제거하여 위 행과 연결 */
  border-top: none;

  /* hover 효과 완전히 제거 - TableBody의 tr:hover 스타일 override */
  && {
    &:hover {
      background-color: transparent !important;
    }
  }

  /* 드롭다운 셀은 hover 효과 없음 */
  td {
    cursor: default;

    &:hover {
      background-color: transparent !important;
    }
  }
`;

const DropdownContent = styled.div`
  max-height: 300px;
  overflow: auto;
  padding: 16px;
  background-color: var(--gray-50);
  animation: slideDown 0.2s ease-out;
  white-space: pre-line;

  @keyframes slideDown {
    from {
      opacity: 0;
      transform: translateY(-10px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  /* HTML 컨텐츠 스타일링 */
  p {
    margin: 4px 0;
    line-height: 1.6;
  }

  ul,
  ol {
    margin: 8px 0;
    padding-left: 20px;
  }

  li {
    margin: 4px 0;
  }

  strong {
    font-weight: 600;
  }

  img {
    max-width: 100%;
    height: auto;
  }
`;

const DropdownArrow = styled.div<{ $isExpanded: boolean }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.2s ease;
  color: var(--gray-600);
  transform: ${props =>
    props.$isExpanded ? "rotate(180deg)" : "rotate(0deg)"};
`;

// TableFooter와 FooterText는 현재 사용되지 않지만 향후 사용을 위해 유지
// const TableFooter = styled.div`
//   display: flex;
//   align-items: center;
//   justify-content: flex-end;
//   gap: 8px;
//   padding: 16px 0;
// `;

// const FooterText = styled.div`
//   flex: 1;
//   font-size: 14px;
//   color: var(--gray-600);
// `;
