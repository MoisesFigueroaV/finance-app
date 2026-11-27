import { TriangleAlert } from "lucide-react";

import { useOpenCategories } from "@/features/categories/hooks/use-open-categories";

import { useOpenTransaction } from "@/features/transactions/hooks/use-open-transaction";

import { cn } from "@/lib/utils";
import { useI18n } from "@/providers/i18n-provider";

type Props = {
  id: string;
  category: string | null;
  categoryId: string | null;
};

export const CategoryColumn = ({
  id,
  category,
  categoryId,
}: Props) => {
  const { onOpen: onOpenCategories } = useOpenCategories();
  const { onOpen: onOpenTransaction } = useOpenTransaction();
  const { t } = useI18n();

  const onClick = () => {
    if (categoryId) {
      onOpenCategories(categoryId);
    } else {
      onOpenTransaction(id);
    }
  };

  return (
    <div
      onClick={onClick}
      className={cn(
        "flex items-center cursor-pointer hover:underline",
        !category && "text-rose-500",
      )}
    >
      {!category && <TriangleAlert className="mr-2 size-4 shrink-0" />}
      {category || t("Uncategorized")}
    </div>
  );
};
