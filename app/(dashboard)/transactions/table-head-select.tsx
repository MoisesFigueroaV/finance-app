import { cn } from "@/lib/utils";
import type { MessageKey } from "@/lib/i18n";
import { useI18n } from "@/providers/i18n-provider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type Props = {
  columnIndex: number;
  selectedColumns: Record<string, string | null>;
  onChange: (
    columnIndex: number,
    value: string | null
  ) => void;
};

const options = [
  "amount",
  "payee",
  "date",
];

const OPTION_LABELS: Record<string, MessageKey> = {
  skip: "Skip",
  amount: "Amount",
  payee: "Payee",
  date: "Date",
};

export const TableHeadSelect = ({
  columnIndex,
  selectedColumns,
  onChange,
}: Props) => {
  const currentSelection = selectedColumns[`column_${columnIndex}`];
  const { t } = useI18n();
  const items = Object.entries(OPTION_LABELS).map(([value, label]) => ({ value, label: t(label) }));

  return (
    <Select
      items={items}
      value={currentSelection || ""}
      onValueChange={(value) => onChange(columnIndex, value)}
    >
      <SelectTrigger
        className={cn(
          "focus:ring-offset-0 focus:ring-transparent outline-none border-none bg-transparent capitalize",
          currentSelection && "text-blue-500",
        )}
      >
        <SelectValue placeholder={t("Skip")} />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="skip">{t("Skip")}</SelectItem>
        {options.map((option, index) => {
          const disabled =
            Object.values(selectedColumns).includes(option)
            && selectedColumns[`column_${columnIndex}`] !== option;

          return (
            <SelectItem
              key={index}
              value={option}
              disabled={disabled}
              className="capitalize"
            >
              {t(OPTION_LABELS[option])}
            </SelectItem>
          )
        })}
      </SelectContent>
    </Select>
  );
};
