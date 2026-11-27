"use client";

import { ColumnDef } from "@tanstack/react-table";
import { InferResponseType } from "hono";

import { client } from "@/lib/hono";
import { cn, convertAmountFromMiliunits } from "@/lib/utils";
import { type DataTableFeatures } from "@/components/data-table-features";
import { LabeledCheckbox } from "@/components/labeled-checkbox";
import { T } from "@/providers/i18n-provider";
import { Badge } from "@/components/ui/badge";
import { useFormat } from "@/features/settings/hooks/use-format";
import { ACCOUNT_TYPE_META } from "@/features/accounts/constants";
import { Actions } from "@/features/accounts/components/actions";

export type ResponseType = InferResponseType<typeof client.api.accounts.$get, 200>["data"][number];

const Balance = ({ value }: { value: number }) => {
  const { money } = useFormat();
  const amount = convertAmountFromMiliunits(value);

  return (
    <span className={cn("font-medium tabular-nums", amount < 0 && "text-destructive")}>
      {money(amount)}
    </span>
  );
};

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
    cell: ({ row }) => {
      const meta = ACCOUNT_TYPE_META[row.original.type];
      const Icon = meta.icon;

      return (
        <div className="flex items-center gap-3">
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Icon className="size-4" />
          </span>
          <span className="font-medium">{row.original.name}</span>
        </div>
      );
    },
  },
  {
    accessorKey: "type",
    header: () => <T k="Type" />,
    cell: ({ row }) => (
      <Badge variant="secondary"><T k={ACCOUNT_TYPE_META[row.original.type].label} /></Badge>
    ),
  },
  {
    accessorKey: "balance",
    header: () => <div className="text-right"><T k="Balance" /></div>,
    cell: ({ row }) => (
      <div className="text-right">
        <Balance value={row.original.balance} />
      </div>
    ),
  },
  {
    id: "actions",
    cell: ({ row }) => (
      <div className="text-right">
        <Actions id={row.original.id} />
      </div>
    ),
  }
];
