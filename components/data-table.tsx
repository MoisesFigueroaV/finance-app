"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight, Inbox, Search, Trash2 } from "lucide-react";
import {
  type ColumnFiltersState,
  type ColumnDef,
  type PaginationState,
  type Row,
  type RowData,
  type RowSelectionState,
  type SortingState,
  useTable,
} from "@tanstack/react-table";

import {
  dataTableFeatures,
  type DataTableFeatures,
} from "@/components/data-table-features";

import { useI18n } from "@/providers/i18n-provider";
import { useConfirm } from "@/app/hooks/use-confirm";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface DataTableProps<TData extends RowData> {
  columns: ColumnDef<DataTableFeatures, TData>[];
  data: TData[];
  filterKey: string;
  filterPlaceholder?: string;
  onDelete?: (rows: Row<DataTableFeatures, TData>[]) => void;
  disabled?: boolean;
  emptyMessage?: string;
}

export function DataTable<TData extends RowData>({
  columns,
  data,
  filterKey,
  filterPlaceholder,
  onDelete,
  disabled,
  emptyMessage,
}: DataTableProps<TData>) {
  const { t } = useI18n();
  const [ConfirmDialog, confirm] = useConfirm(
    t("Are you sure?"),
    t("You are about to perform a bulk delete. This cannot be undone.")
  );
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] =
    React.useState<ColumnFiltersState>([]);
  const [rowSelection, setRowSelection] =
    React.useState<RowSelectionState>({});
  const [pagination, setPagination] = React.useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const table = useTable({
    features: dataTableFeatures,
    data,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onRowSelectionChange: setRowSelection,
    onPaginationChange: setPagination,
    state: {
      sorting,
      columnFilters,
      rowSelection,
      pagination,
    },
  });

  const selectedRows = table.getFilteredSelectedRowModel().rows;

  const handleDelete = async () => {
    const ok = await confirm();

    if (ok) {
      onDelete?.(selectedRows);
      table.resetRowSelection();
    }
  };

  return (
    <div className="space-y-4">
      <ConfirmDialog />
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder={filterPlaceholder ?? t("Search…")}
            value={(table.getColumn(filterKey)?.getFilterValue() as string) ?? ""}
            onChange={(event) =>
              table.getColumn(filterKey)?.setFilterValue(event.target.value)
            }
            className="h-9 pl-8"
          />
        </div>
        {selectedRows.length > 0 && onDelete && (
          <Button
            disabled={disabled}
            onClick={handleDelete}
            variant="destructive"
            className="h-9 sm:ml-auto"
          >
            <Trash2 />
            {t("Delete ({count})", { count: selectedRows.length })}
          </Button>
        )}
      </div>

      <div className="overflow-hidden rounded-xl border">
        <Table>
          <TableHeader className="bg-muted/50">
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id} className="hover:bg-transparent">
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id} className="text-muted-foreground">
                    {header.isPlaceholder ? null : (
                      <table.FlexRender header={header} />
                    )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>

          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      <table.FlexRender cell={cell} />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={table.getAllColumns().length}
                  className="h-40 text-center"
                >
                  <div className="flex flex-col items-center gap-2 text-muted-foreground">
                    <Inbox className="size-6" />
                    <span className="text-sm">{emptyMessage ?? t("No results.")}</span>
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-between gap-4 text-sm text-muted-foreground">
        <span>
          {selectedRows.length > 0
            ? t("{selected} of {total} selected", {
                selected: selectedRows.length,
                total: table.getFilteredRowModel().rows.length,
              })
            : t("{total} total", { total: table.getFilteredRowModel().rows.length })}
        </span>
        <div className="flex items-center gap-2">
          <span className="hidden sm:inline">
            {t("Page {page} of {pages}", {
              page: pagination.pageIndex + 1,
              pages: Math.max(table.getPageCount(), 1),
            })}
          </span>
          <Button
            variant="outline"
            size="icon-sm"
            aria-label={t("Previous page")}
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
          >
            <ChevronLeft />
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            aria-label={t("Next page")}
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
          >
            <ChevronRight />
          </Button>
        </div>
      </div>
    </div>
  );
}
