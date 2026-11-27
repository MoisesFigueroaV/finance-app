"use client";

import { Loader2 } from "lucide-react";

import { useOpenCategories } from "@/features/categories/hooks/use-open-categories";
import { useGetCategory } from "@/features/categories/api/use-get-category";
import { useEditCategories } from "@/features/categories/api/use-edit-categories";
import { useDeleteCategories } from "@/features/categories/api/use-delete-categories";
import { CategoriesForm } from "@/features/categories/components/categories-form";
import { useConfirm } from "@/app/hooks/use-confirm";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useI18n } from "@/providers/i18n-provider";

type FormValues = {
  name: string;
};

export const EditCategoriesSheet = () => {
  const { isOpen, onClose, id } = useOpenCategories();
  const { t } = useI18n();

  const [ConfirmDialog, confirm] = useConfirm(
    t("Are you sure?"),
    t("You are about to delete this category.")
  );

  const categoryQuery = useGetCategory(id);
  const editMutation = useEditCategories(id);
  const deleteMutation = useDeleteCategories(id);

  const isPending = editMutation.isPending || deleteMutation.isPending;
  const isLoading = categoryQuery.isLoading;

  const onSubmit = (values: FormValues) => {
    editMutation.mutate(values, {
      onSuccess: () => {
        onClose();
      },
    });
  };

  const onDelete = async () => {
    const ok = await confirm();

    if (ok) {
      deleteMutation.mutate(undefined, {
        onSuccess: () => {
          onClose();
        },
      });
    }
  };

  const defaultValues = categoryQuery.data
    ? { name: categoryQuery.data.name }
    : { name: "" };

  return (
    <>
      <ConfirmDialog />
      <Sheet open={isOpen} onOpenChange={onClose}>
        <SheetContent className="overflow-y-auto">
          <SheetHeader>
            <SheetTitle>{t("Edit category")}</SheetTitle>
            <SheetDescription>
              {t("Edit an existing category to organize your transactions.")}
            </SheetDescription>
          </SheetHeader>

          {isLoading ? (
            <div className="absolute inset-0 flex items-center justify-center">
              <Loader2 className="size-4 text-muted-foreground animate-spin" />
            </div>
          ) : (
            <CategoriesForm
              id={id}
              onSubmit={onSubmit}
              disabled={isPending}
              defaultValues={defaultValues}
              onDelete={onDelete}
            />
          )}
        </SheetContent>
      </Sheet>
    </>
  );
};
