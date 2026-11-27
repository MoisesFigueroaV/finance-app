"use client";

import type { InferResponseType } from "hono";
import { ArrowUpDown } from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";

import { client } from "@/lib/hono";
import { cn } from "@/lib/utils";
import { useFormat } from "@/features/settings/hooks/use-format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import type { DataTableFeatures } from "@/components/data-table-features";

import { Actions } from "./actions";
import { AccountColumn } from "./account-column";
import { CategoryColumn } from "./category-column";

export type ResponseType = InferResponseType<
  typeof client.api.transactions.$get,
  200
>["data"][0];

const DateCell = ({ value }: { value: string }) => {
  const { date } = useFormat();
  return <span className="text-muted-foreground">{date(value, "PP")}</span>;
};

const AmountCell = ({ value }: { value: number }) => {
  const { money } = useFormat();
  return (
    <Badge variant={value < 0 ? "destructive" : "success"} className={cn("tabular-nums")}>
      {money(value)}
    </Badge>
  );
};

export const columns: ColumnDef<DataTableFeatures, ResponseType>[] = [
  {
    id: "select",
    header: ({ table }) => {
      const isAllSelected = table.getIsAllPageRowsSelected();
      const isSomeSelected = table.getIsSomePageRowsSelected();

      return (
        <Checkbox
          checked={isAllSelected}
          indeterminate={!isAllSelected && isSomeSelected}
          onCheckedChange={(checked) =>
            table.toggleAllPageRowsSelected(!!checked)
          }
          aria-label="Select all"
        />
      );
    },
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(checked) =>
          row.toggleSelected(!!checked)
        }
        aria-label="Select row"
      />
    ),
    enableSorting: false,
    enableHiding: false,
  },
  {
    accessorKey: "date",
    header: ({ column }) => (
      <Button
        variant="ghost"
        size="sm"
        className="-ml-2.5"
        onClick={() =>
          column.toggleSorting(column.getIsSorted() === "asc")
        }
      >
        Date
        <ArrowUpDown className="text-muted-foreground" />
      </Button>
    ),
    cell: ({ row }) => <DateCell value={row.getValue<string>("date")} />,
  },
  {
    accessorKey: "category",
    header: ({ column }) => (
      <Button
        variant="ghost"
        size="sm"
        className="-ml-2.5"
        onClick={() =>
          column.toggleSorting(column.getIsSorted() === "asc")
        }
      >
        Category
        <ArrowUpDown className="text-muted-foreground" />
      </Button>
    ),
    cell: ({ row }) => (
      <CategoryColumn
        id={row.original.id}
        category={row.original.category}
        categoryId={row.original.categoryId}
      />
    ),
  },
  {
    accessorKey: "payee",
    header: ({ column }) => (
      <Button
        variant="ghost"
        size="sm"
        className="-ml-2.5"
        onClick={() =>
          column.toggleSorting(column.getIsSorted() === "asc")
        }
      >
        Payee
        <ArrowUpDown className="text-muted-foreground" />
      </Button>
    ),
  },
  {
    accessorKey: "amount",
    header: ({ column }) => (
      <Button
        variant="ghost"
        size="sm"
        className="-ml-2.5"
        onClick={() =>
          column.toggleSorting(column.getIsSorted() === "asc")
        }
      >
        Amount
        <ArrowUpDown className="text-muted-foreground" />
      </Button>
    ),
    cell: ({ row }) => <AmountCell value={Number(row.getValue("amount"))} />,
  },
  {
    accessorKey: "account",
    header: ({ column }) => (
      <Button
        variant="ghost"
        size="sm"
        className="-ml-2.5"
        onClick={() =>
          column.toggleSorting(column.getIsSorted() === "asc")
        }
      >
        Account
        <ArrowUpDown className="text-muted-foreground" />
      </Button>
    ),
    cell: ({ row }) => (
      <AccountColumn
        account={row.original.account}
        accountId={row.original.accountId}
      />
    ),
  },
  {
    id: "actions",
    cell: ({ row }) => (
      <Actions id={row.original.id} />
    ),
  },
];
