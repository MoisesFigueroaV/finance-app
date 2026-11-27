"use client";

import { Loader2 } from "lucide-react";

import { useOpenAccount } from "@/features/accounts/hooks/use-open-account";
import { useGetAccount } from "@/features/accounts/api/use-get-account";
import { useEditAccount } from "@/features/accounts/api/use-edit-account";
import { useDeleteAccount } from "@/features/accounts/api/use-delete-account";
import { AccountForm, type AccountApiValues } from "@/features/accounts/components/account-form";
import { convertAmountFromMiliunits } from "@/lib/utils";
import { useConfirm } from "@/app/hooks/use-confirm";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useI18n } from "@/providers/i18n-provider";

export const EditAccountSheet = () => {
  const { isOpen, onClose, id } = useOpenAccount();
  const { t } = useI18n();

  const [ConfirmDialog, confirm] = useConfirm(
    t("Are you sure?"),
    t("You are about to delete this account.")
  );

  const accountQuery = useGetAccount(id);
  const editMutation = useEditAccount(id);
  const deleteMutation = useDeleteAccount(id);

  const isPending = editMutation.isPending || deleteMutation.isPending;
  const isLoading = accountQuery.isLoading;

  const onSubmit = (values: AccountApiValues) => {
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

  const defaultValues = accountQuery.data
    ? {
        name: accountQuery.data.name,
        type: accountQuery.data.type,
        initialBalance: accountQuery.data.initialBalance
          ? convertAmountFromMiliunits(accountQuery.data.initialBalance).toString()
          : "",
      }
    : undefined;

  return (
    <>
      <ConfirmDialog />
      <Sheet open={isOpen} onOpenChange={onClose}>
        <SheetContent className="overflow-y-auto">
          <SheetHeader>
            <SheetTitle>{t("Edit account")}</SheetTitle>
            <SheetDescription>
              {t("Edit an existing account to track your transactions.")}
            </SheetDescription>
          </SheetHeader>

          {isLoading ? (
            <div className="absolute inset-0 flex items-center justify-center">
              <Loader2 className="size-4 text-muted-foreground animate-spin" />
            </div>
          ) : (
            <AccountForm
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
