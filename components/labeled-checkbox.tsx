"use client";

import type { MessageKey } from "@/lib/i18n";
import { useI18n } from "@/providers/i18n-provider";
import { Checkbox } from "@/components/ui/checkbox";

/** Checkbox de tabla con etiqueta accesible traducida */
export const LabeledCheckbox = ({
  labelKey,
  ...props
}: React.ComponentProps<typeof Checkbox> & { labelKey: MessageKey }) => {
  const { t } = useI18n();
  return <Checkbox aria-label={t(labelKey)} {...props} />;
};
