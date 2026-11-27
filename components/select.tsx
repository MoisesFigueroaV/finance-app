"use client";

import { useMemo } from "react";
import CreatableSelect from "react-select/creatable";
import type { SingleValue } from "react-select";

import { cn } from "@/lib/utils";
import { useI18n } from "@/providers/i18n-provider";

type Props = {
  onChange: (value?: string) => void;
  onCreate?: (value: string) => void;
  options?: { label: string; value: string }[];
  value?: string | null | undefined;
  disabled?: boolean;
  placeholder?: string;
};

export const Select = ({
  value,
  onChange,
  disabled,
  onCreate,
  options = [],
  placeholder,
}: Props) => {
  const { t } = useI18n();

  const onSelect = (
    option: SingleValue<{ label: string; value: string }>
  ) => {
    onChange(option?.value);
  };

  const formattedValue = useMemo(() => {
    return options.find((option) => option.value === value);
  }, [options, value]);

  return (
    <CreatableSelect
      placeholder={placeholder ?? t("Select…")}
      noOptionsMessage={() => t("No options")}
      formatCreateLabel={(input) => t("Create \"{name}\"", { name: input })}
      unstyled
      className="text-sm"
      classNames={{
        control: ({ isFocused, isDisabled }) =>
          cn(
            "min-h-9 rounded-lg border border-input bg-transparent px-2.5 dark:bg-input/30",
            isFocused && "border-ring ring-3 ring-ring/50",
            isDisabled && "opacity-50",
          ),
        placeholder: () => "text-muted-foreground",
        valueContainer: () => "gap-1",
        indicatorsContainer: () => "gap-1 text-muted-foreground",
        indicatorSeparator: () => "bg-border my-2 w-px",
        menu: () => "mt-1 rounded-lg border bg-popover p-1 text-popover-foreground shadow-md",
        option: ({ isFocused, isSelected }) =>
          cn(
            "cursor-default rounded-md px-2 py-1.5",
            isFocused && "bg-accent text-accent-foreground",
            isSelected && "font-medium",
          ),
        noOptionsMessage: () => "px-2 py-1.5 text-muted-foreground",
      }}
      value={formattedValue}
      onChange={onSelect}
      options={options}
      onCreateOption={onCreate}
      isDisabled={disabled}
    />
  );
};
