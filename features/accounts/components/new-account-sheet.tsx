"use client";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useNewAccount } from "@/features/accounts/hooks/use-new-account";
import { AccountForm, type AccountApiValues } from "@/features/accounts/components/account-form";
import { useCreateAccount } from "@/features/accounts/api/use-create-account";
import { useI18n } from "@/providers/i18n-provider";

export const NewAccountSheet = () => {
  const { isOpen, onClose } = useNewAccount();
  const { t } = useI18n();

  const mutation = useCreateAccount();

  const onSubmit = (values: AccountApiValues) => {
    mutation.mutate(values, {
      onSuccess: () => {
        onClose();
      },
    });
  };

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent className="overflow-y-auto">
        <SheetHeader>
          <SheetTitle>{t("New account")}</SheetTitle>
          <SheetDescription>
            {t("Create a new account to track your transactions.")}
          </SheetDescription>
        </SheetHeader>

        <AccountForm
          onSubmit={onSubmit}
          disabled={mutation.isPending}
        />
      </SheetContent>
    </Sheet>
  );
};
