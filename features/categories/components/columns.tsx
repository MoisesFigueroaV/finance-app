"use client";

import { ColumnDef } from "@tanstack/react-table";
import { InferResponseType } from "hono";

import { client } from "@/lib/hono";
import { type DataTableFeatures } from "@/components/data-table-features";
import { T } from "@/providers/i18n-provider";
import { LabeledCheckbox } from "@/components/labeled-checkbox";
import { Actions } from "@/features/categories/components/actions";

export type ResponseType = InferResponseType<typeof client.api.categories.$get, 200>["data"][number];

export const columns: ColumnDef<DataTableFeatures, ResponseType, unknown>[] = [
  {
    id: "select",
    header: ({ table }) => (
      <LabeledCheckbox
        labelKey="Select all"
        checked={table.getIsAllPageRowsSelected()}
        indeterminate={
          table.getIsSomePageRowsSelected() && !table.getIsAllPageRowsSelected()
        }
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
      />
    ),
    cell: ({ row }) => (
      <LabeledCheckbox
        labelKey="Select row"
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
      />
    ),
    enableSorting: false,
    enableHiding: false,
  },
  {
    accessorKey: "name",
    header: () => <T k="Name" />,
    filterFn: "includesString",
  },
  {
    id: "actions",
    cell: ({ row }) => <Actions id={row.original.id} />,
  }
];
