"use client";

import { Plus } from "lucide-react";

import { useNewAccount } from "@/features/accounts/hooks/use-new-account";
import { useGetAccounts } from "@/features/accounts/api/use-get-accounts";
import { useBulkDeleteAccounts } from "@/features/accounts/api/use-bulk-delete-accounts";
import { columns } from "@/features/accounts/components/columns";

import { useI18n } from "@/providers/i18n-provider";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/data-table";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { TablePageLoading } from "@/components/table-page-loading";

const AccountsPage = () => {
  const newAccount = useNewAccount();
  const { t } = useI18n();
  const bulkDelete = useBulkDeleteAccounts();
  const accountsQuery = useGetAccounts();
  const accounts = accountsQuery.data || [];

  if (accountsQuery.isLoading) {
    return <TablePageLoading />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("Accounts")}
        description={t("Bank accounts, cards and cash you track.")}
      >
        <Button onClick={newAccount.onOpen} className="h-9">
          <Plus />
          {t("New account")}
        </Button>
      </PageHeader>
      <Card>
        <CardContent>
          <DataTable
            filterKey="name"
            filterPlaceholder={t("Search accounts…")}
            emptyMessage={t("No accounts yet. Create your first one.")}
            columns={columns}
            data={accounts}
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

export default AccountsPage;
