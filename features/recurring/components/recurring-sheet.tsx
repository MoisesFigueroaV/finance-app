"use client";

import { Loader2 } from "lucide-react";

import { useRecurringSheet } from "@/features/recurring/hooks/use-recurring-sheet";
import {
  useCreateRecurring,
  useDeleteRecurring,
  useEditRecurring,
  useGetRecurring,
  type RecurringInput,
} from "@/features/recurring/api/use-recurring";
import { RecurringForm } from "@/features/recurring/components/recurring-form";
import { useGetCategories } from "@/features/categories/api/use-get-categories";
import { useCreateCategories } from "@/features/categories/api/use-create-categories";
import { useGetAccounts } from "@/features/accounts/api/use-get-accounts";
import { useCreateAccount } from "@/features/accounts/api/use-create-account";

import { useConfirm } from "@/app/hooks/use-confirm";
import { convertAmountFromMiliunits } from "@/lib/utils";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useI18n } from "@/providers/i18n-provider";

export const RecurringSheet = () => {
  const { isOpen, onClose, id } = useRecurringSheet();
  const { t } = useI18n();

  const [ConfirmDialog, confirm] = useConfirm(
    t("Delete recurring transaction?"),
    t("Transactions already created are kept."),
  );

  const recurringQuery = useGetRecurring(id);
  const createMutation = useCreateRecurring();
  const editMutation = useEditRecurring(id);
  const deleteMutation = useDeleteRecurring(id);

  const categoryQuery = useGetCategories();
  const categoryMutation = useCreateCategories();
  const accountQuery = useGetAccounts();
  const accountMutation = useCreateAccount();

  const categoryOptions = (categoryQuery.data ?? []).map((c) => ({ label: c.name, value: c.id }));
  const accountOptions = (accountQuery.data ?? []).map((a) => ({ label: a.name, value: a.id }));

  const isPending =
    createMutation.isPending ||
    editMutation.isPending ||
    deleteMutation.isPending ||
    categoryMutation.isPending ||
    accountMutation.isPending;

  const isLoading =
    (!!id && recurringQuery.isLoading) || categoryQuery.isLoading || accountQuery.isLoading;

  const onSubmit = (values: RecurringInput) => {
    if (id) {
      editMutation.mutate(values, { onSuccess: onClose });
    } else {
      createMutation.mutate(values, { onSuccess: onClose });
    }
  };

  const onDelete = async () => {
    if (await confirm()) {
      deleteMutation.mutate(undefined, { onSuccess: onClose });
    }
  };

  const item = recurringQuery.data;
  const defaultValues =
    id && item
      ? {
          nextDate: new Date(item.nextDate),
          frequency: item.frequency,
          accountId: item.accountId,
          categoryId: item.categoryId,
          payee: item.payee,
          amount: convertAmountFromMiliunits(item.amount).toString(),
          notes: item.notes,
        }
      : undefined;

  return (
    <>
      <ConfirmDialog />
      <Sheet open={isOpen} onOpenChange={onClose}>
        <SheetContent className="overflow-y-auto">
          <SheetHeader>
            <SheetTitle>{id ? t("Edit recurring transaction") : t("New recurring transaction")}</SheetTitle>
            <SheetDescription>
              {t("Subscriptions, rent, salary or anything that repeats.")}
            </SheetDescription>
          </SheetHeader>
          {isLoading ? (
            <div className="flex flex-1 items-center justify-center">
              <Loader2 className="size-4 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <RecurringForm
              key={id ?? "new"}
              id={id}
              defaultValues={defaultValues}
              onSubmit={onSubmit}
              onDelete={onDelete}
              disabled={isPending}
              accountOptions={accountOptions}
              categoryOptions={categoryOptions}
              onCreateAccount={(name) => accountMutation.mutate({ name })}
              onCreateCategory={(name) => categoryMutation.mutate({ name })}
            />
          )}
        </SheetContent>
      </Sheet>
    </>
  );
};
