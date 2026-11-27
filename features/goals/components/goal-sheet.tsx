"use client";

import { z } from "zod";
import { useForm } from "react-hook-form";
import { Trash } from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";

import { useGoalSheet } from "@/features/goals/hooks/use-goal-sheet";
import {
  useCreateGoal,
  useDeleteGoal,
  useEditGoal,
  useGetGoals,
} from "@/features/goals/api/use-goals";

import { useConfirm } from "@/app/hooks/use-confirm";
import { convertAmountToMiliunits } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/date-picker";
import { AmountInput } from "@/components/amount-input";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useI18n } from "@/providers/i18n-provider";

const formSchema = z.object({
  name: z.string().min(1, "Add a name"),
  targetAmount: z
    .string()
    .refine((v) => parseFloat(v) > 0, "Enter a target greater than 0"),
  savedAmount: z.string(),
  targetDate: z.date().nullable(),
});

type FormValues = z.infer<typeof formSchema>;

type GoalFormProps = {
  id?: string;
  defaultValues: FormValues;
  onDone: () => void;
};

const GoalForm = ({ id, defaultValues, onDone }: GoalFormProps) => {
  const createMutation = useCreateGoal();
  const editMutation = useEditGoal(id);
  const deleteMutation = useDeleteGoal(id);
  const { t } = useI18n();
  const [ConfirmDialog, confirm] = useConfirm(t("Delete goal?"), t("This cannot be undone."));

  const disabled = createMutation.isPending || editMutation.isPending || deleteMutation.isPending;

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues,
  });

  const onSubmit = (values: FormValues) => {
    const saved = parseFloat(values.savedAmount);
    const payload = {
      name: values.name,
      targetAmount: convertAmountToMiliunits(parseFloat(values.targetAmount)),
      savedAmount: Number.isNaN(saved) ? 0 : convertAmountToMiliunits(saved),
      targetDate: values.targetDate ? values.targetDate.toISOString() : null,
    };

    if (id) {
      editMutation.mutate(payload, { onSuccess: onDone });
    } else {
      createMutation.mutate(payload, { onSuccess: onDone });
    }
  };

  return (
    <>
      <ConfirmDialog />
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 px-4 pb-4">
          <FormField
            name="name"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("Name")}</FormLabel>
                <FormControl>
                  <Input {...field} disabled={disabled} placeholder={t("e.g. Emergency fund, Trip to Japan")} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            name="targetAmount"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("Target")}</FormLabel>
                <FormControl>
                  <AmountInput {...field} positiveOnly disabled={disabled} placeholder="0.00" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            name="savedAmount"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("Already saved")}</FormLabel>
                <FormControl>
                  <AmountInput {...field} positiveOnly disabled={disabled} placeholder="0.00" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            name="targetDate"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("Target date")}</FormLabel>
                <FormControl>
                  <DatePicker
                    value={field.value ?? undefined}
                    onChange={(d) => field.onChange(d ?? null)}
                    disabled={disabled}
                  />
                </FormControl>
                <FormDescription>{t("Optional. Used to calculate how much to save per month.")}</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button type="submit" className="w-full" disabled={disabled}>
            {id ? t("Save changes") : t("Create goal")}
          </Button>
          {!!id && (
            <Button
              type="button"
              variant="outline"
              className="w-full"
              disabled={disabled}
              onClick={async () => {
                if (await confirm()) deleteMutation.mutate(undefined, { onSuccess: onDone });
              }}
            >
              <Trash />
              {t("Delete goal")}
            </Button>
          )}
        </form>
      </Form>
    </>
  );
};

export const GoalSheet = () => {
  const { isOpen, onClose, id } = useGoalSheet();
  const { t } = useI18n();
  const { data: goals } = useGetGoals();
  const goal = id ? goals?.find((g) => g.id === id) : undefined;

  const defaultValues: FormValues = goal
    ? {
        name: goal.name,
        targetAmount: goal.targetAmount.toString(),
        savedAmount: goal.savedAmount ? goal.savedAmount.toString() : "",
        targetDate: goal.targetDate,
      }
    : { name: "", targetAmount: "", savedAmount: "", targetDate: null };

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent className="overflow-y-auto">
        <SheetHeader>
          <SheetTitle>{id ? t("Edit goal") : t("New savings goal")}</SheetTitle>
          <SheetDescription>{t("Set a target and track your progress.")}</SheetDescription>
        </SheetHeader>
        {isOpen && (
          <GoalForm key={id ?? "new"} id={id} defaultValues={defaultValues} onDone={onClose} />
        )}
      </SheetContent>
    </Sheet>
  );
};
