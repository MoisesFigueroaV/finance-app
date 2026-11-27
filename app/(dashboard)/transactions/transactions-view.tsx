"use client";

import { toast } from "sonner";
import { Suspense, useState } from "react";
import { Plus } from "lucide-react";

import { useNewTransaction } from "@/features/transactions/hooks/use-new-transaction";
import { useGetTransactions } from "@/features/transactions/api/use-get-trasactions";
import { useBulkDeleteTransactions } from "@/features/transactions/api/use-bulk-delete-transaction";
import { useBulkCreateTransactions } from "@/features/transactions/api/use-bulk-create-transactions";
import { useSelectAccount } from "@/features/accounts/hooks/use-select-account";

import { useI18n } from "@/providers/i18n-provider";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/data-table";
import { PageHeader } from "@/components/page-header";
import { AccountFilter } from "@/components/account-filter";
import { Card, CardContent } from "@/components/ui/card";
import { TablePageLoading } from "@/components/table-page-loading";

import { columns } from "./columns";
import { ImportCard } from "./import-card";
import { UploadButton, type CSVResults } from "./upload-button";
import { YearFilter } from "./year-filter";
import { ExportMenu } from "./export-menu";
import { PrintReport } from "./print-report";

enum VARIANTS {
  LIST = "LIST",
  IMPORT = "IMPORT",
}

const INITIAL_IMPORT_RESULTS: CSVResults = {
  data: [],
  errors: [],
  meta: {},
};

type ImportTransaction = {
  date: string;
  amount: number;
  payee: string;
  notes?: string | null;
};

export const TransactionsView = () => {
  const [AccountDialog, confirm] = useSelectAccount();
  const { t } = useI18n();

  const [variant, setVariant] = useState<VARIANTS>(VARIANTS.LIST);

  const [importResults, setImportResults] = useState<CSVResults>(
    INITIAL_IMPORT_RESULTS
  );

  const newTransaction = useNewTransaction();
  const createTransactions = useBulkCreateTransactions();
  const deleteTransactions = useBulkDeleteTransactions();
  const transactionsQuery = useGetTransactions();

  const transactions = transactionsQuery.data || [];

  const onUpload = (results: CSVResults) => {
    setImportResults(results);
    setVariant(VARIANTS.IMPORT);
  };

  const onCancelImport = () => {
    setImportResults(INITIAL_IMPORT_RESULTS);
    setVariant(VARIANTS.LIST);
  };

  const isDisabled =
    transactionsQuery.isLoading || deleteTransactions.isPending;

  const onSubmitImport = async (values: ImportTransaction[]) => {
    const accountId = await confirm();

    if (!accountId) {
      toast.error(t("Please select an account to continue."));
      return;
    }

    const data = values.map((value) => ({
      ...value,
      accountId,
    }));

    createTransactions.mutate(data, {
      onSuccess: () => {
        onCancelImport();
      },
    });
  };

  if (transactionsQuery.isLoading) {
    return <TablePageLoading />;
  }

  if (variant === VARIANTS.IMPORT) {
    return (
      <>
        <AccountDialog />

        <ImportCard
          data={importResults.data}
          onCancel={onCancelImport}
          onSubmit={onSubmitImport}
        />
      </>
    );
  }

  return (
    <>
    <PrintReport data={transactions} />
    <div className="space-y-6 print:hidden">
      <PageHeader
        title={t("Transactions")}
        description={t("Every income and expense across your accounts.")}
      >
        <ExportMenu data={transactions} disabled={transactionsQuery.isLoading} />
        <UploadButton onUpload={onUpload} />
        <Button onClick={newTransaction.onOpen} className="h-9">
          <Plus />
          {t("New transaction")}
        </Button>
      </PageHeader>

      <Card>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <Suspense>
              <AccountFilter />
              <YearFilter />
            </Suspense>
          </div>
          <DataTable
            filterKey="payee"
            filterPlaceholder={t("Search payee…")}
            emptyMessage={t("No transactions found for these filters.")}
            columns={columns}
            data={transactions}
            onDelete={(rows) => {
              const ids = rows.map((row) => row.original.id);

              deleteTransactions.mutate({ ids });
            }}
            disabled={isDisabled}
          />
        </CardContent>
      </Card>
    </div>
    </>
  );
};

