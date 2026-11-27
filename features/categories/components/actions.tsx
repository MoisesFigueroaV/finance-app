"use client";

import { Edit, MoreHorizontal, Trash } from "lucide-react";

import { useOpenCategories } from "@/features/categories/hooks/use-open-categories";
import { useDeleteCategories } from "@/features/categories/api/use-delete-categories";

import { useI18n } from "@/providers/i18n-provider";
import { useConfirm } from "@/app/hooks/use-confirm";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type Props = {
  id: string;
};

export const Actions = ({ id }: Props) => {
  const { t } = useI18n();
  const [ConfirmDialog, confirm] = useConfirm(
    t("Delete category?"),
    t("Transactions in this category will become uncategorized.")
  );

  const deleteMutation = useDeleteCategories(id);
  const { onOpen } = useOpenCategories();

  const handleDelete = async () => {
    const ok = await confirm();

    if (ok) {
      deleteMutation.mutate();
    }
  };

  return (
    <>
      <ConfirmDialog />
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button variant="ghost" size="icon-sm" aria-label={t("Open category actions")} />
          }
        >
          <MoreHorizontal />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem
            disabled={deleteMutation.isPending}
            onClick={() => onOpen(id)}
          >
            <Edit />
            {t("Edit")}
          </DropdownMenuItem>
          <DropdownMenuItem
            variant="destructive"
            disabled={deleteMutation.isPending}
            onClick={handleDelete}
          >
            <Trash />
            {t("Delete")}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
};
