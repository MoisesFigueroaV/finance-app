"use client";

import { z } from "zod";
import { Trash } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { FREQUENCIES } from "@/db/recurring";
import { FREQUENCY_LABEL } from "@/features/recurring/constants";
import type { RecurringInput } from "@/features/recurring/api/use-recurring";
import { convertAmountToMiliunits } from "@/lib/utils";

import { Select as CreatableSelect } from "@/components/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { DatePicker } from "@/components/date-picker";
import { AmountInput } from "@/components/amount-input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useI18n } from "@/providers/i18n-provider";

const formSchema = z.object({
  nextDate: z.date(),
  frequency: z.enum(FREQUENCIES),
  accountId: z.string().min(1, "Select an account"),
  categoryId: z.string().nullable().optional(),
  payee: z.string().min(1, "Add a payee"),
  amount: z.string().min(1, "Add an amount"),
  notes: z.string().nullable().optional(),
});

export type RecurringFormValues = z.infer<typeof formSchema>;

const FREQUENCY_ITEMS = FREQUENCIES.map((f) => ({ value: f, label: FREQUENCY_LABEL[f] }));

type Props = {
  id?: string;
  defaultValues?: RecurringFormValues;
  onSubmit: (values: RecurringInput) => void;
  onDelete?: () => void;
  disabled?: boolean;
  accountOptions: { label: string; value: string }[];
  categoryOptions: { label: string; value: string }[];
  onCreateAccount: (name: string) => void;
  onCreateCategory: (name: string) => void;
};

export const RecurringForm = ({
  id,
  defaultValues,
  onSubmit,
  onDelete,
  disabled,
  accountOptions,
  categoryOptions,
  onCreateAccount,
  onCreateCategory,
}: Props) => {
  const { t } = useI18n();
  const frequencyItems = FREQUENCY_ITEMS.map((item) => ({ ...item, label: t(item.label) }));
  const form = useForm<RecurringFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: defaultValues ?? {
      nextDate: new Date(),
      frequency: "monthly",
      accountId: "",
      categoryId: null,
      payee: "",
      amount: "",
      notes: "",
    },
  });

  const handleSubmit = (values: RecurringFormValues) => {
    const amount = parseFloat(values.amount);

    if (Number.isNaN(amount) || amount === 0) {
      form.setError("amount", { message: t("Enter a valid amount") });
      return;
    }

    onSubmit({
      ...values,
      nextDate: values.nextDate.toISOString(),
      amount: convertAmountToMiliunits(amount),
    });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4 px-4 pb-4">
        <div className="grid grid-cols-2 gap-3">
          <FormField
            name="frequency"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("Repeats")}</FormLabel>
                <Select
                  items={frequencyItems}
                  value={field.value}
                  onValueChange={(v) => v && field.onChange(v)}
                  disabled={disabled}
                >
                  <FormControl>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {frequencyItems.map((item) => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            name="nextDate"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>{id ? t("Next date") : t("Starts on")}</FormLabel>
                <FormControl>
                  <DatePicker value={field.value} onChange={field.onChange} disabled={disabled} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          name="accountId"
          control={form.control}
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("Account")}</FormLabel>
              <FormControl>
                <CreatableSelect
                  placeholder={t("Select an account")}
                  options={accountOptions}
                  onCreate={onCreateAccount}
                  value={field.value}
                  onChange={field.onChange}
                  disabled={disabled}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          name="categoryId"
          control={form.control}
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("Category")}</FormLabel>
              <FormControl>
                <CreatableSelect
                  placeholder={t("Select a category")}
                  options={categoryOptions}
                  onCreate={onCreateCategory}
                  value={field.value ?? undefined}
                  onChange={field.onChange}
                  disabled={disabled}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          name="payee"
          control={form.control}
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("Payee")}</FormLabel>
              <FormControl>
                <Input {...field} disabled={disabled} placeholder={t("e.g. Netflix, Rent, Salary")} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          name="amount"
          control={form.control}
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("Amount")}</FormLabel>
              <FormControl>
                <AmountInput {...field} disabled={disabled} placeholder="0.00" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          name="notes"
          control={form.control}
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("Notes")}</FormLabel>
              <FormControl>
                <Textarea {...field} value={field.value ?? ""} disabled={disabled} placeholder={t("Optional notes")} />
              </FormControl>
              <FormDescription>
                {t("A transaction is created automatically on each due date when you open the app.")}
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" className="w-full" disabled={disabled}>
          {id ? t("Save changes") : t("Create recurring transaction")}
        </Button>

        {!!id && (
          <Button type="button" disabled={disabled} onClick={onDelete} className="w-full" variant="outline">
            <Trash />
            {t("Delete recurring transaction")}
          </Button>
        )}
      </form>
    </Form>
  );
};
