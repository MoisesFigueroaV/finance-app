import { z } from "zod";
import { Trash } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { ACCOUNT_TYPES, type AccountType } from "@/db/accounts";
import { ACCOUNT_TYPE_META } from "@/features/accounts/constants";
import { convertAmountToMiliunits } from "@/lib/utils";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/providers/i18n-provider";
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

const formSchema = z.object({
  name: z.string().min(1, "Add a name"),
  type: z.enum(ACCOUNT_TYPES),
  initialBalance: z.string(),
});

type FormValues = z.infer<typeof formSchema>;

export type AccountApiValues = {
  name: string;
  type: AccountType;
  initialBalance: number;
};

type Props = {
  id?: string;
  defaultValues?: FormValues;
  onSubmit: (values: AccountApiValues) => void;
  onDelete?: () => void;
  disabled?: boolean;
};

const TYPE_ITEMS = ACCOUNT_TYPES.map((type) => ({
  value: type,
  label: ACCOUNT_TYPE_META[type].label,
}));

export const AccountForm = ({
  id,
  defaultValues,
  onSubmit,
  onDelete,
  disabled,
}: Props) => {
  const { t } = useI18n();
  const typeItems = TYPE_ITEMS.map((item) => ({ ...item, label: t(item.label) }));
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: defaultValues || {
      name: "",
      type: "bank",
      initialBalance: "",
    },
  });

  const handleSubmit = (values: FormValues) => {
    const balance = parseFloat(values.initialBalance);

    onSubmit({
      name: values.name,
      type: values.type,
      initialBalance: Number.isNaN(balance) ? 0 : convertAmountToMiliunits(balance),
    });
  };

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(handleSubmit)}
        className="space-y-4 px-4 pb-4"
      >
        <FormField
          name="name"
          control={form.control}
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("Name")}</FormLabel>
              <FormControl>
                <Input
                  disabled={disabled}
                  placeholder={t("e.g. Checking, Visa, Wallet")}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          name="type"
          control={form.control}
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("Type")}</FormLabel>
              <Select
                items={typeItems}
                value={field.value}
                onValueChange={(value) => value && field.onChange(value)}
                disabled={disabled}
              >
                <FormControl>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {typeItems.map((item) => {
                    const Icon = ACCOUNT_TYPE_META[item.value].icon;
                    return (
                      <SelectItem key={item.value} value={item.value}>
                        <Icon className="text-muted-foreground" />
                        {item.label}
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          name="initialBalance"
          control={form.control}
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("Initial balance")}</FormLabel>
              <FormControl>
                <AmountInput
                  {...field}
                  disabled={disabled}
                  placeholder="0.00"
                  hideHint
                />
              </FormControl>
              <FormDescription>
                {t("What the account held before your first transaction here. Use negative values for debt.")}
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button className="w-full" disabled={disabled} type="submit">
          {id ? t("Save changes") : t("Create account")}
        </Button>

        {!!id && (
          <Button
            type="button"
            disabled={disabled}
            onClick={() => onDelete?.()}
            className="w-full"
            variant="outline"
          >
            <Trash />
            {t("Delete account")}
          </Button>
        )}
      </form>
    </Form>
  );
};
