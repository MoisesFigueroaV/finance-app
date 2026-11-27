"use client";

import dynamic from "next/dynamic";

import { BILLING_ENABLED } from "@/lib/billing";

const NewAccountSheet = dynamic(
  () => import("@/features/accounts/components/new-account-sheet").then((mod) => mod.NewAccountSheet),
  { ssr: false }
);

const EditAccountSheet = dynamic(
  () => import("@/features/accounts/components/edit-account-sheet").then((mod) => mod.EditAccountSheet),
  { ssr: false }
);

const NewCategorySheet = dynamic(
  () => import("@/features/categories/components/new-categories-sheet").then((mod) => mod.NewCategoriesSheet),
  { ssr: false }
);

const EditCategorySheet = dynamic(
  () => import("@/features/categories/components/edit-categories-sheet").then((mod) => mod.EditCategoriesSheet),
  { ssr: false }
);

const NewTransactionSheet = dynamic(
  () => import("@/features/transactions/components/new-transaction-sheet").then((mod) => mod.NewTransactionSheet),
  { ssr: false }
);

const EditTransactionSheet = dynamic(
  () => import("@/features/transactions/components/edit-transaction-sheet").then((mod) => mod.EditTransactionSheet),
  { ssr: false }
);

const RecurringSheet = dynamic(
  () => import("@/features/recurring/components/recurring-sheet").then((mod) => mod.RecurringSheet),
  { ssr: false }
);

const GoalSheet = dynamic(
  () => import("@/features/goals/components/goal-sheet").then((mod) => mod.GoalSheet),
  { ssr: false }
);

const SubscriptionModal = dynamic(
  () => import("@/features/subscriptions/components/subscription-modal").then((mod) => mod.SubscriptionModal),
  { ssr: false }
);

export const SheetProvider = () => {
  return (
    <>
      <NewAccountSheet />
      <EditAccountSheet />

      <NewCategorySheet />
      <EditCategorySheet />

      <NewTransactionSheet />
      <EditTransactionSheet />

      <RecurringSheet />
      <GoalSheet />

      {BILLING_ENABLED && <SubscriptionModal />}
    </>
  );
};
