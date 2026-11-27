"use client";

import { Plus } from "lucide-react";

import { useNewCategories } from "@/features/categories/hooks/use-new-categories";
import { useGetCategories } from "@/features/categories/api/use-get-categories";
import { useBulkDeleteCategories } from "@/features/categories/api/use-bulk-delete-categories";
import { columns } from "@/features/categories/components/columns";

import { useI18n } from "@/providers/i18n-provider";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/data-table";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { TablePageLoading } from "@/components/table-page-loading";

const CategoriesPage = () => {
  const newCategories = useNewCategories();
  const { t } = useI18n();
  const bulkDelete = useBulkDeleteCategories();
  const categoriesQuery = useGetCategories();
  const categories = categoriesQuery.data || [];

  if (categoriesQuery.isLoading) {
    return <TablePageLoading />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("Categories")}
        description={t("Group your transactions to understand where money goes.")}
      >
        <Button onClick={newCategories.onOpen} className="h-9">
          <Plus />
          {t("New category")}
        </Button>
      </PageHeader>
      <Card>
        <CardContent>
          <DataTable
            filterKey="name"
            filterPlaceholder={t("Search categories…")}
            emptyMessage={t("No categories yet. Create your first one.")}
            columns={columns}
            data={categories}
            onDelete={(rows) =>
              bulkDelete.mutate({ ids: rows.map((row) => row.original.id) })
            }
            disabled={bulkDelete.isPending}
          />
        </CardContent>
      </Card>
    </div>
  );
};

export default CategoriesPage;
